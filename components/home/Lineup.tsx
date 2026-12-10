import Link from "next/link";
import { LINEUP } from "@/lib/home/content";
import { EVENTS, bySlug, slotLabel } from "@/lib/events/catalog";
import { unsplashUrl } from "@/lib/home/wordPics";
import { HandNote } from "./HandNote";
import { Slider } from "./Slider";

/** Topic photos per event (Unsplash License, hand-picked; same set as the word list, D-025) */
const PHOTO: Record<string, { id: string; alt: string }> = {
  "code-sprint": { id: "1555066931-4365d14bab8c", alt: "Laptop showing code" },
  "robo-race": { id: "1775826476148-1e35e8a74f09", alt: "Competition robot" },
  "hack-24": { id: "1504384764586-bb4cdc1707b0", alt: "Coder typing on a laptop late at night" },
  "tech-quiz": { id: "1701688821013-232a313f8cf8", alt: "Students seated at desks in a hall" },
  "gaming-arena": { id: "1758410473735-c76baff30a79", alt: "People playing video games" },
  "design-duel": { id: "1586717791821-3f44a563fa4c", alt: "Wireframes on a tablet with a stylus" },
};

const TILTS = ["-rotate-2", "rotate-1", "-rotate-1", "rotate-2", "-rotate-1", "rotate-1"];
const DROPS = ["mt-5", "mt-0", "mt-3", "mt-6", "mt-1", "mt-4"];
const TAGS = ["bg-paper", "bg-sun", "bg-mint", "bg-sky", "bg-blush"];

/**
 * "On the line-up": slider of Fest Pop sticker cards (ink outline, coloured mat, photo window,
 * outlined tags, real slot from the schedule), arrows on the card edges, and an "Explore more"
 * card at the end (reference: monthly books row; D-028).
 */
export function Lineup() {
  return (
    <section id="events" className="relative scroll-mt-16 bg-paper pt-24 pb-10 md:pt-32">
      <HandNote
        text="pick your|arenas, then|bring friends"
        className="absolute top-24 left-[7%] hidden -rotate-6 text-3xl md:block"
      />
      <div className="mx-auto flex max-w-4xl flex-col items-center gap-4 px-4 text-center">
        <h2 className="font-display text-[length:var(--text-h1)]">On the line-up</h2>
        <p className="text-lg leading-snug font-medium">
          Six arenas to start with. Swipe through,
          <br className="hidden sm:block" /> or explore all {EVENTS.length} events.
        </p>
      </div>
      <Slider label="Events on the line-up" controls="sides" className="mt-2">
        {LINEUP.map((e, i) => {
          const ev = bySlug(e.slug);
          const photo = PHOTO[e.slug];
          return (
            <article
              key={e.slug}
              className={`lineup-card flex w-[74vw] max-w-[18rem] shrink-0 snap-center flex-col self-start rounded-[1.75rem] border-[3px] border-ink ${e.colour} p-3 pb-4 ${TILTS[i % TILTS.length]} ${DROPS[i % DROPS.length]}`}
            >
              <div className="relative overflow-hidden rounded-[1.2rem] border-[3px] border-ink bg-paper">
                { }
                <img
                  src={photo ? unsplashUrl(photo.id, 560, 640) : e.poster}
                  alt={photo?.alt ?? ""}
                  draggable={false}
                  className="aspect-[7/8] w-full object-cover"
                  loading="lazy"
                />
                <span className="absolute top-2 left-2 rounded-full border-2 border-ink bg-paper px-2 py-0.5 font-mono text-[0.65rem] font-bold uppercase">
                  #{String(i + 1).padStart(2, "0")}
                </span>
              </div>
              <div className="mt-3 flex flex-wrap gap-1.5">
                {e.tags.map((t, j) => (
                  <span key={t} className={`rounded-full border-2 border-ink px-2.5 py-0.5 text-sm font-bold text-ink ${TAGS[(i + j) % TAGS.length]}`}>
                    {t}
                  </span>
                ))}
              </div>
              <h3 className="font-display mt-2 text-[2.1rem] leading-[0.95] text-ink">{e.name}</h3>
              <p className="mt-1.5 text-base leading-snug text-ink">{e.blurb}</p>
              <div className="mt-3 flex items-center justify-between gap-2 border-t-2 border-dashed border-ink/40 pt-3">
                <span className="font-mono text-[0.72rem] font-bold text-ink uppercase">{ev ? slotLabel(ev) : "Slot TBA"}</span>
                <Link href="/events" className="grid size-9 shrink-0 place-items-center rounded-full border-2 border-ink bg-ink text-paper" aria-label={`${e.name}: see details`}>
                  →
                </Link>
              </div>
            </article>
          );
        })}

        {/* Explore more: the 7th card */}
        <Link
          href="/events"
          className="lineup-card group flex w-[74vw] max-w-[18rem] shrink-0 snap-center flex-col justify-between self-stretch rounded-[1.75rem] border-[3px] border-ink bg-ink p-6 text-paper rotate-1"
        >
          <span className="font-mono text-[0.72rem] font-bold text-sun uppercase">+{EVENTS.length - LINEUP.length} more on the board</span>
          <span>
            <span className="font-display block text-[3rem] leading-[0.9]">
              Explore
              <br />
              all {EVENTS.length}
              <br />
              events
            </span>
            <span className="mt-3 block text-base text-paper/80">Capture the Flag, Bug Hunt, a campus hunt and more. Filter by day, fee and team size.</span>
          </span>
          <span className="flex items-center justify-between rounded-full border-[3px] border-paper bg-pink px-5 py-3 font-bold transition-transform group-hover:-translate-y-1">
            Explore more <span aria-hidden="true">→</span>
          </span>
        </Link>
      </Slider>
    </section>
  );
}
