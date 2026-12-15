import { createAdminClient } from "@/lib/supabase/admin";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { bySlug } from "@/lib/events/catalog";
import { clientIp, deviceHash } from "@/lib/device";
import { rateLimit } from "@/lib/rate-limit";

const fail = (status: number, error: string) => Response.json({ error }, { status });
const EMAIL = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;

export async function POST(request: Request) {
  if (!isSupabaseConfigured() || !process.env.SUPABASE_SERVICE_ROLE_KEY) {
    return fail(503, "The waitlist isn't connected yet. Try again later.");
  }
  // per phone + a generous per-IP flood cap (campus Wi-Fi shares one IP)
  const mine = await rateLimit(`waitlist:${await deviceHash()}`, 10, 10 * 60_000);
  const campus = await rateLimit(`waitlist-ip:${clientIp(request)}`, 100, 10 * 60_000);
  if (!mine.ok || !campus.ok) return fail(429, "Slow down. Try again in a few minutes.");

  const body = (await request.json().catch(() => null)) as { slug?: string; name?: string; email?: string } | null;
  const name = String(body?.name ?? "").trim();
  const email = String(body?.email ?? "").trim().toLowerCase();
  if (!body?.slug || !bySlug(body.slug)) return fail(400, "That event doesn't exist.");
  if (name.length < 2 || name.length > 60) return fail(400, "Enter your name (2–60 characters).");
  if (!EMAIL.test(email) || email.length > 120) return fail(400, "Enter a valid email.");

  const { error } = await createAdminClient().from("waitlist").insert({ event_slug: body.slug, name, email });
  if (error && error.code !== "23505") return fail(500, "Couldn't join the waitlist. Try again."); // 23505 = already on it
  return Response.json({ ok: true });
}
