"use client";

import { useEffect, useRef, type CSSProperties } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Blob } from "./Blob";
import { Emblem } from "./Badge";

/** Giant feature pills that drop and pile on the emblem. Positions in % of the stage (desktop · mobile). */
const PILLS = [
  { label: "Live Jukebox", cls: "bg-pink text-paper", d: [6, 50, -6], m: [2, 44, -8] },
  { label: "Photo Archive", cls: "bg-marigold text-ink", d: [47, 57, 4], m: [22, 54, 5] },
  { label: "QR check-in", cls: "bg-lilac text-paper", d: [12, 67, 3], m: [4, 63, 4] },
  { label: "Your own Wrapped", cls: "bg-sky text-grape", d: [38, 74, -5], m: [4, 72, -5] },
  { label: "Team events", cls: "bg-mint text-ink", d: [8, 83, -3], m: [2, 81, -10] },
  { label: "Made by students", cls: "bg-ink text-sun", d: [42, 88, 6], m: [10, 89, 7] },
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
      <div className="relative mx-auto h-[44rem] max-w-6xl md:h-[54rem]">
        <div data-emblem className="absolute top-0 left-1/2 w-[min(80vw,30rem)] -translate-x-1/2">
          <Emblem text="Why TECHITHON?" className="w-full" />
        </div>
        <ul>
          {PILLS.map((p) => (
            <li
              key={p.label}
              data-pill
              className="absolute top-[var(--ym)] left-[var(--xm)] [rotate:var(--rm)] md:top-[var(--yd)] md:left-[var(--xd)] md:[rotate:var(--rd)]"
              style={
                {
                  "--xd": `${p.d[0]}%`,
                  "--yd": `${p.d[1]}%`,
                  "--rd": `${p.d[2]}deg`,
                  "--xm": `${p.m[0]}%`,
                  "--ym": `${p.m[1]}%`,
                  "--rm": `${p.m[2]}deg`,
                } as CSSProperties
              }
            >
              <span
                className={`font-display inline-flex items-center rounded-full px-[0.45em] py-[0.12em] whitespace-nowrap text-[clamp(1.7rem,5.4vw,4.75rem)] ${p.cls}`}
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
