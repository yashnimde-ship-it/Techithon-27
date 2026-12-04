"use client";

import { useEffect, useRef, type CSSProperties } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { STEPS } from "@/lib/home/content";
import { Blob } from "./Blob";
import { Badge } from "./Badge";
import { HandNote } from "./HandNote";
import { SplitLink } from "@/components/ui/Split";

function StepArt({ art }: { art: (typeof STEPS)[number]["art"] }) {
  if (art === "form")
    return (
      <div className="flex w-full flex-col gap-2 rounded-2xl bg-paper p-3">
        <span className="h-3 w-2/3 rounded-full bg-ink/15" />
        <span className="h-7 rounded-full bg-butter" />
        <span className="h-7 rounded-full bg-butter" />
        <span className="h-7 w-1/2 self-end rounded-full bg-tangerine" />
      </div>
    );
  if (art === "qr")
    return (
      <div className="grid size-28 grid-cols-5 gap-1 rounded-2xl bg-paper p-3">
        {Array.from({ length: 25 }, (_, i) => (
          <span key={i} className={`rounded-sm ${(i * 7) % 5 < 3 || i === 12 ? "bg-ink" : ""}`} />
        ))}
      </div>
    );
  if (art === "play")
    return (
      <div className="relative flex h-28 w-full items-center justify-center">
        <span className="absolute left-2 size-20 -rotate-6 rounded-2xl bg-pink" />
        <span className="absolute size-24 rounded-full bg-grape" />
        <span className="absolute right-3 size-16 rotate-12 rounded-2xl bg-sun" />
      </div>
    );
  return (
    <div className="flex h-28 w-full items-end gap-1.5 rounded-2xl bg-paper p-3">
      {[40, 75, 55, 95, 65].map((h, i) => (
        <span key={i} className={`flex-1 rounded-t-lg ${["bg-pink", "bg-grape", "bg-sky", "bg-tangerine", "bg-sun"][i]}`} style={{ height: `${h}%` }} />
      ))}
    </div>
  );
}

const FAN = [
  { rot: -4, y: 0 },
  { rot: 3, y: 36 },
  { rot: -2, y: 64 },
  { rot: 4, y: 24 },
];

/** Blush card: four step cards that slide in and fan out, overlapping, as the section scrolls in. */
export function HowItWorks() {
  const root = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    gsap.registerPlugin(ScrollTrigger);
    const mm = gsap.matchMedia(el);
    mm.add("(min-width: 1024px) and (prefers-reduced-motion: no-preference)", () => {
      gsap.from("[data-step]", {
        xPercent: (i: number) => -100 * i,
        y: 160,
        rotate: (i: number) => [-14, -8, 6, 12][i],
        ease: "power2.out",
        stagger: 0.06,
        scrollTrigger: { trigger: el, start: "top 75%", end: "top 15%", scrub: 0.6 },
      });
    });
    mm.add("(max-width: 1023px) and (prefers-reduced-motion: no-preference)", () => {
      gsap.utils.toArray<HTMLElement>("[data-step]", el).forEach((c, i) => {
        gsap.from(c, {
          y: 80,
          rotate: i % 2 ? 8 : -8,
          opacity: 0,
          duration: 0.8,
          ease: "back.out(1.6)",
          scrollTrigger: { trigger: c, start: "top 90%", once: true },
        });
      });
    });
    return () => mm.revert();
  }, []);

  return (
    <section
      ref={root}
      className="relative mx-2 overflow-hidden rounded-[var(--radius-card)] bg-blush px-4 pt-14 pb-16 md:mx-4 md:px-10 md:pt-20 md:pb-24"
    >
      <div aria-hidden="true" className="absolute top-[20%] left-[-10%] h-[90%] w-[120%] opacity-60 md:left-[5%] md:w-[90%]">
        <Blob seed={52} points={8} wobble={0.5} className="size-full text-paper" />
      </div>

      <div className="relative flex flex-col gap-6 md:flex-row md:items-start md:justify-between">
        <div className="flex flex-wrap items-start gap-x-8 gap-y-2">
          <h2 className="font-display text-[length:var(--text-h1)]">How it works</h2>
          <HandNote text="four steps,|zero queues|(we hope)" className="mt-2 -rotate-3 text-2xl md:text-3xl" />
        </div>
        <div className="flex items-center gap-3 md:flex-col md:items-end">
          <Badge className="size-14 md:size-16" />
          <SplitLink href="#register">Register</SplitLink>
        </div>
      </div>

      <ol className="relative mt-12 grid gap-4 sm:grid-cols-2 lg:mt-16 lg:flex lg:justify-center lg:gap-0">
        {STEPS.map((s, i) => (
          <li
            key={s.title}
            data-step
            className={`flex flex-col gap-3 rounded-[2rem] p-5 lg:-mx-3 lg:min-h-[25rem] lg:w-[19rem] lg:[rotate:var(--r)] lg:[translate:0_var(--y)] ${s.colour}`}
            style={{ zIndex: i + 1, "--r": `${FAN[i].rot}deg`, "--y": `${FAN[i].y}px` } as CSSProperties}
          >
            <p className="hand text-center text-3xl text-ink">Step #{i + 1}</p>
            <StepArt art={s.art} />
            <h3 className="font-display mt-auto text-3xl">{s.title}</h3>
            <p className="text-base leading-snug">{s.text}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}
