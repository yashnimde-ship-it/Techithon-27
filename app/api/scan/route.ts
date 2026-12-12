import { bySlug } from "@/lib/events/catalog";
import { rateLimit } from "@/lib/rate-limit";
import { getScanner } from "@/lib/scan/auth";
import { createAdminClient } from "@/lib/supabase/admin";
import { isSupabaseConfigured } from "@/lib/supabase/env";

const fail = (status: number, error: string) => Response.json({ result: "error", error }, { status });

type Reg = {
  id: string;
  code: string;
  name: string;
  college: string;
  status: string;
  registration_items: { event_slug: string; status: string }[];
};

/** Pull the pass token out of whatever the camera read: a /pass/<token> link, a bare token, or a typed TEC-0001 code. */
function parse(raw: string): { token?: string; code?: string } | null {
  const s = raw.trim();
  const fromUrl = s.match(/\/pass\/([a-f0-9]{32})(?:[/?#]|$)/i);
  if (fromUrl) return { token: fromUrl[1].toLowerCase() };
  if (/^[a-f0-9]{32}$/i.test(s)) return { token: s.toLowerCase() };
  const code = s.toUpperCase().replace(/\s/g, "").match(/^TEC-?(\d{1,6})$/);
  if (code) return { code: `TEC-${code[1].padStart(4, "0")}` };
  return null;
}

/**
 * Door check-in (D-031). Only signed-in organisers or approved volunteers. Every decision is made
 * here on the server: the pass must exist and be paid, and for an event the pass must include it.
 * The database's unique(registration, event) makes double check-ins impossible.
 */
export async function POST(request: Request) {
  if (!isSupabaseConfigured() || !process.env.SUPABASE_SERVICE_ROLE_KEY) return fail(503, "Scanning works once the site is live.");
  const scanner = await getScanner();
  if (!scanner) return fail(401, "Your scanner access isn't active. Sign in again or ask an organiser.");
  if (!(await rateLimit(`scan:${scanner.email}`, 90, 60_000)).ok) return fail(429, "Too many scans in a minute. Slow down a little.");

  const body = (await request.json().catch(() => null)) as { value?: string; event?: string } | null;
  const event = body?.event ?? "gate";
  if (event !== "gate" && !bySlug(event)) return fail(400, "Unknown event.");
  const q = typeof body?.value === "string" && body.value.length < 500 ? parse(body.value) : null;
  if (!q) return Response.json({ result: "invalid", message: "Not a TECHITHON'27 pass QR." });

  const supabase = createAdminClient();
  const sel = "id,code,name,college,status,registration_items(event_slug,status)";
  const { data: reg } = await (q.token
    ? supabase.from("registrations").select(sel).eq("pass_token", q.token)
    : supabase.from("registrations").select(sel).eq("code", q.code!)
  ).maybeSingle<Reg>();

  if (!reg) return Response.json({ result: "invalid", message: "No pass found for this code." });

  const events = reg.registration_items.filter((i) => i.status === "active").map((i) => bySlug(i.event_slug)?.name ?? i.event_slug);
  const who = { name: reg.name, code: reg.code, college: reg.college, events };

  if (!["paid", "partially_refunded"].includes(reg.status))
    return Response.json({ result: "unpaid", message: reg.status === "pending" ? "Payment not completed." : `Pass is ${reg.status.replace("_", " ")}.`, ...who });

  if (event !== "gate" && !reg.registration_items.some((i) => i.event_slug === event && i.status === "active"))
    return Response.json({ result: "not_registered", message: `Not registered for ${bySlug(event)?.name}.`, ...who });

  const { error } = await supabase.from("check_ins").insert({ registration_id: reg.id, event_slug: event, scanned_by: scanner.email });
  if (error?.code === "23505") {
    const { data: prev } = await supabase
      .from("check_ins")
      .select("created_at,scanned_by")
      .eq("registration_id", reg.id)
      .eq("event_slug", event)
      .maybeSingle<{ created_at: string; scanned_by: string }>();
    return Response.json({ result: "duplicate", message: "Already checked in.", at: prev?.created_at, by: prev?.scanned_by, ...who });
  }
  if (error) return fail(500, "Could not record the check-in. Try again.");
  return Response.json({ result: "ok", message: "Checked in.", ...who });
}
