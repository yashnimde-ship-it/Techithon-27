import { ensureAuthUser } from "@/lib/auth/ensure-user";
import { clientIp } from "@/lib/device";
import { siteOrigin } from "@/lib/pass/load";
import { rateLimit } from "@/lib/rate-limit";
import { createAdminClient } from "@/lib/supabase/admin";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { createClient, isAdminEmail } from "@/lib/supabase/server";

const EMAIL = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;
/** Where an organiser lands after the email link: only admin pages. */
const NEXT = /^\/admin\/(archive|jukebox|stamps|volunteers)$/;
/** The only success reply, organiser or not: nobody can test which emails are organisers. */
const SENT = "If that email is on the organiser list, a sign-in link is on its way. Check your inbox and spam.";
const fail = (status: number, error: string) => Response.json({ error }, { status });

/**
 * Organiser sign-in (D-041). Replaces the browser-side magic link, which let anyone send login
 * emails to any address and created an account for each. Now a link is sent only to emails on
 * ADMIN_EMAILS, every request gets the same reply, and requests are rate-limited.
 */
export async function POST(request: Request) {
  if (!isSupabaseConfigured() || !process.env.SUPABASE_SERVICE_ROLE_KEY) return fail(503, "Sign-in works once the site is live.");
  if (!(await rateLimit(`admin-login:${clientIp(request)}`, 60, 10 * 60_000)).ok) return fail(429, "Too many tries. Wait a few minutes.");

  const body = (await request.json().catch(() => null)) as { email?: unknown; next?: unknown } | null;
  const email = String(body?.email ?? "").trim().toLowerCase();
  const next = typeof body?.next === "string" && NEXT.test(body.next) ? body.next : "/admin/archive";
  if (!EMAIL.test(email) || email.length > 120) return fail(400, "Enter a valid email.");
  if (!(await rateLimit(`admin-login-email:${email}`, 3, 10 * 60_000)).ok)
    return fail(429, "A link was just requested for this email. Check your inbox or wait a few minutes.");

  if (isAdminEmail(email)) {
    const origin = (await siteOrigin()).replace(/\/$/, "");
    const ok =
      (await ensureAuthUser(email)) &&
      !(
        await (await createClient()).auth.signInWithOtp({
          email,
          options: { emailRedirectTo: `${origin}/auth/callback?next=${encodeURIComponent(next)}`, shouldCreateUser: false },
        })
      ).error;
    if (!ok) await createAdminClient().from("audit_log").insert({ actor: email, action: "admin.login_link_failed", detail: {} });
  }
  return Response.json({ ok: true, message: SENT });
}
