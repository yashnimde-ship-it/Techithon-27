/** Everything one TECHITHON'27 Wrapped story shows. Built from real data, or the demo sample. */
export type WrappedEvent = {
  slug: string;
  name: string;
  category: string;
  ring: string; // CSS colour for the disc ring
  colour: string; // Tailwind bg-* token
  minutes: number;
  checkedInAt: string; // "11:02 am"
  day: number;
};

export type FestStatus = { key: string; title: string; line: string; charm: string };

import type { Soundtrack } from "./soundtrack";

export type WrappedData = {
  demo: boolean;
  firstName: string;
  date: string; // "11.12.26"
  events: WrappedEvent[]; // in check-in order; [0] is the intro event
  minutes: number;
  status: FestStatus;
  photos: { src: string; number: number; caption: string }[];
  song: { title: string; artist: string; cover: string; votes: number; rank: number } | null;
  votesCast: number;
  twin: { firstName: string; song: string; more: number } | null;
  soundtrack: Soundtrack | null;
  fest: { photos: number; songs: number; topSong: string | null; busiestEvent: string | null; passes: number; live: boolean };
};

/** Six fest personalities (our take on a "status" story). Picked from what the student did. */
export const STATUSES: Record<string, FestStatus> = {
  hopper: { key: "hopper", title: "Arena Hopper", line: "Three arenas, zero chill. You treated the fest like a speedrun.", charm: "hop" },
  loyal: { key: "loyal", title: "Loyal Coder", line: "You found your arena and never left it. Respect.", charm: "heart" },
  night: { key: "night", title: "Night Owl", line: "The overnight build was your natural habitat.", charm: "moon" },
  crowd: { key: "crowd", title: "Crowd Favourite", line: "Your song got the votes. The fest literally ran on your playlist.", charm: "star" },
  shutter: { key: "shutter", title: "Shutterbug", line: "If it happened, you have the photo. The Archive thanks you.", charm: "camera" },
  explorer: { key: "explorer", title: "First-Timer", line: "One event, full send. Next year we'll see you in three.", charm: "spark" },
};

export const fmtDuration = (m: number) => {
  const h = Math.floor(m / 60);
  const min = Math.round(m % 60);
  return h ? (min ? `${h} h ${min} m` : `${h} h`) : `${min} m`;
};
