import "server-only";
import { connection } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { rowToPhoto } from "./map";
import seed from "./seed-manifest.json";
import { PHOTO_PUBLIC_COLUMNS, type Photo, type PhotoRow } from "./types";

const SEED_NAMES = [
  "Aarav Shah", "Isha Patil", "Kabir Mehta", "Ananya Iyer", "Rohan Desai", "Meera Nair",
  "Arjun Kulkarni", "Diya Joshi", "Vihaan Rao", "Sara Khan", "Neel Gupta", "Tara Menon",
  "Aditya Pawar", "Riya Sawant", "Om Jadhav", "Zoya Shaikh",
];

/** Demo-mode photos: typographic posters shipped in /public/seed. */
export const seedPhotos: Photo[] = seed
  .map((s, i) => ({
    id: `seed-${s.number}`,
    number: s.number,
    name: SEED_NAMES[i % SEED_NAMES.length],
    caption: s.title,
    eventSlug: s.event,
    width: s.width,
    height: s.height,
    full: s.file,
    thumb: s.file,
    createdAt: new Date(Date.UTC(2026, 11, 11, 9, 0) + s.number * 60_000).toISOString(),
  }))
  .reverse();

export type ArchiveData = { photos: Photo[]; demo: boolean };

/** Approved photos, newest first. Falls back to seeded posters when Supabase isn't set up or is empty. */
export async function getArchive(): Promise<ArchiveData> {
  await connection(); // live data, per request (supabase-js reads the clock while querying)
  if (!isSupabaseConfigured()) return { photos: seedPhotos, demo: true };
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("photos")
    .select(PHOTO_PUBLIC_COLUMNS)
    .eq("status", "approved")
    .order("number", { ascending: false })
    .limit(500);
  if (error) {
    console.error("[archive] load failed", error.message);
    return { photos: seedPhotos, demo: true };
  }
  const photos = (data as PhotoRow[]).map(rowToPhoto);
  return photos.length ? { photos, demo: false } : { photos: seedPhotos, demo: true };
}

export async function getPhotoWithNeighbours(number: number) {
  const { photos, demo } = await getArchive();
  const i = photos.findIndex((p) => p.number === number);
  if (i === -1) return null;
  return {
    photo: photos[i],
    newer: photos[i - 1] ?? null,
    older: photos[i + 1] ?? null,
    demo,
  };
}
