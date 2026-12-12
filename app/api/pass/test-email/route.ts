import { clientIp } from "@/lib/device";
import { rateLimit } from "@/lib/rate-limit";
import { demoPass } from "@/lib/pass/demo";
import { passEmail } from "@/lib/pass/email";
import { isMailConfigured, sendMail } from "@/lib/pass/mailer";
import { siteOrigin } from "@/lib/pass/load";

const fail = (status: number, error: string) => Response.json({ error }, { status });

/**
 * Sends the SAMPLE pass email so the team can check Gmail delivery before payments are live.
 * Only to addresses in ADMIN_EMAILS, so it can't be used to spam anyone.
 */
export async function POST(request: Request) {
  if (!(await rateLimit(`test-email:${clientIp(request)}`, 5, 10 * 60_000)).ok) return fail(429, "Too many test emails. Wait 10 minutes.");
  const body = (await request.json().catch(() => null)) as { to?: string } | null;
  const to = String(body?.to ?? "").trim().toLowerCase();
  const admins = (process.env.ADMIN_EMAILS ?? "").split(",").map((e) => e.trim().toLowerCase()).filter(Boolean);
  if (!admins.includes(to)) return fail(403, "Test emails only go to organiser addresses listed in ADMIN_EMAILS in .env.");
  if (!isMailConfigured()) return fail(503, "Email isn't set up yet: add GMAIL_USER and GMAIL_APP_PASSWORD to .env, then restart npm run dev.");

  const mail = await passEmail(demoPass("Test Organiser", to), await siteOrigin());
  const sent = await sendMail(mail);
  return sent.ok ? Response.json({ ok: true }) : fail(502, sent.error);
}
