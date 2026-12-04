"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { WORDS } from "@/lib/home/content";

const NOTES: Record<number, string> = { 2: "← the big one", 5: "pixels count too", 7: "(that's the Archive)" };

/** Hot-pink section: giant words that ink in one by one as they scroll past. */
export function WordList() {
  const root = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    gsap.registerPlugin(ScrollTrigger);
    const mm = gsap.matchMedia(el);
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      gsap.utils.toArray<HTMLElement>("[data-word]", el).forEach((w, i) => {
        gsap.fromTo(
          w,
          { opacity: 0.22, x: i % 2 ? 40 : -40 },
          { opacity: 1, x: 0, ease: "none", scrollTrigger: { trigger: w, start: "top 85%", end: "top 50%", scrub: true } },
        );
      });
    });
    return () => mm.revert();
  }, []);

  return (
    <section ref={root} className="mx-2 overflow-hidden rounded-[var(--radius-card)] bg-pink px-5 py-16 md:mx-4 md:px-10 md:py-24">
      <p className="mono-label mb-6 w-max rounded-full bg-paper px-3 py-1">What&apos;s on</p>
      <ul className="flex flex-col">
        {WORDS.map((w, i) => (
          <li key={w} data-word className="flex flex-wrap items-baseline gap-x-6">
            <span className="font-display text-[clamp(2.4rem,10.5vw,10rem)] leading-[0.95]">{w}</span>
            {NOTES[i] && <span className="hand rotate-[-4deg] text-2xl text-paper md:text-4xl">{NOTES[i]}</span>}
          </li>
        ))}
      </ul>
    </section>
  );
}
