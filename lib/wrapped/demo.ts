import { bySlug } from "@/lib/events/catalog";
import seed from "@/lib/archive/seed-manifest.json";
import { pickStatus } from "./status";
import { SPOTS } from "@/lib/stamps/spots";
import type { WrappedData, WrappedEvent, WrappedStamp } from "./types";

const ev = (slug: string, minutes: number, checkedInAt: string): WrappedEvent => {
  const e = bySlug(slug)!;
  return { slug, name: e.name, category: e.category, ring: e.ring, colour: e.colour, minutes, checkedInAt, day: e.day };
};

/** Sample story for /wrapped?demo=1 (clearly labelled "sample" on screen). Fest totals are filled in live. */
export function demoWrapped(fest: WrappedData["fest"]): WrappedData {
  const events = [ev("code-sprint", 120, "10:58 am"), ev("tech-quiz", 120, "2:51 pm"), ev("capture-the-flag", 80, "6:04 pm")];
  const photos = seed.filter((s) => ["code-sprint", "tech-quiz"].includes(s.event)).slice(0, 3);
  return {
    demo: true,
    source: "pass",
    firstName: "Yash",
    date: "11.12.26",
    events,
    minutes: events.reduce((s, e) => s + e.minutes, 0),
    status: pickStatus({ events, photos: 1, songVotes: 4 }),
    photos: (photos.length ? photos : seed.slice(0, 3)).map((p) => ({ src: p.file, number: p.number, caption: p.title })),
    song: { title: "Kesariya", artist: "Arijit Singh", cover: seed[4]?.file ?? seed[0].file, votes: 7, rank: 3 },
    votesCast: 12,
    twin: { firstName: "Isha", song: "Kesariya", more: 2 },
    stamps: [],
    stampTotal: SPOTS.length,
    campusMinutes: 0,
    fest,
  };
}

const stamp = (slug: string, at: string): WrappedStamp => {
  const s = SPOTS.find((x) => x.slug === slug)!;
  return { slug, name: s.name, ring: s.ring, face: s.face, at };
};

/** Sample walk-in visitor (no pass): stamps, photos and the Jukebox only. /wrapped?demo=visitor */
export function demoVisitor(fest: WrappedData["fest"]): WrappedData {
  const stamps = [
    stamp("main-gate", "11:42 am"),
    stamp("info-desk", "11:55 am"),
    stamp("food-court", "1:10 pm"),
    stamp("gaming-zone", "2:35 pm"),
    stamp("photo-booth", "4:05 pm"),
    stamp("dj-stage", "7:20 pm"),
  ];
  const photos = seed.filter((s) => ["photo-booth", "dj-night"].includes(s.event)).slice(0, 2);
  const status = pickStatus({ events: [], photos: 2, songVotes: 3, stamps: stamps.length, votesCast: 9 });
  return {
    demo: true,
    source: "device",
    firstName: "Rahul",
    date: "11.12.26",
    events: [],
    minutes: 0,
    status,
    photos: (photos.length ? photos : seed.slice(5, 7)).map((p) => ({ src: p.file, number: p.number, caption: p.title })),
    song: { title: "Kesariya", artist: "Arijit Singh", cover: seed[4]?.file ?? seed[0].file, votes: 3, rank: 5 },
    votesCast: 9,
    twin: null,
    stamps,
    stampTotal: SPOTS.length,
    campusMinutes: 7 * 60 + 38,
    fest,
  };
}
