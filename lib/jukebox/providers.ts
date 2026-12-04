import "server-only";
import type { TrackCandidate } from "./types";

/**
 * Music metadata providers. We never download or host audio:
 * - iTunes Search API (no key): metadata, cover art, Apple's official 30-s preview URL.
 * - Spotify oEmbed (no key, server-side only — it has no CORS): title, cover, embed.
 */

const ITUNES = "https://itunes.apple.com";
const TTL = 15 * 60_000;
const cache = new Map<string, { at: number; value: unknown }>();

async function cached<T>(key: string, fn: () => Promise<T>): Promise<T> {
  const hit = cache.get(key);
  if (hit && Date.now() - hit.at < TTL) return hit.value as T;
  const value = await fn();
  cache.set(key, { at: Date.now(), value });
  if (cache.size > 500) cache.delete(cache.keys().next().value as string);
  return value;
}

type ItunesTrack = {
  trackId: number;
  trackName: string;
  artistName: string;
  artworkUrl100?: string;
  previewUrl?: string;
  trackViewUrl?: string;
  kind?: string;
};

const bigArtwork = (url?: string) => (url ? url.replace(/\/\d+x\d+bb\./, "/600x600bb.") : "");

const fromItunes = (t: ItunesTrack): TrackCandidate => ({
  source: "itunes",
  externalId: String(t.trackId),
  title: t.trackName,
  artist: t.artistName,
  cover: bigArtwork(t.artworkUrl100),
  preview: t.previewUrl ?? null,
  externalUrl: t.trackViewUrl ?? `https://music.apple.com/in/song/${t.trackId}`,
});

async function itunes(path: string): Promise<ItunesTrack[]> {
  const res = await fetch(`${ITUNES}${path}`, { headers: { Accept: "application/json" } });
  if (!res.ok) throw new Error(`iTunes ${res.status}`);
  const json = (await res.json()) as { results?: ItunesTrack[] };
  return (json.results ?? []).filter((t) => t.kind === "song" || t.trackId);
}

/** Up to 5 songs from the Indian store. */
export const searchItunes = (q: string) =>
  cached(`s:${q.toLowerCase()}`, async () => {
    const params = new URLSearchParams({ term: q, media: "music", entity: "song", country: "IN", limit: "5" });
    return (await itunes(`/search?${params}`)).map(fromItunes).filter((t) => t.cover);
  });

export const lookupItunes = (id: string) =>
  cached(`l:${id}`, async () => {
    if (!/^\d{1,15}$/.test(id)) return null;
    const [t] = await itunes(`/lookup?id=${id}&country=IN&entity=song`);
    return t ? fromItunes(t) : null;
  });

// ── Spotify ────────────────────────────────────────────────────────────────
const SPOTIFY_TRACK = /^https:\/\/open\.spotify\.com\/(?:intl-[a-z]{2}(?:-[a-z]{2})?\/)?track\/([A-Za-z0-9]{22})/;

/** Accepts open.spotify.com track links (with or without intl-xx) and spotify.link short links. */
export async function spotifyTrackId(input: string): Promise<string | null> {
  const url = input.trim();
  const direct = url.match(SPOTIFY_TRACK);
  if (direct) return direct[1];
  if (/^https:\/\/spotify\.link\/[A-Za-z0-9]+$/.test(url)) {
    // Short links redirect (sometimes via an HTML page) to open.spotify.com/track/…
    const res = await fetch(url, { redirect: "follow" });
    const finalUrl = res.url;
    const m = finalUrl.match(SPOTIFY_TRACK);
    if (m) return m[1];
    const html = await res.text();
    const inPage = html.match(/https:\/\/open\.spotify\.com\/track\/([A-Za-z0-9]{22})/);
    return inPage ? inPage[1] : null;
  }
  return null;
}

type OEmbed = { title?: string; thumbnail_url?: string };

/** Title + cover from Spotify oEmbed; cover and artist backfilled from iTunes when missing. */
export const resolveSpotify = (trackId: string) =>
  cached(`sp:${trackId}`, async (): Promise<TrackCandidate | null> => {
    const trackUrl = `https://open.spotify.com/track/${trackId}`;
    const res = await fetch(`https://open.spotify.com/oembed?url=${encodeURIComponent(trackUrl)}`);
    if (!res.ok) return null;
    const o = (await res.json()) as OEmbed;
    const title = (o.title ?? "").trim();
    if (!title) return null;
    let cover = o.thumbnail_url ?? "";
    let artist = "";
    try {
      const [guess] = await searchItunes(title);
      if (guess) {
        artist = guess.artist;
        if (!cover) cover = guess.cover;
      }
    } catch {
      // iTunes is only a best-effort helper here
    }
    if (!cover) return null;
    return { source: "spotify", externalId: trackId, title, artist, cover, preview: null, externalUrl: trackUrl };
  });
