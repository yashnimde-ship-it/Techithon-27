"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { CharReveal } from "./CharReveal";
import { EventDisc } from "./EventDisc";

const STEPS = [
  { verb: "Build", card: "/seed/003.svg", disc: { name: "Hack 24", tag: "Hackathon", ring: "var(--sun)", face: "var(--butter)" }, note: "every big idea starts as a bad sketch" },
  { verb: "Break", card: "/seed/002.svg", disc: { name: "Robo Race", tag: "Robotics", ring: "var(--lilac)", face: "var(--paper)" }, note: "the quick fix that outlasts the demo" },
  { verb: "Play", card: "/seed/005.svg", disc: { name: "Gaming Arena", tag: "Games", ring: "var(--pink)", face: "var(--blush)" }, note: "between rounds, obviously" },
  { verb: "Show up.", card: "/seed/004.svg", disc: { name: "Tech Quiz", tag: "Quiz", ring: "var(--mint)", face: "var(--paper)" }, note: "see you on campus" },
];

function Num({ n }: { n: number }) {
  return (
    <svg viewBox="0 0 60 60" className="w-12 shrink-0 self-start md:w-16" aria-hidden="true">
      <path d="M30 6 C46 5 55 18 53 32 C51 47 38 55 26 53 C12 51 5 38 8 25 C10 14 20 7 33 7" stroke="var(--grape)" strokeWidth="2.5" fill="none" />
      <text x="30" y="40" textAnchor="middle" fill="var(--grape)" style={{ font: "400 30px var(--font-caveat), cursive" }}>
        {n}
      </text>
    </svg>
  );
}

function Arrow() {
  return (
    <svg viewBox="0 0 300 160" className="w-[22vw] max-w-72 shrink-0" aria-hidden="true">
      <path d="M10 30 C120 20 230 60 270 140" stroke="var(--grape)" strokeWidth="2.5" fill="none" strokeLinecap="round" />
      <path d="M240 124 L272 142 L276 104" stroke="var(--grape)" strokeWidth="2.5" fill="none" strokeLinecap="round" />
    </svg>
  );
}

/** "Why we exist": letters assemble, then a pinned giant sentence scrolls sideways with cards and discs tucked between words. */
export function WhyWeExist() {
  const root = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = root.current;
    const tr = track.current;
    if (!el || !tr) return;
    gsap.registerPlugin(ScrollTrigger);
    const mm = gsap.matchMedia(el);
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const distance = () => tr.scrollWidth - window.innerWidth;
      const tween = gsap.to(tr, {
        x: () => -distance(),
        ease: "none",
        scrollTrigger: {
          trigger: el.querySelector("[data-pin]"),
          start: "top top",
          end: () => `+=${distance()}`,
          scrub: 0.6,
          pin: true,
          pinSpacing: true,
          invalidateOnRefresh: true,
        },
      });
      // Discs roll in as their word arrives
      gsap.utils.toArray<HTMLElement>("[data-roll]", el).forEach((d) => {
        gsap.from(d, {
          rotate: -240,
          y: -160,
          ease: "none",
          scrollTrigger: { trigger: d, containerAnimation: tween, start: "left 100%", end: "left 55%", scrub: 0.5 },
        });
      });
    });
    return () => mm.revert();
  }, []);

  return (
    <div ref={root} className="paper-tex bg-sun">
      <div className="flex flex-col items-center gap-5 px-4 pt-24 text-center">
        <span className="font-condensed rounded-md bg-grape px-3 py-1.5 text-lg text-sun">⋮ Why we exist</span>
        <CharReveal
          as="h2"
          text="We're here for the curious ones."
          className="font-condensed max-w-[14ch] text-[clamp(3rem,8vw,7.5rem)] text-grape"
        />
      </div>

      <div data-pin className="flex h-svh items-center overflow-hidden">
        <div ref={track} className="flex w-max items-center gap-[6vw] pr-[10vw] pl-[8vw] text-grape">
          {STEPS.map((s, i) => (
            <div key={s.verb} className="flex items-center gap-[5vw]">
              <div className="relative flex items-center gap-[2vw]">
                <Num n={i + 1} />
                <span className="font-condensed text-[clamp(8rem,46vh,30rem)] leading-[0.8] whitespace-nowrap">To</span>
                <div className="relative w-[clamp(12rem,32vh,22rem)] shrink-0 rotate-[-3deg]">
                  <div aria-hidden="true" className="tape absolute -top-5 left-1/2 z-10 h-10 w-32 -translate-x-1/2 rotate-2" />
                  { }
                  <img src={s.card} alt="" className="aspect-square w-full rounded-[2rem] border-[6px] border-grape object-cover" />
                </div>
                <span className="font-condensed text-[clamp(8rem,46vh,30rem)] leading-[0.8] whitespace-nowrap">{s.verb}</span>
                <div data-roll className="absolute -bottom-[14%] left-[42%] w-[clamp(9rem,24vh,16rem)]">
                  <EventDisc id={`why-${i}`} {...s.disc} className="w-full" />
                </div>
                <div className="absolute -top-[30%] left-[30%] flex items-start gap-2" aria-hidden="true">
                  <svg viewBox="0 0 120 70" className="w-24"><path d="M2 68 V4 M-6 14 H118" stroke="var(--grape)" strokeWidth="1.6" fill="none" /></svg>
                  <p className="hand max-w-[10rem] text-xl leading-tight">{s.note}</p>
                </div>
              </div>
              {i < STEPS.length - 1 && <Arrow />}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
