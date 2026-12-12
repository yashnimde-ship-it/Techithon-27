import { createAdminClient } from "@/lib/supabase/admin";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { lookupItunes, resolveSpotify } from "@/lib/jukebox/providers";
import { LIMITS, clientIp, deviceHash } from "@/lib/device";
import { rateLimit } from "@/lib/rate-limit";

type Body = {
  source?: "itunes" | "spotify";
  externalId?: string;
  artist?: string; // only used for Spotify (oEmbed has no artist field)
  addedBy?: string;
  dedication?: string;
  consent?: boolean;
};

const fail = (status: number, error: string) => Response.json({ error }, { status });

export async function POST(request: Request) {
  if (!isSupabaseConfigured() || !process.env.SUPABASE_SERVICE_ROLE_KEY) {
    return fail(503, "The jukebox is in demo mode (Supabase not connected).");
  }
  const device = await deviceHash();
  const limit = await rateLimit(`song:${device}`, 5, 10 * 60_000);
  const campus = await rateLimit(`song-ip:${clientIp(request)}`, 200, 10 * 60_000);
  if (!limit.ok || !campus.ok) return fail(429, "Slow down — try again in a few minutes.");

  const body = (await request.json().catch(() => null)) as Body | null;
  if (!body) return fail(400, "Bad request.");
  const addedBy = (body.addedBy ?? "").trim();
  const dedication = (body.dedication ?? "").trim();
  if (addedBy.length < 1 || addedBy.length > 40) return fail(400, "Name must be 1–40 characters.");
  if (dedication.length > 80) return fail(400, "Dedication must be 80 characters or fewer.");
  if (!body.consent) return fail(400, "Please confirm the song is fine for a college fest.");

  // Never trust song details from the browser: re-resolve them from the provider.
  const id = String(body.externalId ?? "");
  let track;
  try {
    track =
      body.source === "itunes" ? await lookupItunes(id)
      : body.source === "spotify" && /^[A-Za-z0-9]{22}$/.test(id) ? await resolveSpotify(id)
      : null;
  } catch {
    return fail(502, "Couldn't reach the music service. Try again.");
  }
  if (!track) return fail(404, "Song not found.");
  const artist = track.source === "spotify" ? (body.artist ?? "").trim() || track.artist : track.artist;
  if (!artist || artist.length > 160) return fail(400, "Add the artist name.");

  let supabase: ReturnType<typeof createAdminClient>;
  try {
    supabase = createAdminClient();
  } catch (e) {
    return fail(500, process.env.NODE_ENV === "development" ? (e as Error).message : "Jukebox is misconfigured.");
  }

  // Already on the wall? Count it as a vote instead of a duplicate disc.
  const { data: existing } = await supabase
    .from("songs")
    .select("id, number, status")
    .eq("source", track.source)
    .eq("external_id", track.externalId)
    .maybeSingle();
  if (existing) {
    if (existing.status === "approved") {
      await supabase.from("song_votes").insert({ song_id: existing.id, voter_hash: device });
      return Response.json({ ok: true, duplicate: true, number: existing.number });
    }
    return fail(409, existing.status === "pending" ? "That song is already waiting for approval." : "That song can't be added.");
  }

  // Fair-use cap per person/device (pending + approved; rejected songs don't count)
  const { count } = await supabase
    .from("songs")
    .select("id", { count: "exact", head: true })
    .eq("submitter_hash", device)
    .in("status", ["pending", "approved"]);
  if ((count ?? 0) >= LIMITS.songs) {
    return fail(429, `You've already added ${LIMITS.songs} songs — that's the limit per person. Vote for others instead!`);
  }

  const { error } = await supabase.from("songs").insert({
    source: track.source,
    external_id: track.externalId,
    title: track.title.slice(0, 160),
    artist: artist.slice(0, 160),
    cover_url: track.cover,
    preview_url: track.preview,
    external_url: track.externalUrl,
    added_by: addedBy,
    dedication: dedication || null,
    submitter_hash: device,
  });
  if (error) {
    console.error("[jukebox/add]", error.message);
    return fail(500, "Couldn't save the song. Try again.");
  }
  return Response.json({ ok: true, status: "pending" }, { status: 201 });
}
