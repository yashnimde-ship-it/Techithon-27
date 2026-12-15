import { clientIp, deviceHash } from "@/lib/device";
import { rateLimit } from "@/lib/rate-limit";
import { createAdminClient } from "@/lib/supabase/admin";
import { isSupabaseConfigured } from "@/lib/supabase/env";

const fail = (status: number, error: string) => Response.json({ error }, { status });
const EMAIL = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;

/**
 * A visitor asks to volunteer. Always answers the same way for a known email, so this can't be
 * used to find out who is (or isn't) a volunteer. An organiser decides in /admin/volunteers.
 */
export async function POST(request: Request) {
  if (!isSupabaseConfigured() || !process.env.SUPABASE_SERVICE_ROLE_KEY) return fail(503, "Volunteer sign-up opens when the site goes live.");
  // per phone + a generous per-IP flood cap (a whole class may sign up on campus Wi-Fi)
  const mine = await rateLimit(`vol:${await deviceHash()}`, 5, 10 * 60_000);
  const campus = await rateLimit(`vol-ip:${clientIp(request)}`, 100, 10 * 60_000);
  if (!mine.ok || !campus.ok) return fail(429, "Too many requests. Try again in a few minutes.");

  const body = (await request.json().catch(() => null)) as { name?: string; email?: string; phone?: string } | null;
  const name = body?.name?.trim().replace(/\s+/g, " ") ?? "";
  const email = body?.email?.trim().toLowerCase() ?? "";
  const digits = (body?.phone ?? "").replace(/\D/g, "").replace(/^91(?=\d{10}$)/, "");
  const phone = digits ? `+91${digits}` : null;

  if (name.length < 2 || name.length > 80) return fail(400, "Please enter your full name.");
  if (!EMAIL.test(email) || email.length > 120) return fail(400, "Please enter a valid email.");
  if (phone && !/^\+91[6-9]\d{9}$/.test(phone)) return fail(400, "Please enter a 10-digit Indian mobile number, or leave it empty.");

  const supabase = createAdminClient();
  const { error } = await supabase.from("volunteers").insert({ name, email, phone });
  // 23505 = already asked: same answer as a fresh request (no status leak)
  if (error && error.code !== "23505") return fail(500, "Could not save your request. Try again.");
  return Response.json({ ok: true });
}
