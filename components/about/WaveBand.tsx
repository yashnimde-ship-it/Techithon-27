"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { v } from "./u";

const PHRASE = "WHEN THE CODE BREAKS, SOMETHING HAS TO HOLD ✦";

/**
 * Sun ribbon laid over the seam between the hero and the arenas. The sentence is sized to fit the
 * on-screen part of the wave, then slides in from the right and settles fully readable by the time
 * the ribbon reaches the middle of the screen (no words lost off either edge).
 */
export function WaveBand() {
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const svg = el.querySelector("svg") as SVGSVGElement;
    const path = el.querySelector("#wave-text") as SVGPathElement;
    const text = el.querySelector("text") as SVGTextElement;
    const tp = el.querySelector("[data-wave-text]") as SVGTextPathElement;
    gsap.registerPlugin(ScrollTrigger);

    // path length range that is actually on screen (svg starts left of the viewport)
    const visible = () => {
      const r = svg.getBoundingClientRect();
      const k = 1516 / r.width; // svg units per css px
      const x0 = -r.left * k + 12; // left screen edge, plus a little air
      const x1 = (document.documentElement.clientWidth - r.left) * k - 12;
      const L = path.getTotalLength();
      let a = 0;
      let b = L;
      for (let s = 0; s <= L; s += 4) {
        const x = path.getPointAtLength(s).x;
        if (x < x0) a = s;
        if (x <= x1) b = s;
      }
      return { a, b, L };
    };

    let fromPct = 0;
    let toPct = 0;
    const fit = () => {
      text.style.fontSize = "104px";
      const { a, b, L } = visible();
      const room = b - a;
      let tl = text.getComputedTextLength();
      if (tl > room * 0.96) {
        text.style.fontSize = `${Math.floor((104 * room * 0.96) / tl)}px`;
        tl = text.getComputedTextLength();
      }
      const settle = a + (room - tl) / 2; // centred in the visible stretch
      toPct = (settle / L) * 100;
      fromPct = (Math.min(b - tl * 0.35, settle + room * 0.45) / L) * 100;
      tp.setAttribute("startOffset", `${toPct}%`);
    };
    fit();

    const mm = gsap.matchMedia(el);
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      gsap.fromTo(
        tp,
        { attr: { startOffset: () => `${fromPct}%` } },
        {
          attr: { startOffset: () => `${toPct}%` },
          ease: "none",
          immediateRender: false,
          scrollTrigger: { trigger: el, start: "top 95%", end: "top 45%", scrub: 0.4, invalidateOnRefresh: true, onRefreshInit: fit },
        },
      );
    });
    return () => mm.revert();
  }, []);

  return (
    <div ref={root} className="pointer-events-none relative z-30 h-0" aria-label="When the code breaks, something has to hold">
      {/* sits higher than before so the ribbon clears the "THE" title of the arenas below */}
      <svg viewBox="0 0 1516 547" className="absolute" style={{ left: v(-81), top: v(-360), width: v(1516), height: v(547) }} aria-hidden="true">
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
