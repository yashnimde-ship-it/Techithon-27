/**
 * Homepage copy in one place so the team can swap in official details.
 * Anything marked PLACEHOLDER must be confirmed with the organisers before 11 Dec.
 * Rule: never invent dates, prizes, fees or eligibility — leave them TBA.
 */

export const FEST = {
  name: "TECHITHON'27",
  host: "Atharva University",
  city: "Mumbai",
  dates: "Dates TBA", // PLACEHOLDER: official fest dates
};

export type LineupEvent = {
  slug: string;
  name: string;
  blurb: string;
  tags: string[];
  colour: string; // Tailwind bg-* token
  poster: string;
};

/** PLACEHOLDER line-up: working names already used by The Archive filters. Replace with the official list. */
export const LINEUP: LineupEvent[] = [
  { slug: "code-sprint", name: "Code Sprint", blurb: "Speed-coding rounds against the clock.", tags: ["Coding", "Solo"], colour: "bg-sky", poster: "/seed/001.svg" },
  { slug: "robo-race", name: "Robo Race", blurb: "Build a bot, race it down the track.", tags: ["Robotics", "Team"], colour: "bg-lilac", poster: "/seed/002.svg" },
  { slug: "hack-24", name: "Hack 24", blurb: "An overnight build on real problem statements.", tags: ["Hackathon", "Team"], colour: "bg-sun", poster: "/seed/003.svg" },
  { slug: "tech-quiz", name: "Tech Quiz", blurb: "Buzzers, brains and the occasional bad pun.", tags: ["Quiz", "Duo"], colour: "bg-mint", poster: "/seed/004.svg" },
  { slug: "gaming-arena", name: "Gaming Arena", blurb: "Bracket battles between the big events.", tags: ["Games", "Solo"], colour: "bg-blush", poster: "/seed/005.svg" },
  { slug: "design-duel", name: "Design Duel", blurb: "UI challenges, judged live on the big screen.", tags: ["Design", "Solo"], colour: "bg-butter", poster: "/seed/006.svg" },
];

export const STEPS = [
  { title: "Register", text: "One short form. Pick the events you want.", colour: "bg-sun", art: "form" },
  { title: "Get your pass", text: "A QR pass for your phone. That's your ticket in.", colour: "bg-sky", art: "qr" },
  { title: "Show up & play", text: "Scan in, compete, drop photos and songs on the site.", colour: "bg-lilac", art: "play" },
  { title: "Get your Wrapped", text: "After the fest: your events, pics, songs and music twin.", colour: "bg-mint", art: "wrap" },
] as const;

export const WORDS = ["Code", "Robots", "Hackathons", "Quizzes", "Games", "Design", "Music", "Memories"];

/** Things this website actually does (no invented perks). */
export const PERKS = [
  { label: "Live Jukebox", colour: "bg-pink text-paper" },
  { label: "Photo Archive", colour: "bg-sky" },
  { label: "Your own Wrapped", colour: "bg-lilac" },
  { label: "QR check-in", colour: "bg-paper" },
  { label: "Team events", colour: "bg-mint" },
  { label: "Solo events", colour: "bg-tangerine" },
  { label: "Vote the DJ playlist", colour: "bg-grape text-paper" },
  { label: "Find your music twin", colour: "bg-blush" },
  { label: "3 photos each", colour: "bg-paper" },
  { label: "2 songs each", colour: "bg-sun" },
  { label: "Made by students", colour: "bg-ink text-paper" },
];

export const FAQ = [
  { q: "When is TECHITHON'27?", a: "The dates are being finalised. They'll go up here and on the registration form first." },
  { q: "How do I get my photo into The Archive?", a: "Tap Upload, add your photo, name and event. Once a moderator approves it, it gets a number and joins the wall. Up to 3 photos per person." },
  { q: "How does the Jukebox work?", a: "Search a song (or paste a Spotify link) to add it as a disc, then vote. The top-voted discs make the DJ-night playlist. Up to 2 songs per person; adding a song that's already there counts as a vote." },
  { q: "Do I need an account?", a: "Not for the Archive or the Jukebox. Registration will ask for your details so we can send your QR pass." },
  { q: "What's Wrapped?", a: "After the fest you get a short story of your day: events you checked into, your photos, your songs and the person whose music taste matches yours. It's opt-in." },
];
