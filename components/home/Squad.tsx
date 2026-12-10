"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Blob } from "./Blob";
import { Cuboid } from "./Pass3D";
import { BugSquash } from "./BugSquash";
import { SplitLink } from "@/components/ui/Split";

const PHRASE = "Press start ✦ Play the fest ✦ Press start ✦ Play the fest ✦ ";

/**
 * "Press start": headline riding a curve that slides as you scroll, a CSS-3D arcade cabinet that
 * tilts with scroll, and a playable Bug Squash game on its screen (reference: gift section; the
 * object and the game are ours). Replaces the old squad pass (D-026).
 */
export function Arcade() {
  const root = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    gsap.registerPlugin(ScrollTrigger);
    const mm = gsap.matchMedia(el);
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      gsap.fromTo(
        "[data-curve]",
        // enters from the right and reads left to right while the line itself is on screen
        { attr: { startOffset: "62%" } },
        { attr: { startOffset: "-72%" }, ease: "none", scrollTrigger: { trigger: "[data-curve-svg]", start: "top bottom", end: "bottom top", scrub: 0.4 } },
      );
      gsap.fromTo(
        "[data-pass]",
        { rotateY: -26, rotateZ: 4, rotateX: 8 },
        { rotateY: 16, rotateZ: -2, rotateX: -4, ease: "none", scrollTrigger: { trigger: el, start: "top bottom", end: "bottom top", scrub: 0.5 } },
      );
    });
    mm.add("(prefers-reduced-motion: reduce)", () => {
      gsap.set("[data-pass]", { rotateY: -14, rotateZ: 2, rotateX: 4 });
    });
    return () => mm.revert();
  }, []);

  return (
    <section ref={root} className="relative overflow-hidden bg-paper pt-16 pb-24 md:pt-24">
      <Blob seed={71} points={8} wobble={0.5} className="absolute top-0 right-[-20%] h-[90%] w-[80%] text-sky/30" />
      <svg data-curve-svg viewBox="0 0 1440 420" className="relative -mb-10 w-[180%] max-w-none md:-mb-24 md:w-full" aria-label="Press start, play the fest">
        <path id="squad-curve" d="M -100 380 C 300 330, 650 40, 1540 90" fill="none" />
        <text style={{ font: "900 124px var(--font-archivo), sans-serif", fontStretch: "112%", letterSpacing: "-5px" }} fill="var(--ink)">
          <textPath data-curve href="#squad-curve" startOffset="2%">
            {PHRASE}
          </textPath>
        </text>
      </svg>
      <div className="relative mx-auto grid max-w-6xl items-center gap-10 px-4 md:grid-cols-2 md:px-6">
        <div className="flex max-w-md flex-col items-start gap-6 md:pt-24">
          <p className="text-lg leading-snug font-medium">
            Every arena needs a warm-up. Squash as many bugs as you can in 15 seconds, then take those reflexes to the
            Gaming Arena and Bug Hunt at TECHITHON&apos;27.
          </p>
          <SplitLink href="/events">See the arenas</SplitLink>
        </div>
        <div className="scene flex justify-center md:justify-end">
          <div className="-my-[76px] scale-[0.72] md:my-0 md:scale-100">
            <div data-pass className="p3d">
              <Cuboid
                w={300}
                h={540}
                d={84}
                frontClass="bg-pink border-[3px] border-ink"
                sideClass="bg-grape"
                edgeClass="bg-grape"
                front={<CabinetFront />}
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/** Cabinet face: lit marquee, screen in a bezel (the game), control panel, ₹10 coin door, kick plate */
function CabinetFront() {
  return (
    <div className="flex size-full flex-col">
      <div className="flex h-[13%] flex-col items-center justify-center border-b-[3px] border-ink bg-sun" aria-hidden="true">
        <span className="font-display text-[1.65rem] leading-none text-ink">Techithon&apos;27</span>
        <span className="mt-0.5 font-mono text-[0.6rem] font-bold tracking-[0.3em] text-grape">★ ARCADE ★</span>
      </div>
      <div className="h-[48%] border-b-[3px] border-ink bg-grape px-[6%] py-[5%]">
        <div className="size-full overflow-hidden rounded-[1rem] border-[3px] border-ink">
          <BugSquash />
        </div>
      </div>
      <div className="flex h-[12%] items-center justify-between border-b-[3px] border-ink bg-lilac px-[11%]" aria-hidden="true">
        <span className="relative flex h-full w-12 items-end justify-center pb-[18%]">
          <span className="absolute bottom-[18%] h-3 w-10 rounded-full border-[3px] border-ink bg-grape" />
          <span className="absolute bottom-[30%] h-7 w-1.5 -rotate-12 rounded-full bg-ink" />
          <span className="absolute bottom-[58%] left-[16%] size-6 rounded-full border-[3px] border-ink bg-pink" />
        </span>
        <span className="flex gap-2.5">
          <span className="size-7 rounded-full border-[3px] border-ink bg-sky" />
          <span className="size-7 -translate-y-2 rounded-full border-[3px] border-ink bg-sun" />
          <span className="size-7 rounded-full border-[3px] border-ink bg-mint" />
        </span>
      </div>
      <div className="flex flex-1 items-center justify-center bg-pink" aria-hidden="true">
        <div className="flex h-[78%] w-[46%] flex-col items-center justify-center gap-2 rounded-[0.8rem] border-[3px] border-ink bg-grape">
          {[0, 1].map((k) => (
            <span key={k} className="flex items-center gap-1.5">
              <span className="h-5 w-1.5 rounded-full bg-ink ring-2 ring-sun" />
              <span className="font-mono text-[0.6rem] font-bold text-sun">₹10</span>
            </span>
          ))}
          <span className="font-mono text-[0.55rem] font-bold tracking-widest text-paper">PLAY</span>
        </div>
      </div>
      <div className="h-[5%] border-t-[3px] border-ink bg-ink" aria-hidden="true" />
    </div>
  );
}
