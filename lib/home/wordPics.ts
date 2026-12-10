import type { Photo } from "@/lib/archive/types";

/**
 * Pictures for the "Choose from" word list (reference: genre list where hovering a word pops
 * four covers around it). Ours come from the fest itself: Archive photos of that event (live when
 * approved, else our seed posters), Jukebox discs for "Music", newest Archive photos for "Memories".
 * No stock images (D-013).
 */
export const WORD_EVENTS: Record<string, string[] | "music" | "latest"> = {
  Code: ["code-sprint"],
  Robots: ["robo-race"],
  Hackathons: ["hack-24"],
  Quizzes: ["tech-quiz"],
  Games: ["gaming-arena"],
  Design: ["design-duel"],
  Music: "music",
  Memories: "latest",
  "and more!": "latest",
};

export type WordPic = { src: string; alt: string };
export type WordPics = Record<string, WordPic[]>;

const PER_WORD = 4;

export function buildWordPics(archive: Photo[], seeds: Photo[], covers: { src: string; alt: string }[]): WordPics {
  const asPic = (p: Photo): WordPic => ({ src: p.thumb, alt: p.caption ? `${p.caption}` : `Archive photo #${p.number}` });
  const out: WordPics = {};
  let rot = 0; // rotate fallbacks so neighbouring words don't repeat the same filler
  for (const [word, rule] of Object.entries(WORD_EVENTS)) {
    let pool: WordPic[];
    if (rule === "music") pool = covers;
    else if (rule === "latest") pool = archive.map(asPic).slice(word === "Memories" ? 0 : 4);
    else {
      const has = (p: Photo) => !!p.eventSlug && rule.includes(p.eventSlug);
      pool = [...archive.filter(has), ...seeds.filter(has)].map(asPic);
    }
    const seen = new Set<string>();
    const pics = pool.filter((p) => !seen.has(p.src) && seen.add(p.src));
    // top up from campus shots, then any seed poster, so every word gets four cards
    const filler = [...seeds.filter((s) => s.eventSlug === "campus"), ...seeds].map(asPic);
    for (let i = 0; pics.length < PER_WORD && i < filler.length; i++) {
      const f = filler[(i + rot) % filler.length];
      if (!seen.has(f.src)) {
        seen.add(f.src);
        pics.push(f);
      }
    }
    rot += 3;
    out[word] = pics.slice(0, PER_WORD);
  }
  return out;
}
