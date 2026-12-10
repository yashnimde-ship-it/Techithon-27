import "server-only";
import { createAdminClient } from "@/lib/supabase/admin";
import { rowToPhoto } from "@/lib/archive/map";
import type { PhotoRow } from "@/lib/archive/types";
import type { SongRow } from "@/lib/jukebox/types";
import { SPOTS, spotBySlug } from "@/lib/stamps/spots";
import { pickStatus } from "./status";
import type { WrappedData, WrappedStamp } from "./types";

/**
 * "Wrapped on this phone" (D-023): one browser's own activity, found by its secret device cookie
 * (the hash is computed server-side; the raw ID never leaves the httpOnly cookie). The service-role
 * key is used here only to read rows for that one hash, like lib/pass/load.ts reads one pass.
 * Only approved photos and songs are shown, so nothing unmoderated reaches a story.
 */
const IST = { timeZone: "Asia/Kolkata" } as const;
const clock = (iso: string) => new Date(iso).toLocaleTimeString("en-IN", { ...IST, hour: "numeric", minute: "2-digit" }).toLowerCase();
const day = (iso: string) => {
  const p = new Intl.DateTimeFormat("en-GB", { ...IST, day: "2-digit", month: "2-digit", year: "2-digit" }).formatToParts(new Date(iso));
  const get = (t: string) => p.find((x) => x.type === t)?.value ?? "";
  return `${get("day")}.${get("month")}.${get("year")}`;
};
/** First word of a typed name, tidied ("rahul sharma" → "Rahul"). Never anyone else's name. */
const firstWord = (name: string | undefined) => {
  const w = (name ?? "").trim().split(/\s+/)[0]?.replace(/[^\p{L}\p{N}'-]/gu, "").slice(0, 16) ?? "";
  return w ? w[0].toUpperCase() + w.slice(1) : "";
};

export async function deviceWrapped(hash: string, fest: WrappedData["fest"]): Promise<WrappedData | null> {
  if (!/^[0-9a-f]{64}$/.test(hash)) return null;
  const db = createAdminClient();
  const [photosRes, songsRes, votesRes, stampsRes] = await Promise.all([
    db.from("photos").select("*").eq("submitter_hash", hash).eq("status", "approved").order("created_at", { ascending: true }).limit(6),
    db.from("songs").select("*").eq("submitter_hash", hash).eq("status", "approved").order("votes", { ascending: false }).limit(2),
    db.from("song_votes").select("song_id", { count: "exact", head: true }).eq("voter_hash", hash),
    db.from("stamps").select("spot, created_at").eq("device_hash", hash).order("created_at", { ascending: true }),
  ]);
  const photoRows = (photosRes.data ?? []) as PhotoRow[];
  const songRows = (songsRes.data ?? []) as SongRow[];
  const votesCast = votesRes.count ?? 0;
  // stamps table missing (migration not run yet) or retired spots shouldn't break the rest
  const stampRows = stampsRes.error ? [] : ((stampsRes.data ?? []) as { spot: string; created_at: string }[]).filter((r) => spotBySlug(r.spot));

  const stamps: WrappedStamp[] = stampRows.map((r) => {
    const s = spotBySlug(r.spot)!;
    return { slug: s.slug, name: s.name, ring: s.ring, face: s.face, at: clock(r.created_at) };
  });
  if (!photoRows.length && !songRows.length && !votesCast && !stamps.length) return null;

  const top = songRows[0];
  let song: WrappedData["song"] = null;
  if (top) {
    const { count } = await db.from("songs").select("id", { count: "exact", head: true }).eq("status", "approved").gt("votes", top.votes);
    song = { title: top.title, artist: top.artist, cover: top.cover_url, votes: top.votes, rank: (count ?? 0) + 1 };
  }

  const times = [...stampRows.map((r) => r.created_at), ...photoRows.map((r) => r.created_at), ...songRows.map((r) => r.created_at)].sort();
  const span = stampRows.length > 1 ? (Date.parse(stampRows.at(-1)!.created_at) - Date.parse(stampRows[0].created_at)) / 60_000 : 0;
  const latestName = [...photoRows.map((r) => ({ at: r.created_at, n: r.uploader_name })), ...songRows.map((r) => ({ at: r.created_at, n: r.added_by }))].sort((a, b) => b.at.localeCompare(a.at))[0]?.n;

  return {
    demo: false,
    source: "device",
    firstName: firstWord(latestName) || "Friend",
    date: times[0] ? day(times[0]) : day(new Date().toISOString()),
    events: [],
    minutes: 0,
    status: pickStatus({ events: [], photos: photoRows.length, songVotes: top?.votes ?? 0, stamps: stamps.length, votesCast }),
    photos: photoRows.map(rowToPhoto).map((p) => ({ src: p.full, number: p.number, caption: p.caption ?? `#${p.number}` })),
    song,
    votesCast,
    twin: null, // twins are opt-in; there's no opt-in without a pass
    stamps,
    stampTotal: SPOTS.length,
    campusMinutes: Math.round(span),
    fest,
  };
}
