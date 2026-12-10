"use client";

import { useEffect, useRef, type CSSProperties } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { CharReveal } from "./CharReveal";
import { EventDisc } from "./EventDisc";
import { Peel } from "./Peel";
import { t, v } from "./u";
import { unsplashUrl } from "@/lib/home/wordPics";

/** Topic photos (Unsplash License, hand-picked 10 Dec 2026, none repeated elsewhere on the site; D-025). */
const pic = (id: string) => unsplashUrl(id, 640, 640);

type Prop =
  | { kind: "shot"; x: number; y: number; w: number; h: number; src: string; alt: string; tape: [number, number, number, number] }
  | { kind: "tag"; x: number; y: number; d: number; disc: { name: string; tag: string; ring: string; face: string } }
  | { kind: "note"; x: number; y: number; text: string };

type Row = { word: string; slot: { x: number; y: number; d: number; src: string; alt: string }; props: Prop[]; width: number };

/**
 * Three giant rows ("TO [card] WORD"), measured from the reference. x of props is a fraction of the
 * reference row width (so they follow our word lengths); y and sizes are reference px (→ vw).
 */
const ROWS: Row[] = [
  {
    word: "Build",
    width: 2274,
    slot: { x: 554, y: -11, d: 327, src: pic("1563461660947-507ef49e9c47"), alt: "Teams working at laptops late into the night" },
    props: [
      { kind: "shot", x: 2256, y: -77, w: 232, h: 237, src: pic("1555664424-778a1e5e1b48"), alt: "Arduino board and electronics parts laid out", tape: [2323, -136, 69, 150] },
      { kind: "tag", x: 1495, y: -136, d: 376, disc: { name: "Hack 24", tag: "Hackathon", ring: "var(--sun)", face: "var(--butter)" } },
      { kind: "tag", x: 1160, y: 207, d: 324, disc: { name: "Code Sprint", tag: "Coding", ring: "var(--sky)", face: "var(--paper)" } },
      { kind: "tag", x: 2118, y: 150, d: 404, disc: { name: "Design Duel", tag: "Design", ring: "var(--lilac)", face: "var(--paper)" } },
      { kind: "note", x: 591, y: 334, text: "every big idea|starts as a|bad sketch" },
    ],
  },
  {
    word: "Break",
    width: 1480,
    slot: { x: 604, y: -153, d: 358, src: pic("1558137623-ce933996c730"), alt: "Robot with an ultrasonic sensor" },
    props: [
      { kind: "shot", x: 496, y: 82, w: 312, h: 319, src: pic("1581090465980-58ea88b43443"), alt: "Soldering iron at work on a board", tape: [593, -7, 92, 209] },
      { kind: "tag", x: -139, y: 191, d: 331, disc: { name: "Robo Race", tag: "Robotics", ring: "var(--lilac)", face: "var(--paper)" } },
      { kind: "note", x: 282, y: -103, text: "the quick fix|that outlasts|the demo" },
    ],
  },
  {
    word: "Play",
    width: 2538,
    slot: { x: 554, y: -11, d: 327, src: pic("1612287230202-1ff1d85d1bdf"), alt: "Game controller under neon light" },
    props: [
      { kind: "shot", x: 2417, y: 42, w: 252, h: 258, src: pic("1558008258-7ff8888b42b0"), alt: "Players gaming together at a LAN", tape: [2522, -29, 61, 167] },
      { kind: "tag", x: 1571, y: -142, d: 321, disc: { name: "Gaming Arena", tag: "Games", ring: "var(--pink)", face: "var(--blush)" } },
      { kind: "tag", x: 1045, y: 207, d: 316, disc: { name: "Tech Quiz", tag: "Quiz", ring: "var(--mint)", face: "var(--paper)" } },
      { kind: "note", x: 635, y: 321, text: "between rounds,|obviously" },
    ],
  },
];

// Row placement inside the canvas (reference px): x gap after the previous item, y top
const ROW_Y = [656, 1298, 656];
const GAP_BEFORE_ARROW = [226, 201];
const GAP_AFTER_ARROW = [68, 95];
const ARROW_Y = [1052, 1093];
const ROW_H = 428;
// Camera keyframes as fractions of the pinned scroll (sampled from the reference)
const P = { title: 0, row1: 0.06, leave1: 0.225, row2: 0.48, leave2: 0.505, row3: 0.785, end: 1 };

function Index({ n }: { n: number }) {
  return (
    <svg viewBox="0 0 40 46" className="shrink-0 self-start" style={{ width: v(40), height: v(46), marginTop: v(41) }} aria-hidden="true">
      <path d="M22 4 C34 4 38 16 36 26 C34 38 24 43 16 41 C6 39 2 28 4 18 C6 9 13 4 24 5" stroke="var(--grape)" strokeWidth="1.8" fill="none" />
      <text x="20" y="30" textAnchor="middle" fill="var(--grape)" style={{ font: "400 22px var(--font-caveat), cursive" }}>
        {n}
      </text>
    </svg>
  );
}

function Arrow({ dir }: { dir: "down" | "up" }) {
  const d = dir === "down" ? "M8 20 C120 30 250 90 330 220" : "M8 220 C120 200 250 140 330 14";
  const head = dir === "down" ? "M300 206 L332 224 L334 186" : "M298 14 L332 12 L322 46";
  return (
    <svg viewBox="0 0 355 237" style={{ width: v(355), height: v(237) }} aria-hidden="true">
      <path d={d} stroke="var(--grape)" strokeWidth="2.2" fill="none" strokeLinecap="round" />
      <path d={head} stroke="var(--grape)" strokeWidth="2.2" fill="none" strokeLinecap="round" />
    </svg>
  );
}

function Note({ text, style }: { text: string; style: CSSProperties }) {
  return (
    <div className="pointer-events-none absolute" style={{ width: v(175), height: v(120), ...style }} aria-hidden="true">
      <svg viewBox="0 0 175 120" className="absolute inset-0 size-full">
        <path d="M30 6 V116 M8 30 H170" stroke="var(--grape)" strokeWidth="1.4" fill="none" />
      </svg>
      <p className="hand absolute leading-tight" style={{ left: v(42), top: v(36), fontSize: t(17, 9) }}>
        {text.split("|").map((l) => (
          <span key={l} className="block">
            {l}
          </span>
        ))}
      </p>
    </div>
  );
}

function GiantRow({ row, n }: { row: Row; n: number }) {
  const fx = (x: number) => `${(x / row.width) * 100}%`;
  return (
    <div data-row className="relative shrink-0" style={{ height: v(ROW_H) }}>
      <h3 className="font-condensed flex items-start text-grape" style={{ fontSize: v(522), lineHeight: v(428), height: v(428) }}>
        <Index n={n} />
        <span style={{ marginLeft: v(14) }}>To</span>
        <span className="relative shrink-0" style={{ width: v(row.slot.d), height: v(row.slot.d), marginTop: v(row.slot.y), marginInline: v(18) }}>
          <img src={row.slot.src} alt={row.slot.alt} loading="lazy" className="size-full object-cover" style={{ borderRadius: v(60), border: `${v(6)} solid var(--grape)` }} />
        </span>
        <span>{row.word}</span>
      </h3>
      {row.props.map((p, i) => {
        if (p.kind === "note") return <Note key={i} text={p.text} style={{ left: fx(p.x), top: v(p.y) }} />;
        if (p.kind === "tag")
          return (
            <div key={i} data-tag className="absolute" style={{ left: fx(p.x), top: v(p.y), width: v(p.d), height: v(p.d) }}>
              <EventDisc id={`g-${n}-${i}`} {...p.disc} className="size-full" />
            </div>
          );
        return (
          <div key={i} className="absolute" style={{ left: fx(p.x), top: v(p.y), width: v(p.w), height: v(p.h) }}>
              <img src={p.src} alt={p.alt} loading="lazy" className="size-full rotate-3 object-cover" style={{ borderRadius: v(44) }} />
            <Peel style={{ left: `${((p.tape[0] - p.x) / p.w) * 100}%`, top: v(p.tape[1] - p.y), width: v(p.tape[2]), height: v(p.tape[3]) }} />
          </div>
        );
      })}
    </div>
  );
}

/**
 * "Why we exist": a pinned 2D canvas. The camera drops from the title to row 1, slides right,
 * dives diagonally to row 2, climbs diagonally to row 3 and slides on (path sampled from the reference).
 */
export function Giant() {
  const root = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = root.current;
    const cv = canvas.current;
    if (!el || !cv) return;
    gsap.registerPlugin(ScrollTrigger);
    const mm = gsap.matchMedia(el);
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const u = () => window.innerWidth / 1354; // reference px → px
      let g = { x: [0, 0, 0, 0, 0, 0, 0], y: [0, 0, 0, 0, 0, 0, 0] };
      const measure = () => {
        const rows = cv.querySelectorAll<HTMLElement>("[data-row]");
        const vw = window.innerWidth;
        const vh = window.innerHeight;
        const rowY = (k: number) => -rows[k].offsetTop + (vh - ROW_H * u()) / 2;
        const left = (k: number) => rows[k].offsetLeft;
        const right = (k: number) => rows[k].offsetLeft + rows[k].offsetWidth;
        g = {
          x: [47 * u(), 41 * u(), -(right(0) - vw * 0.72), -(left(1) - 0), -(right(1) - vw * 0.78), -(left(2) + 10 * u()), -(right(2) - vw * 0.85)],
          y: [-152 * u(), rowY(0), rowY(0), rowY(1), rowY(1), rowY(2), rowY(2)],
        };
      };
      measure();
      const keys = [P.title, P.row1, P.leave1, P.row2, P.leave2, P.row3, P.end];
      const tl = gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: {
          trigger: el.querySelector("[data-pin]"),
          start: "top top",
          end: () => `+=${7131 * u()}`,
          scrub: 0.5,
          pin: true,
          pinSpacing: true,
          invalidateOnRefresh: true,
          onRefreshInit: measure,
        },
      });
      tl.set(cv, { x: () => g.x[0], y: () => g.y[0] });
      for (let k = 1; k < keys.length; k++) {
        tl.to(cv, { x: () => g.x[k], y: () => g.y[k], duration: keys[k] - keys[k - 1], ease: k === 1 ? "power1.inOut" : "none" }, keys[k - 1]);
      }
      tl.to(cv.querySelectorAll("[data-tag]"), { rotate: 200, duration: 1, ease: "none" }, 0);
    });
    return () => mm.revert();
  }, []);

  // Build the horizontal sequence: row1, arrow↓, row2, arrow↑, row3 (each at its own height)
  const seq = (
    <div className="flex items-start" style={{ paddingLeft: v(14) }}>
      <div style={{ marginTop: v(ROW_Y[0]) }}>
        <GiantRow row={ROWS[0]} n={1} />
      </div>
      <div style={{ marginTop: v(ARROW_Y[0]), marginLeft: v(GAP_BEFORE_ARROW[0]) }}>
        <Arrow dir="down" />
      </div>
      <div style={{ marginTop: v(ROW_Y[1]), marginLeft: v(GAP_AFTER_ARROW[0]) }}>
        <GiantRow row={ROWS[1]} n={2} />
      </div>
      <div style={{ marginTop: v(ARROW_Y[1]), marginLeft: v(GAP_BEFORE_ARROW[1]) }}>
        <Arrow dir="up" />
      </div>
      <div style={{ marginTop: v(ROW_Y[2]), marginLeft: v(GAP_AFTER_ARROW[1]), paddingRight: v(300) }}>
        <GiantRow row={ROWS[2]} n={3} />
      </div>
    </div>
  );

  return (
    <div ref={root} className="paper-tex relative bg-sun">
      <div data-pin className="relative h-svh overflow-hidden">
        <div ref={canvas} className="absolute top-0 left-0 w-max will-change-transform">
          {/* Title block (centred on the first screen) */}
          <div className="absolute flex flex-col items-center text-center" style={{ left: v(-47), width: v(1366), top: v(299) }}>
            <span className="font-condensed rounded-md bg-grape text-sun" style={{ fontSize: t(15, 10), padding: `${v(11)} ${v(12)}` }}>
              ⋮ Why we exist
            </span>
            <CharReveal
              as="h2"
              text="We're here for the curious ones."
              className="font-condensed text-grape"
              style={{ fontSize: v(85), lineHeight: 0.77, width: v(600), marginTop: v(12) }}
              start="top 90%"
              end="top 40%"
            />
          </div>
          {seq}
        </div>
      </div>
    </div>
  );
}
