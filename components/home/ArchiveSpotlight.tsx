import Link from "next/link";
import { getArchive } from "@/lib/archive/data";
import { eventName } from "@/lib/archive/events";
import { padNumber } from "@/lib/archive/types";
import { Slider } from "./Slider";
import { Starburst } from "./Starburst";
import { HeartEyes, Sparkle } from "./Stickers";

const FRAMES = [
  ["border-cherry", "bg-sky"],
  ["border-ink", "bg-blush"],
  ["border-grape", "bg-butter"],
  ["border-pink", "bg-mint"],
  ["border-tangerine", "bg-lilac"],
];

/** Big framed spotlight cards for the newest Archive photos (reference: exclusive-release slider). */
export async function ArchiveSpotlight() {
  const { photos, demo } = await getArchive();
  const latest = photos.slice(0, 5);
  return (
    <section className="relative bg-paper pt-24 pb-16 md:pt-32">
      <div className="mx-auto flex max-w-2xl flex-col items-center gap-4 px-4 text-center">
        <h2 className="font-display text-[length:var(--text-h1)]">Fresh from the Archive</h2>
        <p className="text-lg leading-snug font-medium">
          Every photo students upload gets a number.
          <br className="hidden sm:block" /> No, you can&apos;t find these anywhere else.
        </p>
      </div>
      <Slider label="Newest Archive photos" className="mt-4">
        {latest.map((p, i) => {
          const [frame, bg] = FRAMES[i % FRAMES.length];
          return (
            <Link
              key={p.id}
              href={`/archive/${p.number}`}
              draggable={false}
              className={`group relative grid w-[86vw] max-w-[52rem] shrink-0 snap-center grid-cols-1 items-center gap-4 rounded-[2.5rem] border-[8px] p-6 md:grid-cols-[1fr_1.1fr_1fr] md:p-10 ${frame} ${bg}`}
            >
              <p className="hand order-2 -rotate-3 text-center text-2xl text-grape md:order-1 md:text-3xl">
                No. {padNumber(p.number)},
                <br />
                shot by {p.name}
              </p>
              <div className="relative order-1 mx-auto w-[70%] md:order-2 md:w-full">
                { }
                <img
                  src={p.thumb}
                  alt={p.caption ?? `Archive photo ${padNumber(p.number)} by ${p.name}`}
                  draggable={false}
                  loading="lazy"
                  className="aspect-[4/5] w-full rotate-2 rounded-[1.25rem] border-[6px] border-paper object-cover transition-transform duration-500 ease-[var(--ease-bounce)] group-hover:rotate-0"
                />
                <Starburst label={padNumber(p.number)} fill="var(--sun)" className="absolute -top-8 -right-8 w-24 rotate-12" />
              </div>
              <div className="order-3 flex flex-col items-center gap-4">
                <p className="hand rotate-2 text-center text-2xl text-grape md:text-3xl">
                  {p.caption ? `"${p.caption}"` : eventName(p.eventSlug) ?? "Around campus"}
                </p>
                {eventName(p.eventSlug) && (
                  <span className="rounded-full bg-paper px-3 py-1 text-sm font-bold">{eventName(p.eventSlug)}</span>
                )}
                <span className="split">
                  <span>See it in the Archive</span>
                  <span aria-hidden="true">→</span>
                </span>
              </div>
              {i === 0 && <HeartEyes className="absolute -right-4 -bottom-6 w-16 rotate-12 md:w-20" />}
              {i === 0 && <Sparkle className="absolute -top-6 left-8 w-12" />}
            </Link>
          );
        })}
      </Slider>
      {demo && <p className="mono-sm text-center uppercase">Demo posters until the first photo is approved</p>}
    </section>
  );
}

export function ArchiveSpotlightFallback() {
  return <section className="h-[44rem] bg-paper" aria-busy="true" />;
}
