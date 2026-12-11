"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import gsap from "gsap";
import { LINEUP } from "@/lib/home/content";
import { EventDisc } from "./EventDisc";
import { eventPic } from "@/lib/home/eventPhotos";
import { Peel } from "./Peel";
import { t, v } from "./u";

type Theme = {
  bg: string;
  title: string;
  tagBg: string;
  tagFg: string;
  ring: string;
  face: string;
};

/** Per-arena theme + crew name + tags. The line-up itself is still a PLACEHOLDER (lib/home/content.ts). */
const ARENAS: (Theme & {
  crew: string;
  pills: string[];
  slug: string;
  name: string;
  blurb: string;
  poster: string;
  tags: string[];
})[] = [
  {
    crew: "Builders",
    pills: ["Hackathon", "Overnight", "Team"],
    bg: "var(--tangerine)",
    title: "var(--sun)",
    tagBg: "var(--sun)",
    tagFg: "var(--tangerine)",
    ring: "var(--sun)",
    face: "var(--butter)",
    ...LINEUP[2],
  },
  {
    crew: "Speedsters",
    pills: ["Algorithms", "Speed", "Solo"],
    bg: "var(--sky)",
    title: "var(--grape)",
    tagBg: "var(--grape)",
    tagFg: "var(--sky)",
    ring: "var(--grape)",
    face: "var(--paper)",
    ...LINEUP[0],
  },
  {
    crew: "Tinkerers",
    pills: ["Robotics", "Hardware", "Team"],
    bg: "var(--lilac)",
    title: "var(--grape)",
    tagBg: "var(--grape)",
    tagFg: "var(--lilac)",
    ring: "var(--grape)",
    face: "var(--paper)",
    ...LINEUP[1],
  },
  {
    crew: "Know-it-alls",
    pills: ["Quiz", "Buzzers", "Duo"],
    bg: "var(--mint)",
    title: "var(--ink)",
    tagBg: "var(--ink)",
    tagFg: "var(--mint)",
    ring: "var(--ink)",
    face: "var(--paper)",
    ...LINEUP[3],
  },
  {
    crew: "Players",
    pills: ["Games", "Brackets", "Solo"],
    bg: "var(--pink)",
    title: "var(--blush)",
    tagBg: "var(--blush)",
    tagFg: "var(--pink)",
    ring: "var(--blush)",
    face: "var(--paper)",
    ...LINEUP[4],
  },
  {
    crew: "Creatives",
    pills: ["Design", "UI", "Solo"],
    bg: "var(--sun)",
    title: "var(--tangerine)",
    tagBg: "var(--tangerine)",
    tagFg: "var(--sun)",
    ring: "var(--tangerine)",
    face: "var(--paper)",
    ...LINEUP[5],
  },
];

const N = ARENAS.length;
const WHEEL_R = 112;

/** Word laid on a smile curve, one glyph at a time (reference: arched bottom title). */
function SmileWord({ word, color }: { word: string; color: string }) {
  const chars = [...word.toUpperCase()];
  const mid = (chars.length - 1) / 2;
  return (
    <span
      aria-hidden="true"
      className="font-condensed flex items-start justify-center"
      style={{
        fontSize: v(Math.min(262, 1500 / chars.length)),
        color,
        lineHeight: 0.8,
      }}
    >
      {chars.map((c, i) => {
        const k = mid ? (i - mid) / mid : 0;
        return (
          <span
            key={i}
            data-glyph
            className="ch"
            style={{
              transform: `translateY(${v((1 - k * k) * 34)}) rotate(${-k * 12}deg)`,
            }}
          >
            {c === " " ? " " : c}
          </span>
        );
      })}
    </span>
  );
}

/**
 * "Meet the arenas": the whole section re-colours with an arc wipe on every switch; a wheel of discs
 * (right) rotates the chosen one to the front; big disc, taped cards, EXPLORE, tags + blurb (reference: tape slider).
 */
/** Taped showcase card for the arena on screen: a topic photo window and the event name under it.
 *  Left card = main photo on a paper mat; right card = a second photo on the arena's tag colour. */
function ShowCard({ a, which }: { a: (typeof ARENAS)[number]; which: 0 | 1 }) {
  const pic = eventPic(a.slug, which, 480, 400);
  const mat = which === 0 ? "var(--paper)" : a.tagBg;
  const ink = which === 0 ? "var(--ink)" : a.tagFg;
  return (
    <div className="flex size-full flex-col" style={{ background: mat, borderRadius: v(47), padding: v(13), gap: v(8) }}>
      <img
        key={a.slug}
        src={pic?.src ?? a.poster}
        alt={pic?.alt ?? ""}
        loading="lazy"
        className="min-h-0 w-full flex-1 object-cover"
        style={{ borderRadius: v(34) }}
      />
      <span className="font-condensed text-center uppercase" style={{ color: ink, fontSize: v(34), lineHeight: 0.9 }}>
        {a.name}
      </span>
    </div>
  );
}

export function Arenas() {
  // warm the cache with both photos of every arena, so switching never waits on the network
  useEffect(() => {
    for (const x of ARENAS) {
      for (const w of [0, 1] as const) {
        const p = eventPic(x.slug, w, 480, 400);
        if (p) new Image().src = p.src;
      }
    }
  }, []);
  const [i, setI] = useState(0);
  const [prev, setPrev] = useState(0);
  const a = ARENAS[i];
  const sweep = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);

  const choose = (j: number) => {
    if (j === i) return;
    setPrev(i);
    setI(j);
  };

  useEffect(() => {
    if (i === prev) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    gsap.fromTo(
      sweep.current,
      { clipPath: "ellipse(0% 0% at 50% 110%)" },
      {
        clipPath: "ellipse(150% 160% at 50% 110%)",
        duration: 0.9,
        ease: "power3.inOut",
      },
    );
    const s = stage.current;
    if (!s) return;
    gsap.fromTo(
      s.querySelector("[data-key]"),
      { rotate: -220, scale: 0.55 },
      { rotate: 0, scale: 1, duration: 1, ease: "back.out(1.3)" },
    );
    gsap.fromTo(
      s.querySelectorAll("[data-glyph]"),
      { yPercent: 60, opacity: 0 },
      {
        yPercent: 0,
        opacity: 1,
        duration: 0.6,
        stagger: 0.03,
        ease: "power3.out",
      },
    );
    gsap.fromTo(
      s.querySelectorAll("[data-show]"),
      { scale: 0.6, opacity: 0 },
      {
        scale: 1,
        opacity: 1,
        duration: 0.7,
        stagger: 0.08,
        ease: "back.out(1.6)",
      },
    );
    gsap.fromTo(
      s.querySelectorAll("[data-tag]"),
      { x: -30, opacity: 0 },
      { x: 0, opacity: 1, duration: 0.4, stagger: 0.06 },
    );
  }, [i, prev]);

  const theme = (th: Theme) => ({ background: th.bg });

  return (
    <section id="arenas" className="relative z-10" style={{ height: v(843) }}>
      {/* Background: previous colour underneath, new colour sweeps in with an arc; both bulge into the next section */}
      <div
        aria-hidden="true"
        className="paper-tex absolute inset-x-0 top-0"
        style={{
          height: v(843 + 141),
          ...theme(ARENAS[prev]),
          borderBottomLeftRadius: "50% 14%",
          borderBottomRightRadius: "50% 14%",
        }}
      />
      <div
        ref={sweep}
        aria-hidden="true"
        className="paper-tex absolute inset-x-0 top-0"
        style={{
          height: v(843 + 141),
          ...theme(a),
          borderBottomLeftRadius: "50% 14%",
          borderBottomRightRadius: "50% 14%",
        }}
      />

      <div ref={stage} className="absolute inset-0">
        <span
          className="font-condensed absolute left-1/2 -translate-x-1/2 rounded-md"
          style={{
            top: v(133),
            fontSize: t(15, 11),
            padding: `${v(11)} ${v(12)}`,
            background: a.tagBg,
            color: a.tagFg,
          }}
        >
          ⋮ Meet the arenas
        </span>

        {/* "THE BUILDERS" as one arched line in the clear space under the cards and the big disc,
            so nothing covers it (it used to sit behind them) */}
        <h2 aria-label={`The ${a.crew}`} className="absolute inset-x-0" style={{ top: v(612) }}>
          <SmileWord word={`The ${a.crew}`} color={a.title} />
        </h2>

        {/* Showcase cards with tape */}
        <div
          data-show
          className="absolute"
          style={{
            left: v(204),
            top: v(260),
            width: v(230),
            height: v(235),
            rotate: "-7deg",
          }}
        >
          <ShowCard a={a} which={0} />
        </div>
        <Peel
          style={{
            left: v(279),
            top: v(208),
            width: v(54),
            height: v(133),
            rotate: "84deg",
          }}
        />
        <div
          data-show
          className="absolute"
          style={{
            left: v(887),
            top: v(307),
            width: v(238),
            height: v(243),
            rotate: "8deg",
          }}
        >
          <ShowCard a={a} which={1} />
        </div>
        <Peel
          style={{
            left: v(995),
            top: v(260),
            width: v(60),
            height: v(134),
            rotate: "96deg",
          }}
        />

        {/* Key visual: the arena disc */}
        <div
          data-key
          className="absolute"
          style={{ left: v(508), top: v(274), width: v(339), height: v(339) }}
        >
          <EventDisc
            id={`key-${a.slug}`}
            name={a.name}
            tag={a.tags[0]}
            ring={a.ring}
            face={a.face}
            className="size-full"
          />
        </div>

        <Link
          href="/events"
          className="font-condensed absolute grid place-items-center rounded-full bg-paper text-grape transition-transform hover:rotate-6"
          style={{
            left: v(777),
            top: v(213),
            width: v(194),
            height: v(194),
            fontSize: v(44),
            border: `${v(4)} dotted var(--grape)`,
          }}
        >
          <span className="flex flex-col items-center leading-none">
            Explore
            <span
              className="mt-1 grid place-items-center rounded-full bg-sun"
              style={{ width: v(34), height: v(34), fontSize: v(18) }}
            >
              ↗
            </span>
          </span>
        </Link>

        {/* Left: tags + blurb */}
        <div
          className="absolute"
          style={{ left: v(10), top: v(305), width: v(260) }}
        >
          <div className="flex flex-col items-start" style={{ gap: v(9) }}>
            {a.pills.map((p) => (
              <span
                key={p}
                data-tag
                className="font-condensed rounded-md"
                style={{
                  fontSize: t(15, 10),
                  padding: `${v(10)} ${v(11)}`,
                  background: a.tagBg,
                  color: a.tagFg,
                }}
              >
                ⋮ {p}
              </span>
            ))}
          </div>
          <p
            className="font-bold"
            style={{
              marginTop: v(55),
              width: v(183),
              fontSize: t(15, 10),
              lineHeight: 1.3,
              color: a.tagBg,
            }}
          >
            {a.blurb} Rules and timings drop with registration.
          </p>
        </div>

        {/* Right: wheel of discs — chosen one rotates to the front (left of the wheel) */}
        <button
          type="button"
          onClick={() => choose((i + 1) % N)}
          className="font-condensed absolute -rotate-6 cursor-pointer rounded-full transition-transform hover:scale-105"
          style={{
            left: v(1128),
            top: v(622),
            fontSize: t(22, 12),
            padding: `${v(10)} ${v(18)}`,
            background: a.tagBg,
            color: a.tagFg,
          }}
        >
          Tap here to roll it ↑
        </button>
        <div className="absolute" style={{ left: v(1363), top: v(443) }}>
          {ARENAS.map((x, j) => {
            const ang = Math.PI + ((j - i) * 2 * Math.PI) / N;
            return (
              <button
                key={x.slug}
                type="button"
                onClick={() => choose(j)}
                aria-pressed={i === j}
                aria-label={`Show ${x.name}`}
                className="absolute cursor-pointer rounded-full transition-[transform,left,top] duration-700 ease-[var(--ease-out)] hover:scale-110"
                style={{
                  width: v(96),
                  height: v(96),
                  left: v(Math.cos(ang) * WHEEL_R - 48),
                  top: v(Math.sin(ang) * WHEEL_R - 48),
                  outline:
                    i === j
                      ? `${v(8)} solid color-mix(in srgb, ${a.tagBg} 40%, transparent)`
                      : "none",
                }}
              >
                <EventDisc
                  id={`w-${x.slug}`}
                  name={x.name}
                  tag={x.tags[0]}
                  ring={x.ring}
                  face={x.face}
                  className="size-full"
                />
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
