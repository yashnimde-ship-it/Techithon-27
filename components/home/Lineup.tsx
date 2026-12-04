import { LINEUP } from "@/lib/home/content";
import { HandNote } from "./HandNote";
import { Slider } from "./Slider";

const TILTS = ["-rotate-3", "rotate-1", "-rotate-1", "rotate-3", "-rotate-2", "rotate-2"];
const DROPS = ["mt-6", "mt-0", "mt-3", "mt-8", "mt-1", "mt-5"];
const FRAMES = ["border-ink", "border-lilac", "border-butter", "border-mint", "border-pink", "border-sky"];
const TAGS = ["bg-grape text-paper", "bg-pink text-paper", "bg-mint", "bg-sky", "bg-sun"];

/** "On the line-up": centred heading + slider of framed, tilted event cards (reference: monthly books row). */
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
          Six arenas, one campus. Official rules and timings
          <br className="hidden sm:block" /> drop when registration opens.
        </p>
      </div>
      <Slider label="Events on the line-up" className="mt-6">
        {LINEUP.map((e, i) => (
          <article
            key={e.slug}
            className={`flex w-[78vw] max-w-[19rem] shrink-0 snap-center flex-col self-start rounded-[2rem] border-[7px] ${FRAMES[i % FRAMES.length]} ${e.colour} p-3 pb-5 transition-transform duration-300 ease-[var(--ease-bounce)] hover:-translate-y-2 hover:rotate-0 ${TILTS[i % TILTS.length]} ${DROPS[i % DROPS.length]}`}
          >
            { }
            <img
              src={e.poster}
              alt=""
              draggable={false}
              className="aspect-[4/5] w-full rounded-[1.25rem] object-cover"
              loading="lazy"
            />
            <div className="mt-3 flex flex-wrap gap-1.5 px-1">
              {e.tags.map((t, j) => (
                <span key={t} className={`rounded-full px-2.5 py-0.5 text-sm font-bold ${TAGS[(i + j) % TAGS.length]}`}>
                  {t}
                </span>
              ))}
            </div>
            <h3 className="font-display mt-2 px-1 text-4xl">{e.name}</h3>
            <p className="mt-1 px-1 text-base leading-snug">{e.blurb}</p>
            <p className="mono-sm mt-3 px-1 uppercase opacity-70">Details soon</p>
          </article>
        ))}
      </Slider>
    </section>
  );
}
