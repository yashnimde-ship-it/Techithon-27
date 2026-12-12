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

/** One QR stamp spot this phone scanned (D-023) */
export type WrappedStamp = { slug: string; name: string; ring: string; face: string; at: string };

export type WrappedData = {
  demo: boolean;
  /** "pass" = a registered competitor; "device" = built from what this phone did (no pass needed) */
  source: "pass" | "device";
  firstName: string;
  date: string; // "11.12.26"
  events: WrappedEvent[]; // in check-in order; [0] is the intro event
  minutes: number;
  status: FestStatus;
  photos: { src: string; number: number; caption: string }[];
  song: { title: string; artist: string; cover: string; votes: number; rank: number } | null;
  votesCast: number;
  twin: { firstName: string; song: string; more: number } | null;
  /** stamps in scan order, and how many spots exist */
  stamps: WrappedStamp[];
  stampTotal: number;
  /** minutes between first and last stamp ("on campus"), 0 if fewer than 2 */
  campusMinutes: number;
  fest: { photos: number; songs: number; topSong: string | null; busiestEvent: string | null; passes: number; live: boolean };
};

/** Six fest personalities (our take on a "status" story). Picked from what the student did. */
export const STATUSES: Record<string, FestStatus> = {
  hopper: { key: "hopper", title: "Arena Hopper", line: "Three arenas, zero chill. You treated the fest like a speedrun.", charm: "hopper" },
  loyal: { key: "loyal", title: "Loyal Coder", line: "You found your arena and never left it. Respect.", charm: "loyal" },
  night: { key: "night", title: "Night Owl", line: "The overnight build was your natural habitat.", charm: "night" },
  crowd: { key: "crowd", title: "Crowd Favourite", line: "Your song got the votes. The fest literally ran on your playlist.", charm: "crowd" },
  shutter: { key: "shutter", title: "Shutterbug", line: "If it happened, you have the photo. The Archive thanks you.", charm: "shutter" },
  explorer: { key: "explorer", title: "First-Timer", line: "One event, full send. Next year we'll see you in three.", charm: "explorer" },
  roamer: { key: "roamer", title: "Campus Roamer", line: "No single arena could hold you. You were all over campus.", charm: "roamer" },
  vibe: { key: "vibe", title: "Vibe Curator", line: "You didn't compete. You set the mood instead.", charm: "vibe" },
  spectator: { key: "spectator", title: "Front-Row Fan", line: "Every fest needs a crowd. You showed up and cheered.", charm: "spectator" },
};

export const fmtDuration = (m: number) => {
  const h = Math.floor(m / 60);
  const min = Math.round(m % 60);
  return h ? (min ? `${h} h ${min} m` : `${h} h`) : `${min} m`;
};
