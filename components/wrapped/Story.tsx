"use client";

import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { Aura, STAGE_BG, type AuraFocus } from "./Aura";
import { slideToStory } from "./slideImage";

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
  /** "Reveal" slides show the white "Share this story" pill: it shares an image of THIS slide (D-047). */
  share?: boolean;
};

const EXIT_MS = 420;

/**
 * Wrapped-style player (measured from Spotify Wrapped 2026): charcoal stage, per-slide thermal
 * aura, old slide slides up and away while the new one rises in, progress on top,
 * "Next ↓" bottom-left and "Share this story" on reveals. Tap right/left, hold to pause, arrows.
 */
type Sheet = { state: "busy" } | { state: "ready"; file: File; url: string } | { state: "error" };

export function Story({ slides, onClose, shareName = "wrapped", demo }: { slides: Slide[]; onClose: () => void; shareName?: string; demo?: boolean }) {
  const [i, setI] = useState(0);
  const [prev, setPrev] = useState<number | null>(null);
  const [paused, setPaused] = useState(false);
  const bars = useRef<(HTMLSpanElement | null)[]>([]);
  const elapsed = useRef(0);
  const holdTimer = useRef<number | undefined>(undefined);
  const held = useRef(false);
  const slide = slides[i];
  const slideEl = useRef<HTMLDivElement>(null);
  const [sheet, setSheet] = useState<Sheet | null>(null);
  const [sheetMsg, setSheetMsg] = useState("");
  const [progress, setProgress] = useState(0);
  const stopped = paused || sheet !== null;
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
      if (!stopped && !slide.wait) elapsed.current += dt;
      const p = slide.wait ? 1 : Math.min(elapsed.current / dur, 1);
      bars.current.forEach((b, j) => {
        if (b) b.style.scale = `${j < i ? 1 : j === i ? p : 0} 1`;
      });
      if (p >= 1 && !slide.wait && i < slides.length - 1) go(i + 1);
      else raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [i, stopped, slide, go, slides.length]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (sheet) {
        if (e.key === "Escape") closeSheet();
        return;
      }
      if (e.key === "ArrowRight" || e.key === "ArrowDown") go(i + 1);
      else if (e.key === "ArrowLeft" || e.key === "ArrowUp") go(i - 1);
      else if (e.key === " ") {
        e.preventDefault();
        setPaused((p) => !p);
      } else if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [i, go, onClose, sheet]);

  useEffect(() => {
    const prevOverflow = document.documentElement.style.overflow;
    document.documentElement.style.overflow = "hidden";
    return () => {
      document.documentElement.style.overflow = prevOverflow;
    };
  }, []);

  // D-047: "Share this story" makes an image of the slide on screen, then offers Share / Download.
  // Sharing is a second tap on purpose: phones (iOS above all) only open the share menu straight
  // after a tap, and building the image takes a moment.
  const openSheet = async () => {
    if (!slideEl.current) return;
    setSheetMsg("");
    setProgress(0);
    setSheet({ state: "busy" });
    try {
      const file = await slideToStory(slideEl.current, {
        aura: slide.aura,
        focus: slide.auraFocus,
        name: `techithon27-${shareName}-${slide.key}`,
        demo,
        onProgress: setProgress,
      });
      setSheet({ state: "ready", file, url: URL.createObjectURL(file) });
    } catch {
      setSheet({ state: "error" });
    }
  };
  function closeSheet() {
    setSheet((s) => {
      if (s?.state === "ready") URL.revokeObjectURL(s.url);
      return null;
    });
  }
  const download = (file: File, url: string) => {
    const a = document.createElement("a");
    a.href = url;
    a.download = file.name;
    a.click();
    setSheetMsg("Saved. Post it to your story!");
  };
  const shareFile = async (file: File, url: string) => {
    if (navigator.canShare?.({ files: [file] })) {
      try {
        await navigator.share({ files: [file], title: "My TECHITHON'27 Wrapped" });
        setSheetMsg("Shared!");
      } catch (e) {
        if ((e as Error).name !== "AbortError") download(file, url);
      }
    } else download(file, url);
  };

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
        <div ref={slideEl} key={slide.key} role="group" aria-label={`${i + 1} of ${slides.length}: ${slide.label}`} className="wrap-slide wrap-enter relative flex flex-1 flex-col">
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
              <button type="button" onClick={openSheet} className="share-pill rounded-full bg-paper px-5 py-2.5 text-sm font-bold text-ink">
                Share this story
              </button>
            )}
            <span className="w-9" />
          </div>
        )}

        {/* share sheet for the current slide (D-047) */}
        {sheet && (
          <div data-interactive className="absolute inset-0 z-30 flex flex-col items-center justify-end bg-black/70 p-4 pb-6" role="dialog" aria-modal="true" aria-label="Share this slide">
            <div className="flex w-full max-w-xs flex-col items-center gap-3 rounded-[1.6rem] bg-paper p-4 text-ink">
              <p className="text-sm font-bold">Share this slide</p>
              <div className="grid aspect-[9/16] w-36 place-items-center overflow-hidden rounded-xl bg-ink">
                {sheet.state === "ready" ? (
                  sheet.file.type.startsWith("video/") ? (
                    <video src={sheet.url} autoPlay muted loop playsInline aria-label={`Story video of ${slide.label}`} className="size-full object-cover" />
                  ) : (
                    <img src={sheet.url} alt={`Story image of ${slide.label}`} className="size-full object-cover" />
                  )
                ) : (
                  <p className="px-3 text-center text-xs text-paper/80">
                    {sheet.state === "busy" ? `Making your story… ${Math.round(progress * 100)}%` : "Couldn't make your story. Try again."}
                  </p>
                )}
              </div>
              {sheet.state === "ready" && (
                <>
                  <button type="button" onClick={() => shareFile(sheet.file, sheet.url)} className="w-full rounded-full bg-ink px-5 py-2.5 text-sm font-bold text-paper">
                    Share to story
                  </button>
                  <button type="button" onClick={() => download(sheet.file, sheet.url)} className="w-full rounded-full border-2 border-ink px-5 py-2 text-sm font-bold">
                    Download
                  </button>
                </>
              )}
              {sheet.state === "error" && (
                <button type="button" onClick={openSheet} className="w-full rounded-full bg-ink px-5 py-2.5 text-sm font-bold text-paper">
                  Try again
                </button>
              )}
              <button type="button" onClick={closeSheet} className="text-sm underline underline-offset-4">
                Back to the story
              </button>
              {sheetMsg && (
                <p role="status" className="text-xs">
                  {sheetMsg}
                </p>
              )}
            </div>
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
