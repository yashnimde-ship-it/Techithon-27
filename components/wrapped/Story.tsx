"use client";

import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";

export type Slide = {
  key: string;
  bg: string; // Tailwind bg-* class
  fg?: string; // Tailwind text-* class
  seconds?: number; // auto-advance time; default 7
  /** Interactive slides (card pack, share) wait for the viewer instead of auto-advancing. */
  wait?: boolean;
  label: string; // screen-reader name for the slide
  node: ReactNode;
};

/**
 * Wrapped-style story player: progress bars on top, tap right/left to move, hold to pause,
 * arrow keys + space on desktop. Elements marked [data-interactive] get their own taps.
 */
export function Story({ slides, onClose }: { slides: Slide[]; onClose: () => void }) {
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);
  const bars = useRef<(HTMLSpanElement | null)[]>([]);
  const elapsed = useRef(0);
  const holdTimer = useRef<number | undefined>(undefined);
  const held = useRef(false);
  const slide = slides[i];

  const go = useCallback(
    (n: number) => {
      if (n < 0) n = 0;
      if (n >= slides.length) return; // stay on the last slide (share card)
      elapsed.current = 0;
      setI(n);
    },
    [slides.length],
  );

  // Progress + auto-advance (one rAF loop; bars are written directly, no re-render per frame)
  useEffect(() => {
    let raf = 0;
    let last = performance.now();
    const dur = (slide.seconds ?? 7) * 1000;
    const tick = (now: number) => {
      const dt = now - last;
      last = now;
      if (!paused && !slide.wait) elapsed.current += dt;
      const p = slide.wait ? 1 : Math.min(elapsed.current / dur, 1);
      bars.current.forEach((b, j) => {
        if (b) b.style.transform = `scaleX(${j < i ? 1 : j === i ? p : 0})`;
      });
      if (p >= 1 && !slide.wait) go(i + 1);
      else raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [i, paused, slide, go]);

  // Keyboard
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") go(i + 1);
      else if (e.key === "ArrowLeft") go(i - 1);
      else if (e.key === " ") {
        e.preventDefault();
        setPaused((p) => !p);
      } else if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [i, go, onClose]);

  // Lock page scroll while the story is open
  useEffect(() => {
    const prev = document.documentElement.style.overflow;
    document.documentElement.style.overflow = "hidden";
    return () => {
      document.documentElement.style.overflow = prev;
    };
  }, []);

  const interactive = (t: EventTarget | null) => (t as HTMLElement | null)?.closest?.("[data-interactive]");

  return (
    <div className="wrapped-story fixed inset-0 z-[600] flex items-center justify-center bg-ink">
      <section
        aria-roledescription="story"
        aria-label="Your TECHITHON'27 Wrapped"
        className={`relative flex h-dvh w-full max-w-[30rem] flex-col overflow-hidden select-none sm:h-[min(100dvh-2rem,53rem)] sm:rounded-[2rem] ${slide.bg} ${slide.fg ?? "text-ink"}`}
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
      >
        {/* progress */}
        <div className="absolute inset-x-3 top-3 z-20 flex gap-1" aria-hidden="true">
          {slides.map((s, j) => (
            <span key={s.key} className="h-1 flex-1 overflow-hidden rounded-full bg-current/25">
              <span ref={(el) => void (bars.current[j] = el)} className="block h-full origin-left scale-x-0 rounded-full bg-current" />
            </span>
          ))}
        </div>
        <div className="absolute inset-x-3 top-6 z-20 flex items-center justify-between">
          <span className="mono-sm uppercase opacity-80">Techithon&apos;27 · Wrapped</span>
          <div className="flex items-center gap-1" data-interactive>
            <button
              type="button"
              onClick={() => setPaused((p) => !p)}
              aria-label={paused ? "Play" : "Pause"}
              className="grid size-9 place-items-center rounded-full text-lg"
            >
              {paused ? "▶" : "❚❚"}
            </button>
            <button type="button" onClick={onClose} aria-label="Close Wrapped" className="grid size-9 place-items-center rounded-full text-2xl">
              ×
            </button>
          </div>
        </div>

        {/* the slide (re-mounts on change so its entrance animations replay) */}
        <div key={slide.key} role="group" aria-label={`${i + 1} of ${slides.length}: ${slide.label}`} className="wrap-slide relative flex flex-1 flex-col">
          {slide.node}
        </div>

        <p className="sr-only" aria-live="polite">
          {paused ? "Paused" : ""}
        </p>
      </section>

      {/* desktop arrows outside the phone frame */}
      <button
        type="button"
        onClick={() => go(i - 1)}
        aria-label="Previous slide"
        className="absolute left-[max(1rem,calc(50%-19rem))] top-1/2 hidden size-12 -translate-y-1/2 place-items-center rounded-full bg-paper text-xl text-ink sm:grid"
      >
        ←
      </button>
      <button
        type="button"
        onClick={() => go(i + 1)}
        aria-label="Next slide"
        className="absolute right-[max(1rem,calc(50%-19rem))] top-1/2 hidden size-12 -translate-y-1/2 place-items-center rounded-full bg-paper text-xl text-ink sm:grid"
      >
        →
      </button>
    </div>
  );
}
