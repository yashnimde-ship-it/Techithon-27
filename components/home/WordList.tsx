"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { WORDS } from "@/lib/home/content";
import { Badge } from "./Badge";
import { HandNote } from "./HandNote";

/** Full-bleed hot-pink block: centred giant words, rounded bottom that overlaps the next section. */
export function WordList() {
  const root = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    gsap.registerPlugin(ScrollTrigger);
    const mm = gsap.matchMedia(el);
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      gsap.utils.toArray<HTMLElement>("[data-word]", el).forEach((w) => {
        gsap.from(w, {
          yPercent: 40,
          opacity: 0,
          ease: "power2.out",
          scrollTrigger: { trigger: w, start: "top 95%", end: "top 70%", scrub: 0.5 },
        });
      });
    });
    return () => mm.revert();
  }, []);

  return (
    <section
      ref={root}
      className="relative z-20 mt-2 rounded-b-[2.5rem] bg-pink px-3 pt-20 pb-16 md:mt-4 md:rounded-b-[5rem] md:pt-28 md:pb-24"
    >
      <HandNote
        text="something for|every kind of|builder"
        className="absolute top-8 left-4 -rotate-6 text-2xl md:top-20 md:left-[9%] md:text-3xl"
      />
      <p className="text-center text-lg font-bold">Choose from</p>
      <ul className="mt-2 flex flex-col items-center text-center">
        {WORDS.map((w) => (
          <li key={w} data-word className="font-display text-[clamp(2.6rem,9.5vw,8.5rem)] leading-[0.92]">
            {w}
          </li>
        ))}
        <li data-word className="font-display text-[clamp(2.6rem,9.5vw,8.5rem)] leading-[0.92]">
          and more!
        </li>
      </ul>
      <div className="mt-10 flex justify-center">
        <Badge tone="paper" className="size-16" />
      </div>
    </section>
  );
}
