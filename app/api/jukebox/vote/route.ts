import { createAdminClient } from "@/lib/supabase/admin";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { clientIp, voterHash } from "@/lib/jukebox/voter";
import { rateLimit } from "@/lib/rate-limit";

/** Toggle this device's vote on a song. Returns the new state and count. */
export async function POST(request: Request) {
  if (!isSupabaseConfigured() || !process.env.SUPABASE_SERVICE_ROLE_KEY) {
    return Response.json({ error: "Demo mode." }, { status: 503 });
  }
  const limit = rateLimit(`vote:${clientIp(request)}`, 40, 60_000);
  if (!limit.ok) return Response.json({ error: "Too many votes — slow down." }, { status: 429 });

  const body = (await request.json().catch(() => null)) as { songId?: string } | null;
  const songId = body?.songId ?? "";
  if (!/^[0-9a-f-]{36}$/.test(songId)) return Response.json({ error: "Bad request." }, { status: 400 });

  const supabase = createAdminClient();
  const { data: song } = await supabase.from("songs").select("id, status").eq("id", songId).maybeSingle();
  if (!song || song.status !== "approved") return Response.json({ error: "Song not found." }, { status: 404 });

  const hash = voterHash(request);
  const { error } = await supabase.from("song_votes").insert({ song_id: songId, voter_hash: hash });
  let voted = true;
  if (error) {
    if (error.code !== "23505") return Response.json({ error: "Vote failed." }, { status: 500 });
    await supabase.from("song_votes").delete().eq("song_id", songId).eq("voter_hash", hash);
    voted = false;
  }
  const { data: after } = await supabase.from("songs").select("votes").eq("id", songId).single();
  return Response.json({ voted, votes: after?.votes ?? 0 });
}
