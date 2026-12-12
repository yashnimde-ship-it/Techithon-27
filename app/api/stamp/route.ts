import { createAdminClient } from "@/lib/supabase/admin";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { clientIp, deviceHash } from "@/lib/device";
import { rateLimit } from "@/lib/rate-limit";
import { checkStampCode } from "@/lib/stamps/code";
import { spotBySlug } from "@/lib/stamps/spots";

const fail = (status: number, error: string) => Response.json({ error }, { status });

/**
 * Stamp this phone at a spot (D-023). Body: { spot, k } from the poster's QR.
 * Returns the spots this phone has collected so the page can show the passport.
 */
export async function POST(request: Request) {
  const body = (await request.json().catch(() => null)) as { spot?: unknown; k?: unknown } | null;
  const spot = typeof body?.spot === "string" ? body.spot : "";
  const k = typeof body?.k === "string" ? body.k : "";
  if (!spotBySlug(spot)) return fail(404, "That stamp spot doesn't exist.");
  if (!checkStampCode(spot, k)) return fail(403, "This stamp code isn't valid. Scan the poster on campus.");

  const hash = await deviceHash(); // sets the device cookie on a first visit
  const limit = await rateLimit(`stamp:${hash}`, 20, 60_000);
  const campus = await rateLimit(`stamp-ip:${clientIp(request)}`, 600, 60_000);
  if (!limit.ok || !campus.ok) return fail(429, "Slow down, try again in a minute.");

  if (!isSupabaseConfigured() || !process.env.SUPABASE_SERVICE_ROLE_KEY) {
    return Response.json({ ok: true, demo: true, fresh: true, collected: [spot] });
  }
  const db = createAdminClient();
  const { error } = await db.from("stamps").insert({ device_hash: hash, spot });
  if (error && error.code !== "23505") {
    console.error("[stamp] insert", error.message);
    const missing = error.code === "42P01" || /stamps/.test(error.message);
    return fail(500, missing ? "Stamps aren't set up yet (run the stamps migration in Supabase)." : "Couldn't save the stamp. Try again.");
  }
  const { data } = await db.from("stamps").select("spot").eq("device_hash", hash).order("created_at", { ascending: true });
  return Response.json({ ok: true, fresh: !error, collected: (data ?? []).map((r) => r.spot as string) });
}
