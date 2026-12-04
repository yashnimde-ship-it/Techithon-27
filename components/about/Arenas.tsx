"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import gsap from "gsap";
import { LINEUP } from "@/lib/home/content";
import { EventDisc } from "./EventDisc";

/** Persona + disc colours per arena (line-up itself stays a PLACEHOLDER in lib/home/content.ts). */
const ARENAS = [
  {
    crew: "Speedsters",
    ring: "var(--sky)",
    face: "var(--paper)",
    pills: ["Algorithms", "Speed", "Solo"],
  },
  {
    crew: "Tinkerers",
    ring: "var(--lilac)",
    face: "var(--paper)",
    pills: ["Robotics", "Hardware", "Team"],
  },
  {
    crew: "Builders",
    ring: "var(--sun)",
    face: "var(--butter)",
    pills: ["Hackathon", "Overnight", "Team"],
  },
  {
    crew: "Know-it-alls",
    ring: "var(--mint)",
    face: "var(--paper)",
    pills: ["Quiz", "Buzzers", "Duo"],
  },
  {
    crew: "Players",
    ring: "var(--pink)",
    face: "var(--blush)",
    pills: ["Games", "Brackets", "Solo"],
  },
  {
    crew: "Creatives",
    ring: "var(--grape)",
    face: "var(--lilac)",
    pills: ["Design", "UI", "Solo"],
  },
].map((a, i) => ({ ...a, ...LINEUP[i] }));

/** "Meet the arenas": arched crew name, big centre disc, side discs to switch (reference: product switcher). */
export function Arenas() {
  const [i, setI] = useState(2);
  const a = ARENAS[i];
  const disc = useRef<HTMLDivElement>(null);
  const word = useRef<SVGTextElement>(null);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    gsap.fromTo(
      disc.current,
      { rotate: -200, scale: 0.6 },
      { rotate: 0, scale: 1, duration: 0.9, ease: "back.out(1.4)" },
    );
    gsap.fromTo(
      word.current,
      { opacity: 0, y: 40 },
      { opacity: 1, y: 0, duration: 0.6, ease: "power3.out" },
    );
  }, [i]);

  return (
    <section
      id="arenas"
      className="paper-tex relative -mt-px overflow-hidden bg-tangerine px-4 pt-10 pb-24 md:px-6"
    >
      <div className="flex justify-center">
        <span className="font-condensed rounded-md bg-sun px-3 py-1.5 text-lg text-tangerine">
          ⋮ Meet the arenas
        </span>
      </div>

      <div className="mx-auto mt-4 grid max-w-[90rem] items-center gap-6 md:grid-cols-[13rem_1fr_6rem]">
        {/* Left: pills + blurb */}
        <div className="order-2 flex flex-col gap-2 md:order-1">
          {a.pills.map((p) => (
            <span
              key={p}
              className="font-condensed w-max rounded-md bg-sun px-3 py-1 text-xl text-tangerine"
            >
              ⋮ {p}
            </span>
          ))}
          <p className="mt-3 max-w-xs text-lg leading-snug font-bold text-sun">
            {a.name}: {a.blurb} Rules and timings drop with registration.
          </p>
        </div>

        <div className="relative order-1 md:order-2">
          {/* Arched giant crew name */}
          <svg
            viewBox="0 0 1000 640"
            className="mx-auto w-full max-w-5xl"
            role="img"
            aria-label={`The ${a.crew}`}
          >
            <defs>
              <path id="arena-arc" d="M 90 360 Q 500 690 910 360" />
            </defs>
            <text
              x="500"
              y="200"
              textAnchor="middle"
              fill="var(--sun)"
              style={{
                font: "900 230px var(--font-archivo), sans-serif",
                fontStretch: "64%",
              }}
            >
              THE
            </text>
            <text
              ref={word}
              fill="var(--sun)"
              style={{
                font: "900 190px var(--font-archivo), sans-serif",
                fontStretch: "64%",
                textTransform: "uppercase",
              }}
            >
              <textPath href="#arena-arc" startOffset="50%" textAnchor="middle">
                {a.crew.toUpperCase()}
              </textPath>
            </text>
          </svg>

          {/* Centre disc */}
          <div
            ref={disc}
            className="absolute top-[16%] left-1/2 w-[48%] max-w-[22rem] -translate-x-1/2"
          >
            <EventDisc
              id={`c-${a.slug}`}
              name={a.name}
              tag={a.tags[0]}
              ring={a.ring}
              face={a.face}
              className="w-full"
            />
          </div>

          {/* Taped cards */}
          {}
          <img
            src={a.poster}
            alt=""
            className="absolute top-[22%] left-[4%] hidden w-[19%] -rotate-6 rounded-[1.5rem] border-[6px] border-paper md:block"
          />
          {}
          <img
            src={ARENAS[(i + 3) % 6].poster}
            alt=""
            className="absolute top-[30%] right-[4%] hidden w-[19%] rotate-6 rounded-[1.5rem] border-[6px] border-paper md:block"
          />
          <div
            aria-hidden="true"
            className="tape absolute top-[19%] left-[8%] hidden h-9 w-28 -rotate-6 md:block"
          />
          <div
            aria-hidden="true"
            className="tape absolute top-[27%] right-[8%] hidden h-9 w-28 rotate-6 md:block"
          />

          {/* EXPLORE */}
          <Link
            href="/#events"
            className="font-condensed absolute top-[8%] right-[18%] grid size-24 place-items-center rounded-full border-[3px] border-dotted border-grape bg-paper text-2xl text-grape transition-transform hover:rotate-12 md:size-36 md:text-4xl"
          >
            <span className="flex flex-col items-center leading-none">
              Explore
              <span className="mt-1 grid size-7 place-items-center rounded-full bg-sun text-base">
                ↗
              </span>
            </span>
          </Link>
        </div>

        {/* Right: roll-it selector */}
        <div className="order-3 flex flex-wrap justify-center gap-2 md:flex-col md:flex-nowrap md:items-center">
          <p className="hand w-full text-center text-2xl !text-sun md:-rotate-12">
            roll it!
          </p>
          {ARENAS.map((x, j) => (
            <button
              key={x.slug}
              type="button"
              onClick={() => setI(j)}
              aria-pressed={i === j}
              aria-label={`Show ${x.name}`}
              className={`size-16 cursor-pointer rounded-full transition-transform duration-300 ease-[var(--ease-bounce)] hover:scale-110 md:size-20 ${
                i === j ? "scale-110 ring-4 ring-paper" : "opacity-90"
              }`}
            >
              <EventDisc
                id={`s-${x.slug}`}
                name={x.name}
                tag={x.tags[0]}
                ring={x.ring}
                face={x.face}
                className="w-full"
              />
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
