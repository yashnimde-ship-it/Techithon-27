import { createAdminClient } from "@/lib/supabase/admin";
import { BUCKET_PENDING, isSupabaseConfigured } from "@/lib/supabase/env";
import { isEventSlug } from "@/lib/archive/events";
import { rateLimit } from "@/lib/rate-limit";
import { LIMITS, clientIp, deviceHash } from "@/lib/device";

const MAX_FULL = 1_500_000; // bytes, after client compression (~400 KB expected)
const MAX_THUMB = 200_000;
const TYPES = new Set(["image/webp", "image/jpeg", "image/png"]);
const EXT: Record<string, string> = { "image/webp": "webp", "image/jpeg": "jpg", "image/png": "png" };

const fail = (status: number, error: string, extra?: Record<string, unknown>) =>
  Response.json({ error, ...extra }, { status });

export async function POST(request: Request) {
  if (!isSupabaseConfigured() || !process.env.SUPABASE_SERVICE_ROLE_KEY) {
    return fail(503, "Uploads are offline in demo mode (Supabase not connected).");
  }

  const device = await deviceHash();
  const limit = await rateLimit(`upload:${device}`, 5, 10 * 60_000);
  const campus = await rateLimit(`upload-ip:${clientIp(request)}`, 200, 10 * 60_000); // campus Wi-Fi shares IPs
  if (!limit.ok || !campus.ok) return fail(429, "Slow down — try again in a few minutes.", { retryAfter: limit.retryAfter });

  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return fail(400, "Invalid form data.");
  }

  const full = form.get("full");
  const thumb = form.get("thumb");
  const name = String(form.get("name") ?? "").trim();
  const caption = String(form.get("caption") ?? "").trim();
  const event = String(form.get("event") ?? "").trim();
  const consent = form.get("consent") === "true";
  const width = Number(form.get("width"));
  const height = Number(form.get("height"));

  if (!(full instanceof File) || !(thumb instanceof File)) return fail(400, "Photo missing.");
  if (!TYPES.has(full.type) || !TYPES.has(thumb.type)) return fail(415, "Only JPEG, PNG or WebP images.");
  if (full.size > MAX_FULL || thumb.size > MAX_THUMB) return fail(413, "Photo is too large.");
  if (name.length < 1 || name.length > 40) return fail(400, "Name must be 1–40 characters.");
  if (caption.length > 120) return fail(400, "Caption must be 120 characters or fewer.");
  if (event && !isEventSlug(event)) return fail(400, "Unknown event.");
  if (!consent) return fail(400, "Consent is required.");
  if (!Number.isInteger(width) || !Number.isInteger(height) || width < 1 || height < 1 || width > 4000 || height > 4000) {
    return fail(400, "Invalid image dimensions.");
  }

  let supabase: ReturnType<typeof createAdminClient>;
  try {
    supabase = createAdminClient();
  } catch (e) {
    console.error("[upload]", (e as Error).message);
    return fail(500, process.env.NODE_ENV === "development" ? (e as Error).message : "Uploads are misconfigured.");
  }
  // Fair-use cap per person/device (pending + approved; rejected photos don't count)
  const { count } = await supabase
    .from("photos")
    .select("id", { count: "exact", head: true })
    .eq("submitter_hash", device)
    .in("status", ["pending", "approved"]);
  if ((count ?? 0) >= LIMITS.photos) {
    return fail(429, `You've already uploaded ${LIMITS.photos} photos — that's the limit per person.`);
  }

  const id = crypto.randomUUID();
  const pathFull = `${id}/full.${EXT[full.type]}`;
  const pathThumb = `${id}/thumb.${EXT[thumb.type]}`;

  const storage = supabase.storage.from(BUCKET_PENDING);
  const [a, b] = await Promise.all([
    storage.upload(pathFull, full, { contentType: full.type, upsert: false }),
    storage.upload(pathThumb, thumb, { contentType: thumb.type, upsert: false }),
  ]);
  if (a.error || b.error) {
    await storage.remove([pathFull, pathThumb]);
    console.error("[upload] storage", a.error?.message, b.error?.message);
    return fail(500, "Could not store the photo. Try again.");
  }

  const { error } = await supabase.from("photos").insert({
    id,
    uploader_name: name,
    caption: caption || null,
    event_slug: event || null,
    width,
    height,
    path_full: pathFull,
    path_thumb: pathThumb,
    consent: true,
    submitter_hash: device,
  });
  if (error) {
    await storage.remove([pathFull, pathThumb]);
    console.error("[upload] insert", error.message);
    return fail(500, "Could not save the photo. Try again.");
  }

  return Response.json({ ok: true, status: "pending" }, { status: 201 });
}
