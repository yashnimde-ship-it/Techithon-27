import { resolveSpotify, spotifyTrackId } from "@/lib/jukebox/providers";
import { clientIp } from "@/lib/jukebox/voter";
import { rateLimit } from "@/lib/rate-limit";

/** Spotify link → title + cover (oEmbed is called server-side because it has no CORS). */
export async function GET(request: Request) {
  const url = new URL(request.url).searchParams.get("url")?.trim() ?? "";
  const limit = rateLimit(`resolve:${clientIp(request)}`, 15, 60_000);
  if (!limit.ok) return Response.json({ error: "Too many links — wait a few seconds." }, { status: 429 });
  try {
    const id = await spotifyTrackId(url);
    if (!id) return Response.json({ error: "Paste a Spotify song link (open.spotify.com/track/…)." }, { status: 400 });
    const track = await resolveSpotify(id);
    if (!track) return Response.json({ error: "Couldn't read that song from Spotify." }, { status: 404 });
    return Response.json({ track });
  } catch (e) {
    console.error("[jukebox/resolve]", (e as Error).message);
    return Response.json({ error: "Spotify is unavailable right now." }, { status: 502 });
  }
}
