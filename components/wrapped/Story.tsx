"use client";

import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { Aura, STAGE_BG, type AuraFocus } from "./Aura";

export type Slide = {
  key: string;
  label: string; // screen-reader name for the slide
  node: ReactNode;
  /** Aura colour ramp (AURAS). Omit for a full-bleed media slide. */
  aura?: string[];
  auraFocus?: AuraFocus;
  seconds?: number; // auto-advance; default 6
  /** Interactive slides (card pack, share) wait for the viewer instead of auto-advancing. */
  wait?: boolean;
  /** "Reveal" slides show the white "Share this story" pill (jumps to the share poster). */
  share?: boolean;
};

const EXIT_MS = 420;

/**
 * Wrapped-style player (measured from Spotify Wrapped 2026): charcoal stage, per-slide thermal
 * aura, old slide slides up and away while the new one rises in, progress on top,
 * "Next ↓" bottom-left and "Share this story" on reveals. Tap right/left, hold to pause, arrows.
 */
export function Story({ slides, onClose }: { slides: Slide[]; onClose: () => void }) {
  const [i, setI] = useState(0);
  const [prev, setPrev] = useState<number | null>(null);
  const [paused, setPaused] = useState(false);
  const bars = useRef<(HTMLSpanElement | null)[]>([]);
  const elapsed = useRef(0);
  const holdTimer = useRef<number | undefined>(undefined);
  const held = useRef(false);
  const slide = slides[i];
  const shareIndex = slides.length - 1;

  const go = useCallback(
    (n: number) => {
      if (n < 0 || n >= slides.length || n === i) return;
      elapsed.current = 0;
      setPrev(i);
      setI(n);
    },
    [i, slides.length],
  );

  // clear the outgoing slide after its exit animation
  useEffect(() => {
    if (prev === null) return;
    const t = setTimeout(() => setPrev(null), EXIT_MS);
    return () => clearTimeout(t);
  }, [prev, i]);

  // progress + auto-advance (bars written directly; no re-render per frame)
  useEffect(() => {
    let raf = 0;
    let last = performance.now();
    const dur = (slide.seconds ?? 6) * 1000;
    const tick = (now: number) => {
      const dt = now - last;
      last = now;
      if (!paused && !slide.wait) elapsed.current += dt;
      const p = slide.wait ? 1 : Math.min(elapsed.current / dur, 1);
      bars.current.forEach((b, j) => {
        if (b) b.style.scale = `${j < i ? 1 : j === i ? p : 0} 1`;
      });
      if (p >= 1 && !slide.wait && i < slides.length - 1) go(i + 1);
      else raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [i, paused, slide, go, slides.length]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight" || e.key === "ArrowDown") go(i + 1);
      else if (e.key === "ArrowLeft" || e.key === "ArrowUp") go(i - 1);
      else if (e.key === " ") {
        e.preventDefault();
        setPaused((p) => !p);
      } else if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [i, go, onClose]);

  useEffect(() => {
    const prevOverflow = document.documentElement.style.overflow;
    document.documentElement.style.overflow = "hidden";
    return () => {
      document.documentElement.style.overflow = prevOverflow;
    };
  }, []);

  const interactive = (t: EventTarget | null) => (t as HTMLElement | null)?.closest?.("[data-interactive]");

  return (
    <div className="wrapped-story fixed inset-0 z-[600] flex items-center justify-center bg-black">
      <section
        aria-roledescription="story"
        aria-label="Your TECHITHON'27 Wrapped"
        className="wrap-stage relative flex h-dvh w-full max-w-[30rem] flex-col overflow-hidden text-paper select-none sm:h-[min(100dvh-2rem,53rem)] sm:rounded-[2rem]"
        onPointerDown={(e) => {
          if (interactive(e.target)) return;
          held.current = false;
          holdTimer.current = window.setTimeout(() => {
            held.current = true;
            setPaused(true);
          }, 220);
        }}
        onPointerUp={(e) => {
          window.clearTimeout(holdTimer.current);
          if (interactive(e.target)) return;
          if (held.current) {
            setPaused(false);
            return;
          }
          const r = e.currentTarget.getBoundingClientRect();
          go(e.clientX - r.left < r.width * 0.3 ? i - 1 : i + 1);
        }}
        onPointerLeave={() => {
          window.clearTimeout(holdTimer.current);
          if (held.current) setPaused(false);
        }}
        onContextMenu={(e) => e.preventDefault()}
        style={{ background: STAGE_BG }}
      >
        {/* one shader canvas for the whole story; dips and swaps its look per slide */}
        <Aura palette={slide.aura} focus={slide.auraFocus} hidden={!slide.aura} />

        {/* outgoing slide slides up and away */}
        {prev !== null && prev !== i && (
          <div aria-hidden="true" className="wrap-exit pointer-events-none absolute inset-0 flex flex-col">
            {slides[prev].node}
          </div>
        )}

        {/* incoming slide (re-mounts so its entrance animations replay) */}
        <div key={slide.key} role="group" aria-label={`${i + 1} of ${slides.length}: ${slide.label}`} className="wrap-slide wrap-enter relative flex flex-1 flex-col">
          {slide.node}
        </div>

        {/* top chrome */}
        <div className="absolute inset-x-3 top-3 z-20 flex gap-1" aria-hidden="true">
          {slides.map((s, j) => (
            <span key={s.key} className="h-[3px] flex-1 overflow-hidden rounded-full bg-paper/25">
              <span ref={(el) => void (bars.current[j] = el)} className="block h-full origin-left scale-x-0 rounded-full bg-paper" />
            </span>
          ))}
        </div>
        <div className="absolute inset-x-3 top-6 z-20 flex items-center justify-between">
          {/* university logo on a paper chip so the maroon wordmark reads on the dark stage */}
          <span className="inline-flex h-10 items-center rounded-full bg-paper px-3">
            <img src="/atharva/atharva-university-logo.png" alt="Atharva University" className="h-8 w-auto" />
          </span>
          <div className="flex items-center gap-1" data-interactive>
            <button type="button" onClick={() => setPaused((p) => !p)} aria-label={paused ? "Play" : "Pause"} className="grid size-9 place-items-center rounded-full bg-paper/10 text-sm">
              {paused ? "▶" : "❚❚"}
            </button>
            <button type="button" onClick={onClose} aria-label="Close Wrapped" className="grid size-9 place-items-center rounded-full bg-paper/10 text-xl">
              ×
            </button>
          </div>
        </div>

        {/* bottom chrome */}
        {i < shareIndex && (
          <div className="absolute inset-x-4 bottom-4 z-20 flex items-center justify-between" data-interactive>
            <button type="button" onClick={() => go(i + 1)} className="flex flex-col items-center gap-0.5 text-[0.65rem] opacity-80">
              <span className="grid size-9 place-items-center rounded-full bg-paper/15 text-base">↓</span>
              Next
            </button>
            {slide.share && (
              <button type="button" onClick={() => go(shareIndex)} className="share-pill rounded-full bg-paper px-5 py-2.5 text-sm font-bold text-ink">
                Share this story
              </button>
            )}
            <span className="w-9" />
          </div>
        )}

        <p className="sr-only" aria-live="polite">
          {paused ? "Paused" : ""}
        </p>
      </section>

      <button type="button" onClick={() => go(i - 1)} aria-label="Previous slide" className="absolute left-[max(1rem,calc(50%-19rem))] top-1/2 hidden size-12 -translate-y-1/2 place-items-center rounded-full bg-paper text-xl text-ink sm:grid">
        ←
      </button>
      <button type="button" onClick={() => go(i + 1)} aria-label="Next slide" className="absolute right-[max(1rem,calc(50%-19rem))] top-1/2 hidden size-12 -translate-y-1/2 place-items-center rounded-full bg-paper text-xl text-ink sm:grid">
        →
      </button>
    </div>
  );
}
