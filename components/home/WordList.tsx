"use client";

import { useCallback, useEffect, useRef, useState, type CSSProperties } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { WORDS } from "@/lib/home/content";
import type { WordPics } from "@/lib/home/wordPics";
import { Badge } from "./Badge";
import { HandNote } from "./HandNote";

/**
 * Four card slots around the viewport, measured from the reference's genre list
 * (left/top % of the viewport, width in vw, tilt) — desktop · mobile.
 */
const SLOTS = [
  { d: [11, 16, 15, -4], m: [3, 12, 27, -6] },
  { d: [73, 9, 14, 2], m: [70, 8, 26, 4] },
  { d: [9, 68, 16, -10], m: [4, 76, 26, -9] },
  { d: [74, 63, 14, 5], m: [69, 79, 26, 6] },
] as const;

const LIST = [...WORDS, "and more!"];

/**
 * Full-bleed hot-pink block: centred giant words. The active word (hovered, or crossing the middle
 * of the screen as you scroll) turns handwritten and four tilted photo cards of that event spring
 * in around the screen corners (reference interaction; our photos, our type).
 */
export function WordList({ pics }: { pics: WordPics }) {
  const root = useRef<HTMLElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const [active, setActive] = useState<string | null>(null);
  const hovered = useRef<string | null>(null);

  // Words rise in as they scroll into view
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    gsap.registerPlugin(ScrollTrigger);
    const mm = gsap.matchMedia(el);
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      gsap.utils.toArray<HTMLElement>("[data-word]", el).forEach((w) => {
        gsap.from(w, {
          yPercent: 40,
          opacity: 0,
          ease: "power2.out",
          scrollTrigger: { trigger: w, start: "top 95%", end: "top 70%", scrub: 0.5 },
        });
      });
    });
    return () => mm.revert();
  }, []);

  // Without a hover (phones, or the mouse is elsewhere): the word crossing the screen's middle is active
  const pickByScroll = useCallback(() => {
    if (hovered.current) return;
    const ul = list.current;
    if (!ul) return;
    const mid = window.innerHeight / 2;
    const band = window.innerHeight * 0.14;
    let best: string | null = null;
    let dist = Infinity;
    ul.querySelectorAll<HTMLElement>("[data-word]").forEach((li) => {
      const r = li.getBoundingClientRect();
      const d = Math.abs(r.top + r.height / 2 - mid);
      if (d < dist) {
        dist = d;
        best = li.dataset.word ?? null;
      }
    });
    setActive(dist < band ? best : null);
  }, []);

  useEffect(() => {
    let raf = 0;
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(pickByScroll);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [pickByScroll]);

  const cards = active ? (pics[active] ?? []) : [];

  return (
    <section
      ref={root}
      className="relative z-20 mt-2 rounded-b-[2.5rem] bg-pink px-3 pt-20 pb-16 md:mt-4 md:rounded-b-[5rem] md:pt-28 md:pb-24"
    >
      {/* Card layer: sticks to the screen while the section scrolls, clipped to the section */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-10 rounded-b-[2.5rem] [overflow:clip] md:rounded-b-[5rem]">
        <div className="sticky top-0 h-[100svh]">
          {SLOTS.map((s, k) => {
            const pic = cards[k];
            return (
              <div
                key={k}
                className="word-card absolute left-[var(--xm)] top-[var(--ym)] w-[var(--wm)] md:left-[var(--xd)] md:top-[var(--yd)] md:w-[var(--wd)]"
                data-on={pic ? "true" : "false"}
                style={
                  {
                    "--xd": `${s.d[0]}%`,
                    "--yd": `${s.d[1]}%`,
                    "--wd": `${s.d[2]}vw`,
                    "--rd": `${s.d[3]}deg`,
                    "--xm": `${s.m[0]}%`,
                    "--ym": `${s.m[1]}%`,
                    "--wm": `${s.m[2]}vw`,
                    "--rm": `${s.m[3]}deg`,
                    "--from-x": k % 2 ? "-40%" : "40%",
                    "--from-y": k < 2 ? "35%" : "-35%",
                    transitionDelay: pic ? `${k * 45}ms` : "0ms",
                  } as CSSProperties
                }
              >
                {/* every word's pictures stay mounted so switching is instant (they're small thumbs) */}
                <div className="relative aspect-[4/5] overflow-hidden rounded-[1rem] bg-paper ring-2 ring-paper">
                  {LIST.map((w) => {
                    const p = pics[w]?.[k];
                    return p ? (
                      <img
                        key={w}
                        src={p.src}
                        alt=""
                        decoding="async"
                        loading="lazy"
                        className={`absolute inset-0 size-full object-cover transition-opacity duration-150 ${w === active ? "opacity-100" : "opacity-0"}`}
                      />
                    ) : null;
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <HandNote
        text="something for|every kind of|builder"
        className="absolute top-8 left-4 -rotate-6 text-2xl md:top-20 md:left-[9%] md:text-3xl"
      />
      <p className="relative text-center text-lg font-bold">Choose from</p>
      <ul
        ref={list}
        className="relative mt-2 flex flex-col items-center text-center"
        onPointerLeave={() => {
          hovered.current = null;
          pickByScroll();
        }}
      >
        {LIST.map((w) => {
          const on = w === active;
          return (
            <li
              key={w}
              data-word={w}
              className="word-item grid place-items-center text-[clamp(2.6rem,9.5vw,8.5rem)] leading-[0.92]"
              data-on={on ? "true" : "false"}
              onPointerEnter={(e) => {
                if (e.pointerType !== "mouse") return;
                hovered.current = w;
                setActive(w);
              }}
            >
              <span className="word-default font-display col-start-1 row-start-1">{w}</span>
              <span aria-hidden="true" className="word-hand pointer-events-none col-start-1 row-start-1 font-[family-name:var(--font-hand)] leading-[0.8] font-bold">
                {w}
              </span>
            </li>
          );
        })}
      </ul>
      <div className="relative mt-10 flex justify-center">
        <Badge tone="paper" className="size-16" />
      </div>
    </section>
  );
}
