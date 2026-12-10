import { STATUSES, type FestStatus } from "./types";

/**
 * Picks the fest personality from simple, explainable rules (judges can ask "why am I this?").
 * People without a pass (D-023) get statuses from stamps, photos and the Jukebox instead.
 */
export function pickStatus(input: {
  events: { slug: string; category: string }[];
  photos: number;
  songVotes: number;
  stamps?: number;
  votesCast?: number;
}): FestStatus {
  const stamps = input.stamps ?? 0;
  const cats = new Set(input.events.map((e) => e.category));
  if (input.songVotes >= 10) return STATUSES.crowd;
  if (input.events.some((e) => e.slug === "hack-24")) return STATUSES.night;
  if (input.photos >= 3) return STATUSES.shutter;
  if (input.events.length === 0) {
    if (stamps >= 3) return STATUSES.roamer;
    if ((input.votesCast ?? 0) >= 3 || input.songVotes > 0) return STATUSES.vibe;
    return STATUSES.spectator;
  }
  if (cats.size >= 3) return STATUSES.hopper;
  if (input.events.length >= 2) return STATUSES.loyal;
  return STATUSES.explorer;
}
