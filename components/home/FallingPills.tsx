"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Blob } from "./Blob";
import { PERKS } from "@/lib/home/content";

const TILT = [-8, 5, -3, 9, -6, 3, -10, 6, -2, 8, -5];

/** Feature pills drop from the sky and bounce into a pile when the section scrolls in. */
export function FallingPills() {
  const root = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    gsap.registerPlugin(ScrollTrigger);
    const mm = gsap.matchMedia(el);
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      gsap.from("[data-pill]", {
        y: (i: number) => -520 - i * 25,
        rotate: () => gsap.utils.random(-120, 120),
        opacity: 0,
        duration: 1.3,
        ease: "bounce.out",
        stagger: { each: 0.07, from: "random" },
        scrollTrigger: { trigger: el, start: "top 65%", once: true },
      });
    });
    return () => mm.revert();
  }, []);

  return (
    <section ref={root} className="relative mx-2 overflow-hidden rounded-[var(--radius-card)] bg-butter px-5 pt-16 pb-10 md:mx-4 md:px-10 md:pt-24">
      <Blob seed={21} className="absolute -bottom-[45%] left-1/2 h-[95%] w-[120%] -translate-x-1/2 text-sun md:w-[85%]" />
      <div className="relative">
        <h2 className="font-display max-w-[14ch] text-[length:var(--text-h1)]">Why this fest hits different</h2>
        <p className="hand mt-2 rotate-[-2deg] text-2xl md:text-3xl">everything here actually works on this site</p>
      </div>
      <ul className="relative mx-auto mt-16 flex max-w-4xl flex-wrap items-end justify-center gap-x-2 gap-y-3 md:mt-24">
        {PERKS.map((p, i) => (
          <li key={p.label} data-pill style={{ rotate: `${TILT[i % TILT.length]}deg` }}>
            <span className={`font-display inline-flex h-14 items-center rounded-full px-6 text-xl md:h-20 md:px-9 md:text-3xl ${p.colour}`}>
              {p.label}
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}
