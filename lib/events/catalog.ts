/**
 * TECHITHON'27 event catalogue: the ONE place to edit events, fees, team sizes, seats and slots.
 * Prices are checked against this file on the server, so the browser can never change a fee.
 *
 * SAMPLE_DATA = true shows a "sample line-up" note on /events.
 * Every value below is a PLACEHOLDER until the organisers confirm it. Never invent prizes:
 * leave `prize` as "TBA" until it is official.
 */

export const SAMPLE_DATA = true;

export type Category = "Coding" | "Robotics" | "Hackathon" | "Quiz" | "Gaming" | "Design" | "Security" | "Fun";
export type Day = 1 | 2;

export type FeeOption = {
  id: string; // stable id stored with a registration
  label: string; // "Solo", "Team of 2–4"
  players: { min: number; max: number };
  price: number; // rupees, whole number; 0 = free
};

export type FestEvent = {
  slug: string;
  name: string;
  blurb: string; // one line on the card
  overview: string; // pop-up text
  category: Category;
  mode: "Offline" | "Online";
  day: Day;
  start: string; // "10:00" 24h
  end: string;
  venue: string;
  seats: number; // registrations (teams count as one)
  options: FeeOption[];
  prize: string;
  coordinator?: { name: string; phone: string }; // phone as +91XXXXXXXXXX
  colour: string; // Tailwind bg-* token for the art tile
  ring: string; // CSS colour for the disc ring
};

const solo = (price: number): FeeOption[] => [{ id: "solo", label: "Solo", players: { min: 1, max: 1 }, price }];
const team = (min: number, max: number, price: number): FeeOption[] => [
  { id: `team-${min}-${max}`, label: `Team of ${min}–${max}`, players: { min, max }, price },
];

/** PLACEHOLDER line-up. Same working names the homepage and Archive already use. */
export const EVENTS: FestEvent[] = [
  {
    slug: "hack-24",
    name: "Hack 24",
    blurb: "An overnight build on real problem statements.",
    overview:
      "Pick a problem statement in the evening, build through the night and demo to the judges on Day 2 morning. Bring your own laptops; power and Wi-Fi are on us.",
    category: "Hackathon", mode: "Offline", day: 1, start: "18:00", end: "23:00", venue: "TBA",
    seats: 40, options: team(2, 4, 400), prize: "TBA", colour: "bg-sun", ring: "var(--tangerine)",
  },
  {
    slug: "code-sprint",
    name: "Code Sprint",
    blurb: "Speed-coding rounds against the clock.",
    overview: "Three timed rounds of algorithm problems. Fastest correct solutions climb a live leaderboard.",
    category: "Coding", mode: "Offline", day: 1, start: "11:00", end: "13:00", venue: "TBA",
    seats: 80, options: solo(100), prize: "TBA", colour: "bg-sky", ring: "var(--grape)",
  },
  {
    slug: "robo-race",
    name: "Robo Race",
    blurb: "Build a bot, race it down the track.",
    overview: "Bring a wired or wireless bot within the size limit and race it through the obstacle track. Best lap time wins.",
    category: "Robotics", mode: "Offline", day: 1, start: "12:00", end: "15:00", venue: "TBA",
    seats: 24, options: team(2, 3, 300), prize: "TBA", colour: "bg-lilac", ring: "var(--grape)",
  },
  {
    slug: "tech-quiz",
    name: "Tech Quiz",
    blurb: "Buzzers, brains and the occasional bad pun.",
    overview: "A written prelim, then six teams on buzzers for the final. Tech, startups, internet culture.",
    category: "Quiz", mode: "Offline", day: 1, start: "15:00", end: "17:00", venue: "TBA",
    seats: 60,
    options: [
      { id: "solo", label: "Solo", players: { min: 1, max: 1 }, price: 50 },
      { id: "duo", label: "Duo", players: { min: 2, max: 2 }, price: 80 },
    ],
    prize: "TBA", colour: "bg-mint", ring: "var(--ink)",
  },
  {
    slug: "capture-the-flag",
    name: "Capture the Flag",
    blurb: "Crack the challenges, grab the flags.",
    overview: "Jeopardy-style security challenges: web, crypto, forensics and reversing. Points for every flag you submit.",
    category: "Security", mode: "Online", day: 1, start: "18:00", end: "21:00", venue: "Online",
    seats: 50, options: team(1, 3, 150), prize: "TBA", colour: "bg-ink", ring: "var(--mint)",
  },
  {
    slug: "design-duel",
    name: "Design Duel",
    blurb: "UI challenges, judged live on the big screen.",
    overview: "Get a brief, design the screen in 45 minutes, present it live. Any design tool you like.",
    category: "Design", mode: "Offline", day: 2, start: "10:00", end: "12:00", venue: "TBA",
    seats: 30, options: solo(80), prize: "TBA", colour: "bg-butter", ring: "var(--pink)",
  },
  {
    slug: "gaming-arena",
    name: "Gaming Arena",
    blurb: "Bracket battles between the big events.",
    overview: "Knockout brackets on console and mobile. Titles are announced before the fest.",
    category: "Gaming", mode: "Offline", day: 2, start: "11:00", end: "16:00", venue: "TBA",
    seats: 32, options: solo(100), prize: "TBA", colour: "bg-blush", ring: "var(--pink)",
  },
  {
    slug: "bug-hunt",
    name: "Bug Hunt",
    blurb: "Find the bugs before they find you.",
    overview: "You get broken code in the language of your choice. Fix as many bugs as you can in an hour.",
    category: "Coding", mode: "Offline", day: 2, start: "12:00", end: "13:00", venue: "TBA",
    seats: 60, options: solo(0), prize: "TBA", colour: "bg-sky", ring: "var(--ink)",
  },
  {
    slug: "campus-hunt",
    name: "Campus Hunt",
    blurb: "Clues all over campus. Run.",
    overview: "Solve tech-flavoured clues hidden around the Atharva campus. First team to the final checkpoint wins.",
    category: "Fun", mode: "Offline", day: 2, start: "14:00", end: "16:00", venue: "Campus",
    seats: 20, options: team(3, 4, 200), prize: "TBA", colour: "bg-mint", ring: "var(--tangerine)",
  },
];

export const CATEGORIES: Category[] = ["Coding", "Hackathon", "Robotics", "Security", "Quiz", "Design", "Gaming", "Fun"];

export const bySlug = (slug: string) => EVENTS.find((e) => e.slug === slug);
export const optionOf = (e: FestEvent, id: string) => e.options.find((o) => o.id === id);

export const priceRange = (e: FestEvent) => {
  const p = e.options.map((o) => o.price);
  const lo = Math.min(...p);
  const hi = Math.max(...p);
  const f = (n: number) => (n === 0 ? "Free" : `₹${n}`);
  return lo === hi ? f(lo) : `${f(lo)}–${f(hi)}`;
};

export const isFree = (e: FestEvent) => e.options.every((o) => o.price === 0);

/** "10 am", "6:30 pm" */
export const clock = (t: string) => {
  const [h, m] = t.split(":").map(Number);
  const suffix = h >= 12 ? "pm" : "am";
  const h12 = h % 12 || 12;
  return m ? `${h12}:${String(m).padStart(2, "0")} ${suffix}` : `${h12} ${suffix}`;
};

export const slotLabel = (e: FestEvent) => `Day ${e.day} · ${clock(e.start)}–${clock(e.end)}`;

const mins = (t: string) => {
  const [h, m] = t.split(":").map(Number);
  return h * 60 + m;
};

/** Two events clash when they're on the same day and their times overlap. Online events never clash. */
export const clashes = (a: FestEvent, b: FestEvent) =>
  a.slug !== b.slug &&
  a.mode === "Offline" &&
  b.mode === "Offline" &&
  a.day === b.day &&
  mins(a.start) < mins(b.end) &&
  mins(b.start) < mins(a.end);

/** Seats already taken per event (paid + pending checkouts still holding a seat). */
export type SeatMap = Record<string, number>;
export const seatsLeft = (capacity: number, taken: SeatMap, slug: string) => Math.max(capacity - (taken[slug] ?? 0), 0);
