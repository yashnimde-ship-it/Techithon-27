import "server-only";
import { bySlug } from "@/lib/events/catalog";
import { getArchive } from "@/lib/archive/data";
import { getJukebox } from "@/lib/jukebox/data";
import { fetchTaken } from "@/lib/events/seats";
import type { WrappedData } from "./types";

/** The "whole fest" slide: real numbers from the Archive, Jukebox and registrations (no personal data). */
export async function festTotals(): Promise<WrappedData["fest"]> {
  const [archive, jukebox, seats] = await Promise.all([getArchive(), getJukebox(), fetchTaken()]);
  const top = [...jukebox.songs].sort((a, b) => b.votes - a.votes)[0];
  const busiest = Object.entries(seats.taken).sort((a, b) => b[1] - a[1])[0];
  return {
    photos: archive.demo ? 0 : archive.photos.length,
    songs: jukebox.demo ? 0 : jukebox.songs.length,
    topSong: !jukebox.demo && top ? `${top.title} · ${top.artist}` : null,
    busiestEvent: busiest ? (bySlug(busiest[0])?.name ?? null) : null,
    passes: Object.values(seats.taken).reduce((s, n) => s + n, 0),
    live: !archive.demo || !jukebox.demo || seats.live,
  };
}
