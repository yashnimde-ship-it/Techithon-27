import { bySlug } from "@/lib/events/catalog";
import seed from "@/lib/archive/seed-manifest.json";
import { pickStatus } from "./status";
import { DEMO_SOUNDTRACK } from "./soundtrack";
import type { WrappedData, WrappedEvent } from "./types";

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
    firstName: "Yash",
    date: "11.12.26",
    events,
    minutes: events.reduce((s, e) => s + e.minutes, 0),
    status: pickStatus({ events, photos: 1, songVotes: 4 }),
    photos: (photos.length ? photos : seed.slice(0, 3)).map((p) => ({ src: p.file, number: p.number, caption: p.title })),
    song: { title: "Kesariya", artist: "Arijit Singh", cover: seed[4]?.file ?? seed[0].file, votes: 7, rank: 3 },
    votesCast: 12,
    twin: { firstName: "Isha", song: "Kesariya", more: 2 },
    soundtrack: DEMO_SOUNDTRACK,
    fest,
  };
}
