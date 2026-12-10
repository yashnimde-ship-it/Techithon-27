import { getArchive, seedPhotos } from "@/lib/archive/data";
import { getJukebox } from "@/lib/jukebox/data";
import { buildWordPics } from "@/lib/home/wordPics";
import { WordList } from "./WordList";

/** Server wrapper: live Archive photos + Jukebox discs for the word list's pop-up cards. */
export async function WordListLive() {
  const [archive, jukebox] = await Promise.all([getArchive(), getJukebox()]);
  const covers = jukebox.songs.slice(0, 8).map((s) => ({ src: s.cover, alt: `${s.title} on the Jukebox` }));
  return <WordList pics={buildWordPics(archive.photos, seedPhotos, covers)} />;
}

/** Same section with our seed posters while live data streams in (no layout shift). */
export function WordListFallback() {
  return <WordList pics={buildWordPics(seedPhotos, seedPhotos, seedPhotos.slice(0, 6).map((p) => ({ src: p.thumb, alt: p.caption ?? "" })))} />;
}
