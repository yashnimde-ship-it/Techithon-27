import "server-only";
import { connection } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import seed from "@/lib/archive/seed-manifest.json";
import { SONG_PUBLIC_COLUMNS, rowToSong, type Song, type SongRow } from "./types";

/** Demo discs (labels = generated TECHITHON posters). No audio. */
export const demoSongs: Song[] = seed.slice(0, 10).map((s, i) => ({
  id: `demo-${s.number}`,
  number: 10 - i,
  source: "itunes",
  externalId: `demo-${s.number}`,
  title: s.title,
  artist: "Demo disc",
  cover: s.file,
  preview: null,
  externalUrl: "",
  addedBy: "TECHITHON'27",
  dedication: "Add the first real song",
  votes: 0,
  createdAt: new Date(Date.UTC(2026, 11, 11)).toISOString(),
  demo: true,
}));

export type JukeboxData = { songs: Song[]; demo: boolean };

export async function getJukebox(): Promise<JukeboxData> {
  await connection(); // live data, per request (supabase-js reads the clock while querying)
  if (!isSupabaseConfigured()) return { songs: demoSongs, demo: true };
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("songs")
    .select(SONG_PUBLIC_COLUMNS)
    .eq("status", "approved")
    .order("number", { ascending: false })
    .limit(300);
  if (error) {
    console.error("[jukebox] load failed", error.message);
    return { songs: demoSongs, demo: true };
  }
  const songs = (data as SongRow[]).map(rowToSong);
  return songs.length ? { songs, demo: false } : { songs: demoSongs, demo: true };
}
