"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { STEPS } from "@/lib/home/content";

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

const STACK_TILT = [-9, 5, -4, 8];

/** Pinned on desktop: the four step cards start as a messy stack and fan out into a row. */
export function HowItWorks() {
  const root = useRef<HTMLElement>(null);
  const row = useRef<HTMLOListElement>(null);

  useEffect(() => {
    const el = root.current;
    const list = row.current;
    if (!el || !list) return;
    gsap.registerPlugin(ScrollTrigger);
    const mm = gsap.matchMedia(el);
    mm.add("(min-width: 1024px) and (prefers-reduced-motion: no-preference)", () => {
      const cards = gsap.utils.toArray<HTMLElement>("[data-step]", el);
      gsap.from(cards, {
        x: (_i: number, c: HTMLElement) => list.offsetWidth / 2 - (c.offsetLeft + c.offsetWidth / 2),
        y: (i: number) => i * -10,
        rotate: (i: number) => STACK_TILT[i],
        ease: "power2.inOut",
        stagger: 0.05,
        scrollTrigger: { trigger: el, start: "top top", end: "+=110%", scrub: 0.6, pin: true, invalidateOnRefresh: true },
      });
    });
    mm.add("(max-width: 1023px) and (prefers-reduced-motion: no-preference)", () => {
      gsap.utils.toArray<HTMLElement>("[data-step]", el).forEach((c, i) => {
        gsap.from(c, {
          y: 60,
          rotate: STACK_TILT[i],
          opacity: 0,
          duration: 0.8,
          ease: "back.out(1.6)",
          scrollTrigger: { trigger: c, start: "top 88%", once: true },
        });
      });
    });
    return () => mm.revert();
  }, []);

  return (
    <section
      ref={root}
      className="relative mx-2 flex flex-col justify-center overflow-hidden rounded-[var(--radius-card)] bg-blush px-5 py-16 md:mx-4 md:px-10 lg:h-svh lg:py-10"
    >
      <div className="mb-10 flex flex-col gap-2 lg:mb-14 lg:items-center lg:text-center">
        <h2 className="font-display text-[length:var(--text-h1)]">How it works</h2>
        <p className="hand rotate-[-2deg] text-2xl md:text-3xl">four steps, zero queues (we hope)</p>
      </div>
      <ol ref={row} className="relative grid gap-4 sm:grid-cols-2 lg:grid-cols-4 lg:gap-5">
        {STEPS.map((s, i) => (
          <li
            key={s.title}
            data-step
            className={`flex flex-col gap-4 rounded-[var(--radius-card)] p-5 lg:min-h-[23rem] ${s.colour}`}
            style={{ zIndex: STEPS.length - i }}
          >
            <span className="mono-label flex size-10 items-center justify-center rounded-full bg-ink text-paper">{i + 1}</span>
            <StepArt art={s.art} />
            <h3 className="font-display mt-auto text-3xl">{s.title}</h3>
            <p className="text-base leading-snug">{s.text}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}
