import type { Photo } from "@/lib/archive/types";

/**
 * Pictures for the "Choose from" word list (reference: genre list where hovering a word pops four
 * covers around it). Real fest photos come first: approved Archive photos tagged with that event.
 * Until there are enough, each word is topped up with real topic photos from Unsplash (free
 * Unsplash License: commercial use, no fee, no attribution required; we credit anyway) (D-025).
 * Picked by hand from Unsplash search on 10 Dec 2026 so every picture shows the topic.
 */
const UNSPLASH: Record<string, { id: string; alt: string }[]> = {
  Code: [
    { id: "1555066931-4365d14bab8c", alt: "Laptop showing code" },
    { id: "1607799279861-4dd421887fb3", alt: "Laptop screen with colourful code" },
    { id: "1614741118887-7a4ee193a5fa", alt: "Monitor and laptop showing code" },
    { id: "1555099962-4199c345e5dd", alt: "Laptop with code on a desk" },
  ],
  Robots: [
    { id: "1775826476148-1e35e8a74f09", alt: "Competition robot" },
    { id: "1775826476139-b5968f28ebdb", alt: "Robot with yellow wheels on a mat" },
    { id: "1742767069929-0c663150b164", alt: "Robot prototype on the floor" },
    { id: "1562758778-e5638b5b6607", alt: "Robot built from wires and sensors" },
  ],
  Hackathons: [
    { id: "1731160807880-daf859b64420", alt: "Students at tables with laptops" },
    { id: "1504384764586-bb4cdc1707b0", alt: "Coder typing on a laptop late at night" },
    { id: "1632910121591-29e2484c0259", alt: "Two people working on code together" },
    { id: "1504384308090-c894fdcc538d", alt: "Large room of people working at desks" },
  ],
  Quizzes: [
    { id: "1701688821013-232a313f8cf8", alt: "Students seated at desks in a hall" },
    { id: "1659080907377-ee6a57fb6b9c", alt: "Student holding a trophy" },
    { id: "1742549586702-c23994895082", alt: "Students writing a test" },
    { id: "1660795864432-6e63a88bfb40", alt: "Rows of students in a hall" },
  ],
  Games: [
    { id: "1758410473735-c76baff30a79", alt: "People playing video games" },
    { id: "1636487658582-96efd1693bcb", alt: "Gamer at a monitor with purple lights" },
    { id: "1542751371-adc38448a05e", alt: "Gamer in a gaming chair" },
    { id: "1534423861386-85a16f5d13fd", alt: "Playing a game on a PC" },
  ],
  Design: [
    { id: "1586717791821-3f44a563fa4c", alt: "Wireframes on a tablet with a stylus" },
    { id: "1587440871875-191322ee64b0", alt: "Team sketching ideas on paper" },
    { id: "1561070791-2526d30994b5", alt: "Colour swatch book" },
    { id: "1576153192396-180ecef2a715", alt: "Sketching app screens on paper" },
  ],
  Music: [
    { id: "1496337589254-7e19d01cec44", alt: "DJ at the turntables" },
    { id: "1506157786151-b8491531f063", alt: "Crowd with hands up at a concert" },
    { id: "1768054183832-8b2307d994ab", alt: "Confetti over a cheering crowd" },
    { id: "1574155376612-bfa4ed8aabfd", alt: "Crowd under red stage lights" },
  ],
  // no faces here (organiser's call): things that say "memories" instead
  Memories: [
    { id: "1622126128180-ba5db1f738d8", alt: "Polaroid photo in a pink frame" },
    { id: "1595401735913-4ca17c66e755", alt: "Film camera" },
    { id: "1608991969807-3833f043d0ca", alt: "String lights glowing at night" },
    { id: "1513151233558-d860c5398176", alt: "Colourful confetti in the air" },
  ],
  "and more!": [
    { id: "1587825140708-dfaf72ae4b04", alt: "Speaker on stage before a big audience" },
    { id: "1560439514-4e9645039924", alt: "Crowd at a tech event" },
    { id: "1505373877841-8d25f7d46678", alt: "Talk in front of a large screen" },
    { id: "1540575467063-178a50c2df87", alt: "Audience at a conference" },
  ],
};

/** Which Archive events count as each word (null = topic photos only). */
const WORD_EVENTS: Record<string, string[] | null> = {
  Code: ["code-sprint"],
  Robots: ["robo-race"],
  Hackathons: ["hack-24"],
  Quizzes: ["tech-quiz"],
  Games: ["gaming-arena"],
  Design: ["design-duel"],
  Music: null,
  Memories: null, // stock only: the newest uploads could be anything (and faces)
  "and more!": null,
};

export type WordPic = { src: string; alt: string };
export type WordPics = Record<string, WordPic[]>;

const PER_WORD = 4;
/** Hotlinked Unsplash image, cropped server-side by Unsplash's CDN */
export const unsplashUrl = (id: string, w = 480, h = 600) => `https://images.unsplash.com/photo-${id}?w=${w}&h=${h}&fit=crop&auto=format&q=70`;
const unsplash = (id: string) => unsplashUrl(id);

/** `archive` = approved real fest photos only (pass [] in demo mode: seed posters never show here). */
export function buildWordPics(archive: Photo[]): WordPics {
  const out: WordPics = {};
  for (const [word, stock] of Object.entries(UNSPLASH)) {
    const rule = WORD_EVENTS[word];
    const real = rule ? archive.filter((p) => !!p.eventSlug && rule.includes(p.eventSlug)) : [];
    out[word] = [
      ...real.map((p) => ({ src: p.thumb, alt: p.caption ?? `Fest photo #${p.number}` })),
      ...stock.map((s) => ({ src: unsplash(s.id), alt: s.alt })),
    ].slice(0, PER_WORD);
  }
  return out;
}

export const UNSPLASH_IDS = Object.values(UNSPLASH).flat().map((s) => s.id);
