"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { LINEUP } from "@/lib/home/content";

const TILTS = ["-rotate-2", "rotate-2", "-rotate-1", "rotate-3", "-rotate-3", "rotate-1"];

/** "On the line-up": tilted colourful event cards that drift sideways as you scroll (desktop). */
export function Lineup() {
  const root = useRef<HTMLElement>(null);
  const track = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = root.current;
    const tr = track.current;
    if (!el || !tr) return;
    gsap.registerPlugin(ScrollTrigger);
    const mm = gsap.matchMedia(el);
    mm.add("(min-width: 1024px) and (prefers-reduced-motion: no-preference)", () => {
      gsap.fromTo(
        tr,
        { x: () => window.innerWidth * 0.2 },
        {
          x: () => -(tr.scrollWidth - window.innerWidth * 0.8),
          ease: "none",
          scrollTrigger: { trigger: el, start: "top bottom", end: "bottom top", scrub: 0.6, invalidateOnRefresh: true },
        },
      );
    });
    return () => mm.revert();
  }, []);

  return (
    <section ref={root} id="events" className="scroll-mt-20 overflow-hidden py-20 md:py-28">
      <div className="flex flex-col gap-3 px-5 md:flex-row md:items-end md:justify-between md:px-10">
        <h2 className="font-display text-[length:var(--text-h1)]">On the line-up</h2>
        <p className="hand max-w-xs rotate-[-3deg] text-2xl md:text-3xl">
          working list! official events, rules &amp; timings drop with registration ✍
        </p>
      </div>

      <div
        ref={track}
        className="mt-10 flex snap-x snap-mandatory gap-4 overflow-x-auto px-5 pt-4 pb-6 [scrollbar-width:none] md:px-10 lg:w-max lg:snap-none lg:gap-6 lg:overflow-visible lg:px-0"
      >
        {LINEUP.map((e, i) => (
          <article
            key={e.slug}
            className={`group flex w-[78vw] max-w-[22rem] shrink-0 snap-center flex-col gap-4 rounded-[var(--radius-card)] p-4 transition-transform duration-300 ease-[var(--ease-bounce)] hover:-translate-y-2 hover:rotate-0 sm:w-[20rem] lg:w-[22rem] ${e.colour} ${TILTS[i % TILTS.length]}`}
          >
            { }
            <img src={e.poster} alt="" className="aspect-[5/4] w-full rounded-[var(--radius-tile)] object-cover" loading="lazy" />
            <div className="flex flex-wrap gap-1.5">
              {e.tags.map((t) => (
                <span key={t} className="mono-label rounded-full bg-paper px-3 py-1 text-sm">
                  {t}
                </span>
              ))}
            </div>
            <h3 className="font-display text-4xl">{e.name}</h3>
            <p className="text-base leading-snug">{e.blurb}</p>
            <p className="mono-sm mt-auto uppercase opacity-70">Details soon</p>
          </article>
        ))}
      </div>
    </section>
  );
}
