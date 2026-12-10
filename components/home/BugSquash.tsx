"use client";

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";

/**
 * Bug Squash: a 15-second whack-a-bug that lives on the arcade cabinet's screen.
 * Tap/click a bug, or press 1–9 (numpad layout). Best score stays on this phone only
 * (localStorage, wrapped in try/catch). No server, no personal data.
 */
const ROUND_MS = 15_000;
const CELLS = 9;
const BEST_KEY = "techithon27:bugsquash";

type Phase = "idle" | "play" | "over";
const noop = () => () => {};

const readBest = () => {
  try {
    return Number(localStorage.getItem(BEST_KEY)) || 0;
  } catch {
    return 0;
  }
};

/** Our own little bug: ink body, mint shell, six legs, two antennae */
function Bug({ squashed }: { squashed: boolean }) {
  return (
    <svg viewBox="0 0 64 64" className="size-full" aria-hidden="true">
      {squashed ? (
        <g>
          <path d="M8 34 L20 30 L14 20 L28 26 L32 10 L36 26 L50 20 L44 30 L56 34 L44 38 L50 48 L36 42 L32 56 L28 42 L14 48 L20 38 Z" fill="var(--sun)" stroke="var(--ink)" strokeWidth="3" strokeLinejoin="round" />
          <text x="32" y="38" textAnchor="middle" fontSize="12" fontWeight="900" fill="var(--ink)" fontFamily="var(--font-jetbrains), monospace">+1</text>
        </g>
      ) : (
        <g stroke="var(--ink)" strokeWidth="3" strokeLinecap="round" fill="none">
          <path d="M24 26 L12 20 M22 34 L9 34 M24 42 L12 48 M40 26 L52 20 M42 34 L55 34 M40 42 L52 48" />
          <path d="M27 16 Q22 8 17 9 M37 16 Q42 8 47 9" />
          <ellipse cx="32" cy="36" rx="13" ry="17" fill="var(--mint)" />
          <path d="M32 20 L32 53" />
          <circle cx="32" cy="18" r="7" fill="var(--ink)" />
          <circle cx="29.5" cy="17" r="1.6" fill="var(--paper)" stroke="none" />
          <circle cx="34.5" cy="17" r="1.6" fill="var(--paper)" stroke="none" />
        </g>
      )}
    </svg>
  );
}

export function BugSquash() {
  const [phase, setPhase] = useState<Phase>("idle");
  const [score, setScore] = useState(0);
  // best saved on this phone (read once, no effect) + anything beaten this session
  const stored = useSyncExternalStore(noop, readBest, () => 0);
  const [sessionBest, setSessionBest] = useState(0);
  const best = Math.max(stored, sessionBest);
  const [left, setLeft] = useState(ROUND_MS);
  const [bug, setBug] = useState<number | null>(null);
  const [splat, setSplat] = useState<number | null>(null);
  const [newBest, setNewBest] = useState(false);
  const timers = useRef<number[]>([]);
  const scoreRef = useRef(0);
  const endAt = useRef(0);
  const screen = useRef<HTMLDivElement>(null);

  const clearTimers = () => {
    timers.current.forEach((t) => window.clearTimeout(t));
    timers.current = [];
  };
  useEffect(() => clearTimers, []);

  // spawn the next bug somewhere new; bugs get quicker as the round goes on (schedules itself via a ref)
  const spawnRef = useRef<(prev: number | null) => void>(() => {});
  useEffect(() => {
    spawnRef.current = (prev) => {
      const remaining = endAt.current - performance.now();
      if (remaining <= 0) return;
      let next = Math.floor(Math.random() * CELLS);
      if (next === prev) next = (next + 1 + Math.floor(Math.random() * (CELLS - 1))) % CELLS;
      setBug(next);
      const life = 900 + (remaining / ROUND_MS) * 500; // medium pace: 1400 ms → 900 ms
      timers.current.push(
        window.setTimeout(() => {
          setBug((b) => (b === next ? null : b));
          timers.current.push(window.setTimeout(() => spawnRef.current(next), 260));
        }, life),
      );
    };
  }, []);
  const spawn = useCallback((prev: number | null) => spawnRef.current(prev), []);

  const finish = useCallback(() => {
    clearTimers();
    setBug(null);
    setPhase("over");
    if (screen.current?.contains(document.activeElement) || document.activeElement === screen.current) screen.current?.focus({ preventScroll: true });
    const s = scoreRef.current;
    const prevBest = readBest();
    setNewBest(s > prevBest);
    if (s > prevBest) {
      try {
        localStorage.setItem(BEST_KEY, String(s));
      } catch {
        /* private mode: best just won't persist */
      }
    }
    setSessionBest((b) => Math.max(b, s, prevBest));
  }, []);

  const start = useCallback(() => {
    clearTimers();
    scoreRef.current = 0;
    setScore(0);
    setSplat(null);
    setNewBest(false);
    setPhase("play");
    // the start button disappears, so keep keyboard focus on the screen (keys 1–9 keep working)
    screen.current?.focus({ preventScroll: true });
    endAt.current = performance.now() + ROUND_MS;
    setLeft(ROUND_MS);
    const tick = () => {
      const r = Math.max(0, endAt.current - performance.now());
      setLeft(r);
      if (r <= 0) finish();
      else timers.current.push(window.setTimeout(tick, 100));
    };
    tick();
    timers.current.push(window.setTimeout(() => spawn(null), 400));
  }, [finish, spawn]);

  const hit = useCallback(
    (i: number) => {
      if (phase !== "play" || bug !== i) return;
      scoreRef.current += 1;
      setScore(scoreRef.current);
      setBug(null);
      setSplat(i);
      timers.current.push(window.setTimeout(() => setSplat((s) => (s === i ? null : s)), 260));
      timers.current.push(window.setTimeout(() => spawn(i), 280));
    },
    [phase, bug, spawn],
  );

  // keyboard: 1–9 like a numpad (7 8 9 on top), Enter/Space to start
  const onKey = (e: React.KeyboardEvent) => {
    if (phase !== "play" && (e.key === "Enter" || e.key === " ")) {
      e.preventDefault();
      start();
      return;
    }
    const n = Number(e.key);
    if (phase === "play" && n >= 1 && n <= 9) {
      e.preventDefault();
      const row = 2 - Math.floor((n - 1) / 3);
      hit(row * 3 + ((n - 1) % 3));
    }
  };

  const secs = Math.ceil(left / 1000);

  return (
    <div
      ref={screen}
      tabIndex={-1}
      className="bug-squash relative flex size-full flex-col bg-[#17131c] p-[5%] font-mono text-mint uppercase outline-none select-none"
      onKeyDown={onKey}
      data-interactive
    >
      <div className="flex items-center justify-between text-[0.7rem] font-bold tracking-wider">
        <span>Score {String(score).padStart(2, "0")}</span>
        <span className="text-sun">Best {String(best).padStart(2, "0")}</span>
      </div>
      <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-paper/15" aria-hidden="true">
        <div className="h-full rounded-full bg-pink" style={{ width: `${phase === "play" ? (left / ROUND_MS) * 100 : phase === "over" ? 0 : 100}%` }} />
      </div>

      {phase === "play" ? (
        <div className="mt-2 grid flex-1 grid-cols-3 gap-1.5" role="group" aria-label={`Bug Squash, ${secs} seconds left, score ${score}`}>
          {Array.from({ length: CELLS }, (_, i) => (
            <button
              key={i}
              type="button"
              aria-label={bug === i ? `Bug in hole ${i + 1}, squash it` : `Empty hole ${i + 1}`}
              onPointerDown={(e) => {
                e.preventDefault();
                hit(i);
              }}
              className="relative grid place-items-center rounded-[0.6rem] border-2 border-paper/20 bg-paper/5"
            >
              <span className={`bug-pop absolute inset-[8%] ${bug === i || splat === i ? "is-up" : ""}`}>
                {(bug === i || splat === i) && <Bug squashed={splat === i} />}
              </span>
            </button>
          ))}
        </div>
      ) : (
        <button
          type="button"
          onClick={start}
          className="mt-2 flex flex-1 flex-col items-center justify-center gap-2 rounded-[0.6rem] text-center"
          aria-label={phase === "over" ? `Game over, score ${score}. Play again` : "Start Bug Squash"}
        >
          {phase === "idle" ? (
            <>
              <span className="w-12">
                <Bug squashed={false} />
              </span>
              <span className="text-[1.05rem] leading-tight font-black text-paper">Bug Squash</span>
              <span className="text-[0.6rem] text-paper/70 normal-case">Squash as many as you can in 15 s</span>
              <span className="blink mt-1 text-[0.8rem] font-bold text-sun">Tap to play</span>
            </>
          ) : (
            <>
              <span className="text-[0.7rem] text-paper/70">Game over</span>
              <span className="text-[2.4rem] leading-none font-black text-sun">{score}</span>
              <span className="text-[0.7rem] font-bold">{newBest ? "New best!" : `Best ${best}`}</span>
              <span className="blink mt-1 text-[0.75rem] font-bold text-paper">Tap to play again</span>
            </>
          )}
        </button>
      )}
      <p className="sr-only" aria-live="polite">
        {phase === "over" ? `Game over. You squashed ${score} bugs.${newBest ? " New best!" : ""}` : ""}
      </p>
    </div>
  );
}
