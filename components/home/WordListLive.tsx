import { getArchive } from "@/lib/archive/data";
import { buildWordPics } from "@/lib/home/wordPics";
import { WordList } from "./WordList";

/** Server wrapper: real approved fest photos first, topic photos (Unsplash) to fill. */
export async function WordListLive() {
  const archive = await getArchive();
  return <WordList pics={buildWordPics(archive.demo ? [] : archive.photos)} />;
}

/** Same section while live data streams in (topic photos only; no layout shift). */
export function WordListFallback() {
  return <WordList pics={buildWordPics([])} />;
}
