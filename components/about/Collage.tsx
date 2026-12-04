"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { CharReveal } from "./CharReveal";
import { Cuboid, PassArt } from "@/components/home/Pass3D";
import { Sparkle } from "@/components/home/Stickers";

function Clip({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 80 70" className={className} aria-hidden="true">
      <path d="M16 6 C16 -2 30 -2 30 6 L30 30" stroke="var(--paper-dark)" strokeWidth="5" fill="none" />
      <path d="M50 6 C50 -2 64 -2 64 6 L64 30" stroke="var(--paper-dark)" strokeWidth="5" fill="none" />
      <path d="M6 28 H74 L68 66 H12Z" fill="var(--ink)" />
      <path d="M14 34 H66" stroke="var(--paper)" strokeWidth="3" opacity="0.4" />
    </svg>
  );
}

function Note({ text, className = "", line = "M0 0 L0 90 M-10 12 L150 4" }: { text: string; className?: string; line?: string }) {
  return (
    <div aria-hidden="true" className={`pointer-events-none absolute hidden md:block ${className}`}>
      <svg viewBox="-20 -10 200 120" className="absolute -top-4 -left-6 w-44 overflow-visible">
        <path d={line} stroke="var(--sun)" strokeWidth="1.6" fill="none" strokeLinecap="round" />
      </svg>
      <p className="hand relative max-w-[9rem] text-lg leading-tight !text-sun">{text}</p>
    </div>
  );
}

function PatternCard({ className = "" }: { className?: string }) {
  const items = Array.from({ length: 12 }, (_, i) => i);
  return (
    <div className={`relative ${className}`}>
      <div className="tape absolute -top-5 left-1/2 z-10 h-10 w-36 -translate-x-1/2 rotate-[-8deg]" />
      <div className="grid aspect-[4/3] grid-cols-4 place-items-center gap-2 rounded-md bg-paper p-5">
        {items.map((i) =>
          i % 3 === 0 ? (
            <Sparkle key={i} className="w-10 rotate-12" />
          ) : (
            <span key={i} className={`block size-12 rounded-full ${i % 3 === 1 ? "bg-pink" : "bg-sky"} border-[6px] border-grape`} />
          ),
        )}
      </div>
    </div>
  );
}

/** Purple scrapbook: taped notes and cards, a kraft card that assembles itself, and a lanyard pass that travels down. */
export function Collage() {
  const root = useRef<HTMLElement>(null);
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    gsap.registerPlugin(ScrollTrigger);
    const mm = gsap.matchMedia(el);
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const st = { trigger: el, start: "top 80%", end: "bottom 30%", scrub: 0.6 };
      gsap.fromTo("[data-strap]", { height: "8vh" }, { height: () => `${el.offsetHeight * 0.62}px`, ease: "none", scrollTrigger: { ...st, invalidateOnRefresh: true } });
      gsap.fromTo("[data-pass]", { rotateY: -35, rotateX: 18, rotateZ: -8 }, { rotateY: 325, rotateX: -12, rotateZ: 6, ease: "none", scrollTrigger: st });
      gsap.utils.toArray<HTMLElement>("[data-float]", el).forEach((c, i) => {
        gsap.from(c, {
          y: 120,
          rotate: i % 2 ? 10 : -10,
          ease: "none",
          scrollTrigger: { trigger: c, start: "top bottom", end: "top 55%", scrub: 0.6 },
        });
      });
    });
    mm.add("(prefers-reduced-motion: reduce)", () => {
      gsap.set("[data-pass]", { rotateY: -25, rotateX: 12 });
    });
    return () => mm.revert();
  }, []);

  return (
    <section ref={root} className="paper-tex relative -mt-px overflow-x-clip bg-grape px-4 pt-16 pb-24 text-paper md:min-h-[190vh] md:px-0 md:pt-0">
      {/* Lanyard + pass */}
      <div aria-hidden="true" className="pointer-events-none absolute top-[-22vh] left-[47%] z-20 hidden -translate-x-1/2 flex-col items-center md:flex">
        <div data-strap className="w-12 overflow-hidden bg-pink md:w-16">
          <p className="font-condensed text-center text-2xl leading-none text-paper [writing-mode:vertical-rl]">
            {"TECHITHON'27 ✦ ".repeat(14)}
          </p>
        </div>
        <div className="h-6 w-5 rounded-b-md bg-paper-dark" />
        <div className="scene">
          <div className="scale-[0.55] md:scale-100">
            <div data-pass className="p3d -mt-12">
              <Cuboid
                w={260}
                h={360}
                d={22}
                frontClass="bg-sun text-grape"
                sideClass="bg-pink"
                edgeClass="bg-paper-dark"
                front={
                  <div className="text-[13px]">
                    <PassArt title={"Hello,\nmy name\nis ____"} sub="Participant" accent="bg-pink" ink="text-grape" />
                  </div>
                }
              />
            </div>
          </div>
        </div>
      </div>

      <div className="relative flex flex-col gap-16 md:block">
        {/* Checklist sticky note */}
        <div data-float className="relative w-64 -rotate-3 md:absolute md:top-[14%] md:left-[8%]">
          <div className="tape absolute -top-5 left-1/2 z-10 h-10 w-28 -translate-x-1/2 rotate-2" />
          <div className="bg-sun p-5 pb-8 text-ink">
            <p className="font-condensed text-4xl">Fest checklist</p>
            <ul className="hand mt-2 space-y-1 text-xl !text-ink">
              {["register (soon!)", "pick my arenas", "charge the laptop", "find the squad"].map((t) => (
                <li key={t} className="flex items-center gap-2 border-b border-dashed border-ink/30">
                  <span className="size-3 rounded-full border-2 border-ink" />
                  {t}
                </li>
              ))}
            </ul>
          </div>
          <Clip className="absolute -bottom-6 -left-6 w-16 -rotate-12" />
        </div>

        {/* Kraft card that assembles itself */}
        <div data-float className="relative md:absolute md:top-[20%] md:right-0 md:w-[46%]">
          <div className="tape absolute -top-5 left-6 z-10 h-11 w-32 -rotate-6" />
          <div className="rounded-l-md bg-butter px-6 py-10 md:px-14 md:py-20">
            <CharReveal
              text="Late-night builds, last-minute bugs, demo-day nerves, robots that won't drive straight. We've got your back."
              className="font-condensed text-[clamp(2.6rem,6vw,5.6rem)] text-grape"
            />
          </div>
        </div>

        {/* Pattern print, taped */}
        <div data-float className="w-72 rotate-[-10deg] md:absolute md:top-[58%] md:left-[4%] md:w-[30rem]">
          <PatternCard />
        </div>

        {/* Ticket stub */}
        <div data-float className="relative w-72 rotate-[8deg] self-end md:absolute md:top-[74%] md:right-[8%] md:w-96">
          <div className="tape absolute -top-4 right-10 z-10 h-9 w-24 rotate-12" />
          <div className="flex h-40 overflow-hidden rounded-2xl bg-pink text-paper">
            <div className="flex flex-1 flex-col justify-between p-5">
              <span className="mono-sm uppercase">Admit one · arena pass</span>
              <span className="font-condensed text-6xl">T&apos;27</span>
            </div>
            <div className="grid w-20 place-items-center border-l-4 border-dashed border-paper/50">
              <span className="font-condensed text-2xl [writing-mode:vertical-rl]">No. 0027</span>
            </div>
          </div>
        </div>

        <Note text="every build starts with a sticky note" className="top-[44%] left-[10%]" />
        <Note text="made for the night before the demo" className="top-[52%] left-[56%]" line="M0 0 L0 90 M-10 10 L160 0" />
      </div>
    </section>
  );
}
