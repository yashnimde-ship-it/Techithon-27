"use client";

import { useEffect, useRef } from "react";

const INTERACTIVE = "a, button, summary, label, select, [role=button], [data-cursor=hand], .cursor-pointer, .cursor-grab, .cursor-grabbing";
const TEXT = "input, textarea, [contenteditable=true]";

/**
 * Custom cursor (reference: sweet-tape.com): a drawn arrow that leans with your motion, swapping to a
 * pointing hand (slightly larger) over anything clickable and squishing on press. Mouse/pen only;
 * text fields keep the native I-beam; off for touch and reduced motion.
 */
export function Cursor() {
  const el = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const fine = window.matchMedia("(pointer: fine)").matches;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const c = el.current;
    if (!fine || reduce || !c) return;
    document.documentElement.classList.add("has-cursor");

    let x = -100, y = -100, tx = -100, ty = -100, tilt = 0, raf = 0;
    let mode: "arrow" | "hand" | "hidden" = "arrow";
    let pressed = false;

    const setMode = (m: typeof mode) => {
      if (m === mode) return;
      mode = m;
      c.dataset.mode = m;
    };
    const onMove = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      tx = e.clientX;
      ty = e.clientY;
      const t = e.target as Element | null;
      setMode(t?.closest(TEXT) ? "hidden" : t?.closest(INTERACTIVE) ? "hand" : "arrow");
    };
    const onDown = () => (pressed = true);
    const onUp = () => (pressed = false);
    const onLeave = () => setMode("hidden");

    const tick = () => {
      const dx = tx - x;
      x += dx * 0.45;
      y += (ty - y) * 0.45;
      tilt += (Math.max(-18, Math.min(18, dx * 0.6)) + 7 - tilt) * 0.2; // rests at ~7°, leans with motion
      const s = (mode === "hand" ? 1.08 : 1) * (pressed ? 0.88 : 1);
      c.style.transform = `translate(${x}px, ${y}px) rotate(${mode === "hand" ? tilt - 4 : tilt}deg) scale(${s})`;
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerdown", onDown);
    window.addEventListener("pointerup", onUp);
    document.addEventListener("pointerleave", onLeave);
    return () => {
      cancelAnimationFrame(raf);
      document.documentElement.classList.remove("has-cursor");
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointerup", onUp);
      document.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  return (
    <div ref={el} data-mode="arrow" aria-hidden="true" className="site-cursor">
      {/* Arrow */}
      <svg viewBox="0 0 48 52" className="site-cursor__arrow">
        <path d="M6 4 L6 40 L15 31 L22 47 L30 43.5 L23 28 L36 28 Z" fill="var(--paper)" stroke="var(--ink)" strokeWidth="3.5" strokeLinejoin="round" />
        <path d="M10 12 L10 32" stroke="var(--sun)" strokeWidth="3" strokeLinecap="round" />
      </svg>
      {/* Pointing hand */}
      <svg viewBox="0 0 48 52" className="site-cursor__hand">
        <path
          d="M17 24 V8 a4 4 0 0 1 8 0 V21 l1-1 a4 4 0 0 1 7 3 l1-1 a4 4 0 0 1 7 3 v2 a4 4 0 0 1 4 4 V38 c0 6-5 11-11 11 H24 c-4 0-7-2-9-5 L6 32 a4 4 0 0 1 6-5 Z"
          fill="var(--paper)"
          stroke="var(--ink)"
          strokeWidth="3.2"
          strokeLinejoin="round"
        />
        <path d="M25 22 V30 M32 24 V30 M39 27 V31" stroke="var(--ink)" strokeWidth="2.4" strokeLinecap="round" />
      </svg>
    </div>
  );
}
