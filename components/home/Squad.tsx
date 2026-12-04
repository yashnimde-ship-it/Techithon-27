"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Blob } from "./Blob";
import { Cuboid, PassArt } from "./Pass3D";
import { SplitLink } from "@/components/ui/Split";

const PHRASE = "Bring your whole squad ✦ Bring your whole squad ✦ Bring your whole squad ✦ ";

/** Headline riding a curve that slides as you scroll, a tilted 3D pass, and a team-events pitch (reference: gift section). */
export function Squad() {
  const root = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    gsap.registerPlugin(ScrollTrigger);
    const mm = gsap.matchMedia(el);
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      gsap.fromTo(
        "[data-curve]",
        { attr: { startOffset: "0%" } },
        { attr: { startOffset: "-45%" }, ease: "none", scrollTrigger: { trigger: el, start: "top bottom", end: "bottom top", scrub: 0.4 } },
      );
      gsap.fromTo(
        "[data-pass]",
        { rotateY: -35, rotateZ: 18, rotateX: 15 },
        { rotateY: 20, rotateZ: -8, rotateX: -10, ease: "none", scrollTrigger: { trigger: el, start: "top bottom", end: "bottom top", scrub: 0.5 } },
      );
    });
    mm.add("(prefers-reduced-motion: reduce)", () => {
      gsap.set("[data-pass]", { rotateY: -20, rotateZ: 10, rotateX: 10 });
    });
    return () => mm.revert();
  }, []);

  return (
    <section ref={root} className="relative overflow-hidden bg-paper pt-16 pb-24 md:pt-24">
      <Blob seed={71} points={8} wobble={0.5} className="absolute top-0 right-[-20%] h-[90%] w-[80%] text-sky/30" />
      <svg viewBox="0 0 1440 420" className="relative -mb-10 w-[180%] max-w-none md:-mb-24 md:w-full" aria-label="Bring your whole squad">
        <path id="squad-curve" d="M -100 380 C 300 330, 650 40, 1540 90" fill="none" />
        <text style={{ font: "900 150px var(--font-archivo), sans-serif", fontStretch: "112%", letterSpacing: "-6px" }} fill="var(--ink)">
          <textPath data-curve href="#squad-curve" startOffset="0%">
            {PHRASE}
          </textPath>
        </text>
      </svg>
      <div className="relative mx-auto grid max-w-6xl items-center gap-10 px-4 md:grid-cols-2 md:px-6">
        <div className="flex max-w-md flex-col items-start gap-6 md:pt-24">
          <p className="text-lg leading-snug font-medium">
            The big builds run in teams. Get your friends on board early, pick your arenas together, and walk in with
            your passes ready. If you&apos;re lucky, they&apos;ll even share their snacks.
          </p>
          <SplitLink href="#register">Get your squad in</SplitLink>
        </div>
        <div className="scene flex justify-center md:justify-end" aria-hidden="true">
          <div className="scale-[0.7] md:scale-100">
            <div data-pass className="p3d">
              <Cuboid
                w={300}
                h={420}
                d={54}
                frontClass="bg-pink"
                sideClass="bg-grape"
                edgeClass="bg-paper-dark"
                front={
                  <div className="text-[15px]">
                    <PassArt title={"Squad\npass"} sub="Team entry" accent="bg-sun" />
                  </div>
                }
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
