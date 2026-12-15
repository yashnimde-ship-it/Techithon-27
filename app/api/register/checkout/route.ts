import { clientIp, deviceHash } from "@/lib/device";
import { rateLimit } from "@/lib/rate-limit";
import { fetchTaken, seatsLeft } from "@/lib/events/seats";
import { checkDetails, checkTeams, pricePass, EMPTY_DRAFT, type Draft } from "@/lib/events/validate";
import type { CartLine } from "@/lib/events/cart";
import { createRegistration, passFromDraft } from "@/lib/register/create";
import { passEmail } from "@/lib/pass/email";
import { sendMail } from "@/lib/pass/mailer";
import { loadPass, siteOrigin } from "@/lib/pass/load";
import { createAdminClient } from "@/lib/supabase/admin";
import { after } from "next/server";

/** TEST_REGISTRATIONS=on in .env lets organisers register without paying, to test DB → QR → email. */
const testModeOn = () => process.env.TEST_REGISTRATIONS === "on";

const fail = (status: number, error: string, extra: object = {}) => Response.json({ error, ...extra }, { status });

/**
 * Step 4 "Pay": the server's own check of the whole registration. Prices come from the catalogue,
 * never from the browser. Next (Day 5a): insert a pending registration, create a Razorpay order,
 * return the order id for checkout.
 */
export async function POST(request: Request) {
  // per phone (device cookie) + a generous per-IP flood cap: campus Wi-Fi puts a whole class behind one IP
  const device = await deviceHash();
  const mine = await rateLimit(`checkout:${device}`, 20, 10 * 60_000);
  const campus = await rateLimit(`checkout-ip:${clientIp(request)}`, 300, 10 * 60_000);
  if (!mine.ok || !campus.ok) return fail(429, "Too many tries. Wait a few minutes.");

  const body = (await request.json().catch(() => null)) as { lines?: CartLine[]; draft?: Partial<Draft>; test?: boolean } | null;
  if (!body) return fail(400, "Bad request.");
  const draft: Draft = { ...EMPTY_DRAFT, ...body.draft, teams: body.draft?.teams ?? {} };
  const lines = Array.isArray(body.lines) ? body.lines : [];

  const priced = pricePass(lines);
  if (!priced.ok) return fail(400, priced.error);
  const detailErrors = checkDetails(draft);
  if (Object.keys(detailErrors).length) return fail(400, "Some of your details are missing. Go back and check them.", { fields: detailErrors });
  const teamErrors = checkTeams(draft, lines);
  if (Object.keys(teamErrors).length) return fail(400, "Some team details are missing. Go back and check them.", { fields: teamErrors });
  if (!draft.agreed) return fail(400, "Accept the event rules and refund policy to continue.");

  // Seats: live counts once the registration migration has run
  const { taken } = await fetchTaken();
  const full = priced.items.find((i) => seatsLeft(i.event.seats, taken, i.event.slug) <= 0);
  if (full) return fail(409, `${full.event.name} just sold out. Remove it or join its waitlist.`);

  if (body.test) {
    if (!testModeOn()) return fail(403, "Test registrations are switched off.");
    if (!process.env.SUPABASE_SERVICE_ROLE_KEY) return fail(503, "Supabase isn't connected: add SUPABASE_SERVICE_ROLE_KEY to .env.");
    const saved = await createRegistration(draft, priced.items, { status: "paid", method: "test", markedBy: "test-mode", deviceHash: device });
    if (!saved.ok) return fail(saved.status ?? 500, saved.error);
    const origin = await siteOrigin();
    const mail = await passEmail(passFromDraft(draft, priced.items, saved.reg, "TEST (no payment)"), origin);
    const sent = await sendMail(mail);
    // D-042: every teammate gets their own pass, after the reply so the captain isn't kept waiting
    const teammates = saved.reg.teammates ?? [];
    if (teammates.length) after(() => emailTeammates(saved.reg.id, teammates, origin));
    return Response.json({
      ok: true,
      token: saved.reg.token,
      code: saved.reg.code,
      emailed: sent.ok,
      emailError: sent.ok ? undefined : sent.error,
      teammatesEmailed: teammates.length,
    });
  }

  if (!process.env.RAZORPAY_KEY_ID || !process.env.RAZORPAY_KEY_SECRET) {
    return fail(503, `Everything checks out (total ₹${priced.total}). Payments switch on once the Razorpay test keys are added.`, {
      testMode: testModeOn(),
    });
  }
  return fail(503, `Everything checks out (total ₹${priced.total}). The Razorpay checkout is being connected.`);
}

/** Email each teammate their own pass (D-042). Each send is logged; a failure never blocks the captain. */
async function emailTeammates(registrationId: string, teammates: { token: string; code: string }[], origin: string) {
  const db = createAdminClient();
  for (const t of teammates) {
    const pass = await loadPass(t.token);
    const sent = pass ? await sendMail(await passEmail(pass, origin)) : { ok: false as const, error: "pass not found" };
    await db.from("audit_log").insert({
      actor: "system",
      action: sent.ok ? "teammate_pass.emailed" : "teammate_pass.email_failed",
      registration_id: registrationId,
      detail: sent.ok ? { code: t.code } : { code: t.code, error: sent.error },
    });
  }
}
