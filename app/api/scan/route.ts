import { bySlug } from "@/lib/events/catalog";
import { rateLimit } from "@/lib/rate-limit";
import { getScanner } from "@/lib/scan/auth";
import { decide, duplicateMessage } from "@/lib/scan/decide";
import { parsePass as parse } from "@/lib/scan/parse";
import { CODE_ATTEMPTS, LOCKED, MISMATCH, NEED_PIN, TYPED_LIMIT, cleanPin, isPin, pinMatches, scanMode } from "@/lib/scan/typed";
import { createAdminClient } from "@/lib/supabase/admin";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { isAdminEmail } from "@/lib/supabase/server";

const fail = (status: number, error: string) => Response.json({ result: "error", error }, { status });

type Reg = {
  id: string;
  code: string;
  name: string;
  college: string;
  status: string;
  method: string | null;
  phone: string | null;
  pass_pin: string | null;
  registration_items: { event_slug: string; status: string }[];
};

/** Whoever the scanned pass belongs to: the captain (the registration) or a teammate (D-042). */
type Holder = Reg & { memberId: string | null; captain?: string; teammateEventNames?: string[] };

type MemberRow = {
  id: string;
  code: string;
  name: string;
  phone: string | null;
  pass_pin: string | null;
  registrations: { id: string; name: string; status: string; method: string | null } | null;
  team_members: { registration_items: { event_slug: string; status: string } | null }[];
};

const REG_SEL = "id,code,name,college,status,method,phone,pass_pin,registration_items(event_slug,status)";
const MEMBER_SEL = "id,code,name,phone,pass_pin,registrations(id,name,status,method),team_members(registration_items(event_slug,status))";

function teammate(m: MemberRow): Holder | null {
  if (!m.registrations) return null;
  const seen = new Set<string>();
  const items = m.team_members
    .map((t) => t.registration_items)
    .filter((i): i is { event_slug: string; status: string } => !!i && !seen.has(i.event_slug) && !!seen.add(i.event_slug));
  return {
    id: m.registrations.id,
    code: m.code,
    name: m.name,
    college: `Teammate of ${m.registrations.name}`,
    status: m.registrations.status,
    method: m.registrations.method,
    phone: m.phone,
    pass_pin: m.pass_pin,
    registration_items: items,
    memberId: m.id,
    captain: m.registrations.name,
    teammateEventNames: items.filter((i) => i.status === "active").map((i) => bySlug(i.event_slug)?.name ?? i.event_slug),
  };
}

/** Find the pass by QR token (captain first, then teammate) or by typed code (TEC-0042 / TEC-0042-2). */
async function findHolder(supabase: ReturnType<typeof createAdminClient>, q: { token?: string; code?: string }): Promise<Holder | null> {
  const isTeammateCode = !!q.code && /-\d{1,2}$/.test(q.code);
  if (q.token || !isTeammateCode) {
    const { data } = await (q.token
      ? supabase.from("registrations").select(REG_SEL).eq("pass_token", q.token)
      : supabase.from("registrations").select(REG_SEL).eq("code", q.code!)
    ).maybeSingle<Reg>();
    if (data) return { ...data, memberId: null };
    if (!q.token) return null;
  }
  const { data: m } = await (q.token
    ? supabase.from("member_passes").select(MEMBER_SEL).eq("pass_token", q.token)
    : supabase.from("member_passes").select(MEMBER_SEL).eq("code", q.code!)
  ).maybeSingle<MemberRow>();
  return m ? teammate(m) : null;
}


/**
 * Door check-in (D-031, D-038, D-039). Only signed-in organisers or approved volunteers. Every decision is
 * made here on the server: the pass must exist and be paid, and for an event the pass must include
 * it. The database's unique(registration, event) makes double check-ins impossible.
 *
 * A typed TEC code also needs the attendee's pass PIN or phone's last 4 digits, checked before
 * anything about the pass is revealed; every failure gets the same answer. Organisers may type a
 * code without a PIN (desk override, recorded as via 'code-admin').
 */
export async function POST(request: Request) {
  if (!isSupabaseConfigured() || !process.env.SUPABASE_SERVICE_ROLE_KEY) return fail(503, "Scanning works once the site is live.");
  const scanner = await getScanner();
  if (!scanner) return fail(401, "Your scanner access isn't active. Sign in again or ask an organiser.");
  if (!(await rateLimit(`scan:${scanner.email}`, 90, 60_000)).ok) return fail(429, "Too many scans in a minute. Slow down a little.");

  const body = (await request.json().catch(() => null)) as { value?: string; event?: string; pin?: unknown } | null;
  const event = body?.event ?? "gate";
  if (event !== "gate" && !bySlug(event)) return fail(400, "Unknown event.");
  const q = typeof body?.value === "string" && body.value.length < 500 ? parse(body.value) : null;
  if (!q) return Response.json({ result: "invalid", message: "Not a TECHITHON'27 pass QR." });

  const typed = Boolean(q.code);
  const isAdmin = scanner.role === "admin";
  const pin = cleanPin(body?.pin);
  const { via, needPin } = scanMode(typed, isAdmin, pin);

  if (typed) {
    // Layer 1: a typed code alone reveals nothing
    if (needPin) return Response.json({ result: "need_pin", message: NEED_PIN });
    if (pin && !isPin(pin)) return Response.json({ result: "need_pin", message: "The PIN is 4 digits." });
    // Layer 3: typed lookups are rare, so they get their own tight limits
    const max = isAdmin ? TYPED_LIMIT.admin : TYPED_LIMIT.volunteer;
    if (!(await rateLimit(`scan-typed:${scanner.email}`, max, TYPED_LIMIT.windowMs)).ok)
      return fail(429, "Too many typed codes. Scan the QR instead, or wait a few minutes.");
    if (via === "code" && !(await rateLimit(`scan-code:${q.code}`, CODE_ATTEMPTS.max, CODE_ATTEMPTS.windowMs)).ok)
      return Response.json({ result: "invalid", message: LOCKED });
  }

  const supabase = createAdminClient();
  // D-039: every scan that doesn't end in a check-in is logged too (who, what, which pass)
  const logReject = (result: string, registrationId?: string) =>
    supabase.from("audit_log").insert({
      actor: scanner.email,
      action: `scan.${result}`,
      ...(registrationId ? { registration_id: registrationId } : {}),
      detail: { event, via, ...(q.code ? { code: q.code } : {}) },
    });
  const reg = await findHolder(supabase, q);

  // Layer 2: "no such code" and "wrong PIN" look identical, and nothing is revealed before this check
  if (via === "code" && (!reg || !pinMatches(reg, pin))) {
    await supabase.from("audit_log").insert({ actor: scanner.email, action: "scan.pin_mismatch", detail: { code: q.code, event } });
    return Response.json({ result: "invalid", message: MISMATCH });
  }
  if (!reg) {
    await logReject("invalid");
    return Response.json({ result: "invalid", message: "No pass found. Unauthorized pass." });
  }

  const events = reg.registration_items.filter((i) => i.status === "active").map((i) => bySlug(i.event_slug)?.name ?? i.event_slug);
  const who = { name: reg.name, code: reg.code, college: reg.college, events };

  // Rejected straight away, before anything is written: unpaid, test-mode, or not registered here
  const rejection = decide(reg, event, bySlug(event)?.name, process.env.SCAN_ACCEPT_TEST_PASSES === "on");
  if (rejection) {
    await logReject(rejection.result, reg.id);
    return Response.json({ ...rejection, ...who });
  }

  // Layer 4: record how the check-in was made
  // D-042: one check-in per PERSON per event (teammates carry their own member_pass_id)
  const { error } = await supabase
    .from("check_ins")
    .insert({ registration_id: reg.id, member_pass_id: reg.memberId, event_slug: event, scanned_by: scanner.email, via });
  if (error?.code === "23505") {
    const base = supabase.from("check_ins").select("created_at,scanned_by").eq("registration_id", reg.id).eq("event_slug", event);
    const { data: prev } = await (reg.memberId ? base.eq("member_pass_id", reg.memberId) : base.is("member_pass_id", null)).maybeSingle<{
      created_at: string;
      scanned_by: string;
    }>();
    // Name whoever checked this pass in first (volunteer name from the volunteers list)
    const firstBy = prev?.scanned_by ?? null;
    const { data: vol } = firstBy
      ? await supabase.from("volunteers").select("name").eq("email", firstBy.toLowerCase()).maybeSingle<{ name: string }>()
      : { data: null };
    const by = firstBy ? { name: vol?.name ?? null, email: firstBy, organiser: isAdminEmail(firstBy) } : null;
    await logReject("duplicate", reg.id);
    return Response.json({ result: "duplicate", message: duplicateMessage(by, prev?.created_at), at: prev?.created_at, by: firstBy, byName: by?.name ?? null, ...who });
  }
  if (error) return fail(500, "Could not record the check-in. Try again.");
  // Layer 5: an organiser's typed check-in without a PIN is marked as an override
  return Response.json({ result: "ok", message: via === "code-admin" ? "Checked in (organiser override)." : "Checked in.", ...who });
}
