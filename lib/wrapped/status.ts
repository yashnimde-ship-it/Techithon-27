import { STATUSES, type FestStatus } from "./types";

/** Picks the fest personality from simple, explainable rules (judges can ask "why am I this?"). */
export function pickStatus(input: { events: { slug: string; category: string }[]; photos: number; songVotes: number }): FestStatus {
  const cats = new Set(input.events.map((e) => e.category));
  if (input.songVotes >= 10) return STATUSES.crowd;
  if (input.events.some((e) => e.slug === "hack-24")) return STATUSES.night;
  if (input.photos >= 3) return STATUSES.shutter;
  if (cats.size >= 3) return STATUSES.hopper;
  if (input.events.length >= 2) return STATUSES.loyal;
  return STATUSES.explorer;
}
