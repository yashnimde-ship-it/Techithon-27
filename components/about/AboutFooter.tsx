"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Badge } from "@/components/home/Badge";
import { CharReveal } from "./CharReveal";
import { EventDisc } from "./EventDisc";
import { FEST, LINEUP } from "@/lib/home/content";

const RINGS = ["var(--sky)", "var(--lilac)", "var(--sun)", "var(--mint)", "var(--pink)", "var(--tangerine)"];
// Where each disc lands in the pile: left %, bottom %, rotation
const PILE = [
  [4, 2, -20],
  [20, 6, 14],
  [34, 0, -6],
  [52, 10, 22],
  [66, 1, -14],
  [82, 4, 8],
];

/** Purple footer: nav words assemble, badge, giant line behind, and event discs drop into a pile. */
export function AboutFooter() {
  const root = useRef<HTMLElement>(null);
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    gsap.registerPlugin(ScrollTrigger);
    const mm = gsap.matchMedia(el);
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      gsap.from("[data-drop]", {
        y: () => -window.innerHeight,
        rotate: () => gsap.utils.random(-200, 200),
        duration: 1.4,
        ease: "bounce.out",
        stagger: { each: 0.12, from: "random" },
        scrollTrigger: { trigger: el, start: "top 40%", once: true },
      });
    });
    return () => mm.revert();
  }, []);

  return (
    <footer ref={root} className="paper-tex relative overflow-hidden bg-grape text-sun">
      <div aria-hidden="true" className="absolute -top-[18vw] left-1/2 h-[30vw] w-[160vw] -translate-x-1/2 rounded-[50%] bg-sun" />
      <nav aria-label="Footer" className="relative flex flex-wrap justify-between gap-6 px-6 pt-[16vw] md:px-10 md:pt-[12vw]">
        {[
          { href: "/#events", t: "Events" },
          { href: "/archive", t: "Archive" },
          { href: "/jukebox", t: "Jukebox" },
          { href: "/#register", t: "Register" },
        ].map((l) => (
          <Link key={l.href} href={l.href} className="transition-opacity hover:opacity-70">
            <CharReveal text={l.t} as="span" scrub={false} start="top 95%" className="font-condensed text-4xl md:text-6xl" />
          </Link>
        ))}
      </nav>
      <div className="relative flex justify-center pt-10">
        <Badge tone="paper" className="size-28 md:size-36" />
      </div>
      <div className="relative h-[70vw] max-h-[34rem] md:h-[30rem]">
        <p aria-hidden="true" className="font-condensed absolute inset-x-0 top-4 text-center text-[24vw] leading-[0.8] opacity-90">
          Build with you
        </p>
        {LINEUP.map((e, i) => (
          <div
            key={e.slug}
            data-drop
            className="absolute w-[24vw] max-w-56 md:w-[17vw]"
            style={{ left: `${PILE[i][0]}%`, bottom: `${PILE[i][1]}%`, rotate: `${PILE[i][2]}deg` }}
          >
            <EventDisc id={`f-${e.slug}`} name={e.name} tag={e.tags[0]} ring={RINGS[i]} face="var(--paper)" className="w-full" />
          </div>
        ))}
      </div>
      <p className="relative pb-4 text-center text-sm font-bold">
        © 2026 {FEST.name} · {FEST.host}, {FEST.city} · Built by students
      </p>
    </footer>
  );
}
