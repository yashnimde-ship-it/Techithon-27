"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

const PHRASE = "When the code breaks, something has to hold ✦ When the code breaks, something has to hold ✦ ";

/** A wavy sun ribbon between purple (above) and tangerine (below); its text slides along the wave on scroll. */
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
        { attr: { startOffset: "-50%" }, ease: "none", scrollTrigger: { trigger: el, start: "top bottom", end: "bottom top", scrub: 0.4 } },
      );
    });
    return () => mm.revert();
  }, []);

  return (
    <div ref={root} aria-label="When the code breaks, something has to hold" className="relative -mt-px bg-tangerine">
      <svg viewBox="0 0 1440 360" preserveAspectRatio="xMidYMid slice" className="block h-[25vw] min-h-[12rem] w-full" aria-hidden="true">
        <path d="M0 0 H1440 V150 C1160 40 900 70 700 180 C470 300 210 250 0 170Z" fill="var(--grape)" />
        <path id="wave-band" d="M-40 230 C220 320 470 330 720 220 C950 110 1180 70 1480 180" stroke="var(--sun)" strokeWidth="118" fill="none" />
        <path id="wave-text" d="M-40 252 C220 342 470 352 720 242 C950 132 1180 92 1480 202" fill="none" />
        <text style={{ font: "900 74px var(--font-archivo), sans-serif", fontStretch: "64%", letterSpacing: "1px", textTransform: "uppercase" }} fill="var(--grape)">
          <textPath data-wave-text href="#wave-text" startOffset="0%">
            {PHRASE.toUpperCase()}
          </textPath>
        </text>
      </svg>
    </div>
  );
}
