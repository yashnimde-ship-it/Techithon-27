"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { v } from "./u";

const PHRASE = "WHEN THE CODE BREAKS, SOMETHING HAS TO HOLD ✦ WHEN THE CODE BREAKS, SOMETHING HAS TO HOLD ✦ WHEN THE CODE BREAKS, ";

/** Sun ribbon laid over the seam between the hero and the arenas; its text slides along the wave as you scroll. */
export function WaveBand() {
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    gsap.registerPlugin(ScrollTrigger);
    const mm = gsap.matchMedia(el);
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      gsap.fromTo(
        "[data-wave-text]",
        { attr: { startOffset: "0%" } },
        { attr: { startOffset: "-38%" }, ease: "none", scrollTrigger: { trigger: el, start: "top bottom", end: "bottom top", scrub: 0.4 } },
      );
    });
    return () => mm.revert();
  }, []);

  return (
    <div ref={root} className="pointer-events-none relative z-30 h-0" aria-label="When the code breaks, something has to hold">
      <svg viewBox="0 0 1516 547" className="absolute" style={{ left: v(-81), top: v(-275), width: v(1516), height: v(547) }} aria-hidden="true">
        <path d="M-20 420 C240 470 520 470 780 330 C1010 205 1260 150 1540 190" stroke="var(--sun)" strokeWidth="150" fill="none" />
        <path id="wave-text" d="M-20 452 C240 502 520 502 780 362 C1010 237 1260 182 1540 222" fill="none" />
        <text style={{ font: "900 104px var(--font-archivo), sans-serif", fontStretch: "64%", letterSpacing: "1px" }} fill="var(--grape)">
          <textPath data-wave-text href="#wave-text" startOffset="0%">
            {PHRASE}
          </textPath>
        </text>
      </svg>
    </div>
  );
}
