/**
 * Placeholder event list for the Archive upload dropdown and filters.
 * Replace with the `events` table once the committee shares the official list (roadmap Day 5).
 */
export const ARCHIVE_EVENTS = [
  { slug: "code-sprint", name: "Code Sprint" },
  { slug: "robo-race", name: "Robo Race" },
  { slug: "hack-24", name: "Hack 24" },
  { slug: "tech-quiz", name: "Tech Quiz" },
  { slug: "gaming-arena", name: "Gaming Arena" },
  { slug: "design-duel", name: "Design Duel" },
  { slug: "campus", name: "Around Campus" },
] as const;

export type EventSlug = (typeof ARCHIVE_EVENTS)[number]["slug"];

export const eventName = (slug: string | null) =>
  ARCHIVE_EVENTS.find((e) => e.slug === slug)?.name ?? null;

export const isEventSlug = (s: string): s is EventSlug => ARCHIVE_EVENTS.some((e) => e.slug === s);
