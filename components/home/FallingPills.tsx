"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Blob } from "./Blob";
import { Emblem } from "./Badge";

/**
 * Giant feature pills that drop in under the emblem. They wrap in rows (no fixed positions), so
 * they never cover the emblem or each other at any width; a small tilt keeps the "pile" feel.
 */
const PILLS = [
  { label: "Live Jukebox", cls: "bg-pink text-paper", r: -4 },
  { label: "Photo Archive", cls: "bg-marigold text-ink", r: 3 },
  { label: "QR check-in", cls: "bg-lilac text-paper", r: 2 },
  { label: "Your own Wrapped", cls: "bg-sky text-grape", r: -3 },
  { label: "Team events", cls: "bg-mint text-ink", r: -2 },
  { label: "Made in Atharva University", cls: "bg-ink text-sun", r: 3 },
] as const;

export function FallingPills() {
  const root = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    gsap.registerPlugin(ScrollTrigger);
    const mm = gsap.matchMedia(el);
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      gsap.from("[data-pill]", {
        y: (i: number) => -(900 + i * 60),
        rotate: () => gsap.utils.random(-70, 70),
        duration: 1.5,
        ease: "bounce.out",
        stagger: 0.12,
        scrollTrigger: { trigger: el, start: "top 45%", once: true },
      });
      gsap.from("[data-emblem]", {
        rotate: -40,
        scale: 0.7,
        ease: "none",
        scrollTrigger: { trigger: el, start: "top bottom", end: "center center", scrub: 0.5 },
      });
    });
    return () => mm.revert();
  }, []);

  return (
    <section ref={root} className="relative z-10 -mt-20 overflow-hidden rounded-b-[2.5rem] bg-butter pt-36 md:-mt-28 md:rounded-b-[5rem] md:pt-44">
      <div aria-hidden="true" className="absolute inset-0">
        <Blob seed={33} points={8} wobble={0.55} className="absolute top-[18%] left-[-15%] h-[80%] w-[70%] text-sun" />
        <Blob seed={47} points={8} wobble={0.5} className="absolute top-[40%] right-[-10%] h-[70%] w-[60%] text-sun" />
        <Blob seed={58} points={7} wobble={0.5} className="absolute bottom-[-20%] left-[25%] h-[50%] w-[45%] text-marigold" />
      </div>
      <div className="relative mx-auto max-w-6xl px-3 pb-24 md:pb-32">
        <div data-emblem className="mx-auto w-[min(72vw,26rem)]">
          <Emblem text="Why TECHITHON?" className="w-full" />
        </div>
        <ul className="mt-8 flex flex-wrap items-center justify-center gap-x-[clamp(0.5rem,1.6vw,1.5rem)] gap-y-[clamp(1.1rem,3.4vw,3rem)] md:mt-12">
          {PILLS.map((p) => (
            <li key={p.label} data-pill className="max-w-full" style={{ rotate: `${p.r}deg` }}>
              <span
                className={`font-display inline-flex max-w-full items-center justify-center rounded-[0.9em] px-[0.45em] py-[0.12em] text-center text-[clamp(1.25rem,4.4vw,3.9rem)] leading-[1.05] text-balance ${p.cls}`}
              >
                {p.label}
              </span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
