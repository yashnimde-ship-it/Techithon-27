import { ensureAuthUser } from "@/lib/auth/ensure-user";
import { clientIp } from "@/lib/device";
import { siteOrigin } from "@/lib/pass/load";
import { rateLimit } from "@/lib/rate-limit";
import { createAdminClient } from "@/lib/supabase/admin";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { createClient } from "@/lib/supabase/server";

const fail = (status: number, error: string) => Response.json({ error }, { status });
const EMAIL = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;
/** "  Priya   SHARMA " → "priya sharma" */
const norm = (s: string) => s.normalize("NFKC").trim().replace(/\s+/g, " ").toLowerCase();

const admins = () =>
  (process.env.ADMIN_EMAILS ?? "")
    .split(",")
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);

/**
 * Scanner sign-in gate (D-032). The sign-in email is sent ONLY when the name AND email match an
 * approved volunteer (or the email is an organiser's). Anything else (unknown email, wrong name,
 * pending, rejected, revoked) gets the same "sent for approval" answer, and an unknown email is
 * added to the approval queue. So nobody can get a scanner link by guessing, and the answer
 * doesn't reveal who is a volunteer.
 */
export async function POST(request: Request) {
  if (!isSupabaseConfigured() || !process.env.SUPABASE_SERVICE_ROLE_KEY) return fail(503, "The scanner works once the site is live.");
  const ip = clientIp(request);
  if (!(await rateLimit(`scan-login:${ip}`, 100, 10 * 60_000)).ok) return fail(429, "Too many tries. Wait a few minutes.");

  const body = (await request.json().catch(() => null)) as { name?: string; email?: string } | null;
  const name = body?.name?.trim().replace(/\s+/g, " ") ?? "";
  const email = body?.email?.trim().toLowerCase() ?? "";
  if (name.length < 2 || name.length > 80) return fail(400, "Enter your full name, exactly as you gave it when you asked to volunteer.");
  if (!EMAIL.test(email) || email.length > 120) return fail(400, "Enter a valid email.");
  if (!(await rateLimit(`scan-login-email:${email}`, 3, 10 * 60_000)).ok) return fail(429, "A link was just requested for this email. Check your inbox or wait a few minutes.");

  const supabase = createAdminClient();
  const { data: v } = await supabase.from("volunteers").select("name,status").eq("email", email).maybeSingle<{ name: string; status: string }>();

  const nameOk = !!v && norm(v.name) === norm(name);
  // organisers too must match their volunteer name when they have one; with no volunteer row,
  // an organiser's email alone is enough (their inbox is still the gate)
  const allowed = (v?.status === "approved" && nameOk) || (admins().includes(email) && (!v || nameOk));
  if (!allowed) {
    // unknown email → goes into the approval queue; existing rows are never changed from here
    if (!v) await supabase.from("volunteers").insert({ name, email });
    return Response.json({ status: "pending" });
  }

  const origin = (await siteOrigin()).replace(/\/$/, "");
  // D-041: public sign-ups are off, so create the account here, only for allowed people
  if (!(await ensureAuthUser(email))) return fail(502, "Couldn't send the sign-in email. Try again in a minute.");
  const { error } = await (await createClient()).auth.signInWithOtp({
    email,
    options: { emailRedirectTo: `${origin}/auth/callback?next=/scan`, shouldCreateUser: false },
  });
  if (error) return fail(502, "Couldn't send the sign-in email. Try again in a minute.");
  return Response.json({ status: "sent" });
}
