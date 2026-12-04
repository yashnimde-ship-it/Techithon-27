"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Blob } from "./Blob";
import { Cuboid, PassArt } from "./Pass3D";
import { HandNote } from "./HandNote";
import { SplitLink } from "@/components/ui/Split";
import { FEST } from "@/lib/home/content";

/** Three chunky 3D passes: start pose, scroll-end pose (deg / % of viewport). */
const OBJECTS = [
  {
    key: "a",
    pos: "bottom-[14%] left-[-14%] md:top-[-10%] md:bottom-auto md:left-[-4%]",
    scale: "scale-[0.45] md:scale-[0.7]",
    from: { rotateX: 20, rotateY: -35, rotateZ: -32 },
    to: { rotateX: 40, rotateY: 20, rotateZ: -60, yPercent: -60 },
    art: { title: "Hack\n24", sub: "Team", accent: "bg-sun" },
    front: "bg-sky text-ink",
    side: "bg-grape",
  },
  {
    key: "b",
    pos: "bottom-[2%] right-[-28%] md:top-[14%] md:right-[2%] md:bottom-auto",
    scale: "scale-[0.62] md:scale-100",
    from: { rotateX: 12, rotateY: -28, rotateZ: 22 },
    to: { rotateX: -18, rotateY: 30, rotateZ: 40, yPercent: -45 },
    art: { title: "Admit\none", sub: "No. 0027", accent: "bg-pink" },
    front: "bg-grape",
    side: "bg-pink",
  },
  {
    key: "c",
    pos: "bottom-[-10%] left-[18%] md:bottom-[-8%] md:left-[18%]",
    scale: "scale-[0.5] md:scale-[0.85]",
    from: { rotateX: 30, rotateY: 30, rotateZ: -38 },
    to: { rotateX: 10, rotateY: -25, rotateZ: -12, yPercent: -90 },
    art: { title: "Robo\nrace", sub: "Arena", accent: "bg-sky" },
    front: "bg-cherry",
    side: "bg-ink",
  },
] as const;

export function Hero() {
  const root = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    gsap.registerPlugin(ScrollTrigger);
    const mm = gsap.matchMedia(el);
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      gsap.from("[data-line]", { yPercent: 110, duration: 1.1, ease: "expo.out", stagger: 0.09, delay: 1.1 });
      gsap.from("[data-rise]", { y: 24, opacity: 0, duration: 0.8, ease: "expo.out", delay: 1.45 });
      OBJECTS.forEach((o, i) => {
        const obj = el.querySelector(`[data-obj="${o.key}"]`);
        gsap.set(obj, o.from);
        gsap.from(el.querySelector(`[data-drop="${o.key}"]`), {
          y: -800,
          rotate: i % 2 ? 70 : -70,
          duration: 1.5,
          ease: "power3.out",
          delay: 0.9 + i * 0.12,
        });
        gsap.to(obj, {
          ...o.to,
          ease: "none",
          scrollTrigger: { trigger: el, start: "top top", end: "bottom top", scrub: 0.5 },
        });
      });
      gsap.to("[data-wave]", {
        yPercent: (i: number) => [-6, -12, -20, -9][i] ?? -10,
        ease: "none",
        scrollTrigger: { trigger: el, start: "top top", end: "bottom top", scrub: true },
      });
    });
    mm.add("(prefers-reduced-motion: reduce)", () => {
      OBJECTS.forEach((o) => gsap.set(el.querySelector(`[data-obj="${o.key}"]`), o.from));
    });
    return () => mm.revert();
  }, []);

  return (
    <section
      ref={root}
      className="relative z-20 min-h-[112svh] overflow-hidden rounded-b-[2.5rem] bg-sun md:min-h-[140vh] md:rounded-b-[5rem]"
    >
      {/* Layered wave blobs */}
      <div aria-hidden="true" className="absolute inset-0">
        <div data-wave className="absolute top-[8%] left-[-30%] h-[90%] w-[120%] md:left-[2%] md:w-[85%]">
          <Blob seed={5} points={9} wobble={0.5} className="size-full text-butter" />
        </div>
        <div data-wave className="absolute top-[42%] left-[10%] h-[70%] w-[95%] md:left-[30%] md:w-[60%]">
          <Blob seed={14} points={8} wobble={0.55} className="size-full text-marigold" />
        </div>
        <div data-wave className="absolute top-[64%] left-[-10%] h-[60%] w-[70%] md:left-[-6%] md:w-[45%]">
          <Blob seed={27} points={8} wobble={0.5} className="size-full text-butter" />
        </div>
        <div data-wave className="absolute top-[72%] right-[-20%] h-[55%] w-[70%] md:w-[42%]">
          <Blob seed={41} points={7} wobble={0.45} className="size-full text-tangerine" />
        </div>
      </div>

      {/* 3D passes */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-10">
        {OBJECTS.map((o) => (
          <div key={o.key} className={`scene absolute ${o.pos}`}>
            <div data-drop={o.key} className={`${o.scale} origin-center`}>
              <div data-obj={o.key} className="p3d">
                <Cuboid
                  w={300}
                  h={420}
                  d={54}
                  frontClass={o.front}
                  sideClass={o.side}
                  edgeClass="bg-paper-dark"
                  front={
                    <div className="text-[15px]">
                      <PassArt title={o.art.title} sub={o.art.sub} accent={o.art.accent} ink={o.front.includes("text-ink") ? "text-ink" : "text-paper"} />
                    </div>
                  }
                />
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="relative z-20 px-4 pt-24 md:px-6 md:pt-28">
        <h1 className="font-display max-w-[12ch] text-[length:var(--text-hero)] whitespace-pre-line">
          {["Build it.", "Break it.", "Play it."].map((l) => (
            <span key={l} className="block overflow-hidden pb-[0.05em]">
              <span data-line className="block">
                {l}
              </span>
            </span>
          ))}
        </h1>
        <div data-rise className="mt-6 flex max-w-sm flex-col items-start gap-5">
          <p className="text-base leading-snug font-medium md:text-lg">
            {FEST.name} is the tech fest of {FEST.host}. Code, robots, quizzes and games, plus a website that keeps
            your photos and songs.
          </p>
          <SplitLink href="#register" size="lg">
            Register now
          </SplitLink>
        </div>
      </div>

      <HandNote
        text={`${FEST.host}|${FEST.city} · ${FEST.dates}`}
        className="absolute top-[52%] left-[44%] z-30 hidden rotate-[6deg] text-3xl md:block"
      />
    </section>
  );
}
