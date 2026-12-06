"use client";

import { useEffect, useRef } from "react";

const INTERACTIVE = "a, button, summary, label, select, [role=button], [data-cursor=hand], .cursor-pointer, .cursor-grab, .cursor-grabbing";
const TEXT = "input, textarea, [contenteditable=true]";

/** Torn ends for a tape strip: a rectangle path with slightly ragged short edges. */
function strip(x: number, y: number, w: number, h: number) {
  const j = (n: number) => (n % 2 ? 0.9 : -0.7);
  const top = Array.from({ length: 4 }, (_, i) => `${(x + (w * (i + 1)) / 5).toFixed(1)},${(y + j(i)).toFixed(1)}`).join(" L");
  const bot = Array.from({ length: 4 }, (_, i) => `${(x + w - (w * (i + 1)) / 5).toFixed(1)},${(y + h + j(i + 1)).toFixed(1)}`).join(" L");
  return `M${x},${y} L${top} L${x + w},${y} L${x + w},${y + h} L${bot} L${x},${y + h} Z`;
}

type Piece = { d: string; t: string };

// Arrow: a torn triangle of tape for the head (tip at 11.2,12 = hotspot) + one strip for the shaft
const ARROW: Piece[] = [
  {
    d: "M11.2,12 L23.5,39.5 L25.2,37.6 L27.4,38.4 L29.2,35.8 L31.6,35.6 L33.3,33 L35.7,32.4 L37.4,29.8 L39.8,28.6 L40.6,26.4 Z",
    t: "",
  },
  { d: strip(0, -4.4, 20, 8.8), t: "translate(27.5 29.5) rotate(47)" },
];

// Pointing hand from strips: index finger, three folded fingers, thumb, palm
const HAND: Piece[] = [
  { d: strip(0, -4.2, 22, 8.4), t: "translate(16 6) rotate(90)" },
  { d: strip(0, -4, 12, 8), t: "translate(24 19) rotate(90)" },
  { d: strip(0, -4, 11, 8), t: "translate(31.5 21) rotate(90)" },
  { d: strip(0, -3.8, 9, 7.6), t: "translate(38.5 24) rotate(90)" },
  { d: strip(0, -4, 15, 8), t: "translate(4 31) rotate(28)" },
  { d: strip(0, -9, 27, 18), t: "translate(14 37) rotate(-4)" },
];

function TapeShape({ pieces, className }: { pieces: Piece[]; className: string }) {
  return (
    <svg viewBox="0 0 48 52" className={className} aria-hidden="true">
      {/* thin ink rim so it reads on light backgrounds, then the white sticker edge */}
      <g fill="var(--ink)" stroke="var(--ink)" strokeWidth="8.5" strokeLinejoin="round">
        {pieces.map((p, i) => (
          <path key={i} d={p.d} transform={p.t} />
        ))}
      </g>
      <g fill="var(--paper)" stroke="var(--paper)" strokeWidth="5.5" strokeLinejoin="round">
        {pieces.map((p, i) => (
          <path key={i} d={p.d} transform={p.t} />
        ))}
      </g>
      {/* tape */}
      {pieces.map((p, i) => (
        <g key={i} transform={p.t}>
          <path d={p.d} fill="var(--tape)" stroke="var(--tape-edge)" strokeWidth="0.6" />
          <path d={p.d} fill="none" stroke="var(--paper)" strokeOpacity="0.35" strokeWidth="0.5" strokeDasharray="1.5 3" transform="scale(0.94) translate(0.6 0.2)" />
        </g>
      ))}
    </svg>
  );
}

/**
 * Custom cursor matched to the reference (sweet-tape.com): a masking-tape arrow sticker, tilted 7°,
 * pinned exactly to the pointer (no lag); over anything clickable it swaps to a tape pointing-hand
 * at 1.08× and −1°; pressing squishes it to 0.97×. Soft drop shadow. Mouse/pen only;
 * text fields keep the native I-beam; touch and reduced-motion users keep the system cursor.
 */
export function Cursor() {
  const el = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const fine = window.matchMedia("(pointer: fine)").matches;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const c = el.current;
    if (!fine || reduce || !c) return;
    document.documentElement.classList.add("has-cursor");

    let x = -100, y = -100;
    let mode: "arrow" | "hand" | "hidden" = "hidden"; // hidden until the first pointer move
    let pressed = false;

    const paint = () => {
      const rot = mode === "hand" ? -1 : 7;
      const s = (mode === "hand" ? 1.08 : 1) * (pressed ? 0.97 : 1);
      c.style.transform = `translate(${x}px, ${y}px) rotate(${rot}deg) scale(${s})`;
      c.dataset.mode = mode;
    };
    const onMove = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      x = e.clientX;
      y = e.clientY;
      const t = e.target as Element | null;
      mode = t?.closest(TEXT) ? "hidden" : t?.closest(INTERACTIVE) ? "hand" : "arrow";
      paint();
    };
    const onDown = () => { pressed = true; paint(); };
    const onUp = () => { pressed = false; paint(); };
    const onLeave = () => { mode = "hidden"; paint(); };

    // Modal <dialog>s render in the browser's top layer, above every z-index. Move the cursor into the
    // open modal so it stays visible on top of pop-ups, and back home when it closes.
    const home = c.parentElement;
    const rehome = () => {
      let modal: Element | null = null;
      try {
        modal = document.querySelector("dialog:modal");
      } catch {
        modal = document.querySelector("dialog[open]"); // older browsers without :modal
      }
      const target = modal ?? home;
      if (target && c.parentElement !== target) target.appendChild(c);
    };
    const watch = new MutationObserver(rehome);
    watch.observe(document.body, { subtree: true, attributes: true, attributeFilter: ["open"], childList: true });

    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerdown", onDown);
    window.addEventListener("pointerup", onUp);
    document.addEventListener("pointerleave", onLeave);
    return () => {
      watch.disconnect();
      if (home && c.parentElement !== home) home.appendChild(c);
      document.documentElement.classList.remove("has-cursor");
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointerup", onUp);
      document.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  return (
    <div ref={el} data-mode="hidden" aria-hidden="true" className="site-cursor" style={{ transform: "translate(-200px, -200px)" }}>
      <TapeShape pieces={ARROW} className="site-cursor__arrow" />
      <TapeShape pieces={HAND} className="site-cursor__hand" />
    </div>
  );
}
