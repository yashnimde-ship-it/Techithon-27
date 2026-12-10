"use client";

import { useCallback, useEffect, useRef, useState, type CSSProperties } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { WORDS } from "@/lib/home/content";
import type { WordPics } from "@/lib/home/wordPics";
import { Badge } from "./Badge";
import { HandNote } from "./HandNote";

/**
 * Four card slots in the screen corners (reference genre list). Sized from the screen HEIGHT as well
 * as width so all four always fit, even on short laptop screens: card ≈ 1.45 × its width tall.
 * x = % from that side, y = svh from that edge, r = tilt — desktop · mobile.
 */
const SLOTS = [
  { h: "left", v: "top", d: [9, 13, -5], m: [3, 11, -6] },
  { h: "right", v: "top", d: [9, 10, 3], m: [3, 9, 5] },
  { h: "left", v: "bottom", d: [11, 5, -3], m: [4, 4, -4] },
  { h: "right", v: "bottom", d: [8, 6, 5], m: [3, 5, 6] },
] as const;

/** Sticker mats in Fest Pop colours (the section itself is pink, so no pink mat) */
const MATS = ["var(--sun)", "var(--sky)", "var(--mint)", "var(--lilac)"];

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
  // keep the last word on the label while the cards fly out
  const [label, setLabel] = useState(LIST[0]);
  if (active && active !== label) setLabel(active);

  return (
    <section
      ref={root}
      className="relative z-20 mt-2 rounded-b-[2.5rem] bg-pink px-3 pt-20 pb-16 md:mt-4 md:rounded-b-[5rem] md:pt-28 md:pb-24"
    >
      {/* Card layer: pinned to the screen (not the section) so all four cards are always fully in
          view while a word is active; nothing shows once no word is in the middle of the screen */}
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-10">
        <div className="relative h-[100svh]">
          {SLOTS.map((s, k) => {
            const pic = cards[k];
            return (
              <div
                key={k}
                className="word-card absolute w-[min(26vw,17svh)] md:w-[min(15vw,26svh)]"
                data-on={pic ? "true" : "false"}
                style={
                  {
                    [s.h]: `var(--x)`,
                    [s.v]: `var(--y)`,
                    "--xd": `${s.d[0]}%`,
                    "--yd": `${s.d[1]}svh`,
                    "--rd": `${s.d[2]}deg`,
                    "--xm": `${s.m[0]}%`,
                    "--ym": `${s.m[1]}svh`,
                    "--rm": `${s.m[2]}deg`,
                    "--from-x": s.h === "left" ? "40%" : "-40%",
                    "--from-y": s.v === "top" ? "35%" : "-35%",
                    transitionDelay: pic ? `${k * 45}ms` : "0ms",
                  } as CSSProperties
                }
              >
                {/* Fest Pop sticker: coloured mat, ink outline, photo window, mono label strip */}
                <div className="rounded-[1.1rem] border-[3px] border-ink px-[7%] pt-[7%]" style={{ background: MATS[k] }}>
                  <div className="relative aspect-[4/5] overflow-hidden rounded-[0.7rem] border-2 border-ink bg-paper">
                    {/* every word's pictures stay mounted so switching is instant */}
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
                  <p className="flex justify-between py-[0.45em] font-mono text-[clamp(0.5rem,0.8svh,0.72rem)] font-bold tracking-wide text-ink uppercase">
                    <span className="truncate">{label}</span>
                    <span>0{k + 1}</span>
                  </p>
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
