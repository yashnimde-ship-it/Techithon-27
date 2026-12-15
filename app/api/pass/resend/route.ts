import { after } from "next/server";
import { clientIp } from "@/lib/device";
import { passEmail } from "@/lib/pass/email";
import { loadPass, siteOrigin } from "@/lib/pass/load";
import { isMailConfigured, sendMail } from "@/lib/pass/mailer";
import { rateLimit } from "@/lib/rate-limit";
import { createAdminClient } from "@/lib/supabase/admin";
import { isSupabaseConfigured } from "@/lib/supabase/env";

const EMAIL = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;
/** The only success reply, whether or not the email has a pass: nobody can test who registered. */
const SENT = "If that email has a TECHITHON'27 pass, we've sent it again. Check your inbox and spam folder.";
const fail = (status: number, error: string) => Response.json({ error }, { status });

/**
 * "Resend my pass" (D-040). The pass is never shown here: it is emailed again, only to the address
 * it was registered with, so knowing someone's email gets you nothing. The lookup and sending run
 * after the reply (after()), so response timing doesn't reveal whether the email exists either.
 * Only valid passes are resent (paid / partially refunded, never test-mode), captain and teammate
 * passes alike (D-042); every send is logged.
 */
export async function POST(request: Request) {
  if (!isSupabaseConfigured() || !process.env.SUPABASE_SERVICE_ROLE_KEY || !isMailConfigured())
    return fail(503, "Resending passes isn't available right now. Ask at the entry desk.");

  const body = (await request.json().catch(() => null)) as { email?: unknown } | null;
  const email = String(body?.email ?? "").trim().toLowerCase();
  if (!EMAIL.test(email) || email.length > 120) return fail(400, "Enter the email you registered with.");

  // Limits apply to every email the same way (registered or not), so they reveal nothing either.
  if (!(await rateLimit(`resend-ip:${clientIp(request)}`, 100, 10 * 60_000)).ok)
    return fail(429, "Too many requests. Try again in a few minutes.");
  if (!(await rateLimit(`resend-email:${email}`, 1, 5 * 60_000)).ok)
    return fail(429, "A resend was just requested for this email. Check your inbox, or try again in a few minutes.");
  if (!(await rateLimit(`resend-email-day:${email}`, 5, 24 * 60 * 60_000)).ok)
    return fail(429, "Too many resends for this email today. Ask at the entry desk.");

  const origin = (await siteOrigin()).replace(/\/$/, "");
  after(async () => {
    const db = createAdminClient();
    const { data } = await db
      .from("registrations")
      .select("id, pass_token")
      .eq("email", email)
      .in("status", ["paid", "partially_refunded"])
      .or("method.is.null,method.neq.test")
      .order("created_at", { ascending: false })
      .limit(5);
    // D-042: also teammate passes for this email (valid only when the captain's registration is)
    const { data: mates } = await db
      .from("member_passes")
      .select("registration_id, pass_token, registrations(status, method)")
      .eq("email", email)
      .limit(5);
    const teammatePasses = ((mates ?? []) as unknown as { registration_id: string; pass_token: string; registrations: { status: string; method: string | null } | null }[])
      .filter((m) => m.registrations && ["paid", "partially_refunded"].includes(m.registrations.status) && m.registrations.method !== "test")
      .map((m) => ({ id: m.registration_id, pass_token: m.pass_token }));
    const all = [...((data ?? []) as { id: string; pass_token: string }[]), ...teammatePasses].slice(0, 5);
    for (const r of all) {
      const pass = await loadPass(r.pass_token);
      if (!pass) continue;
      const sent = await sendMail(await passEmail(pass, origin));
      await db.from("audit_log").insert({
        actor: "self-service",
        action: sent.ok ? "pass.resend" : "pass.resend_failed",
        registration_id: r.id,
        detail: sent.ok ? {} : { error: sent.error },
      });
    }
  });

  return Response.json({ ok: true, message: SENT });
}
