"use client";

import { useEffect, useRef } from "react";

/**
 * Contour rings: concentric wobbly loops like a topographic map (our take on Wrapped 2026's
 * contour graphics). They breathe on their own and swell with pointer movement ("moves with
 * your finger"). Pure SVG, drawn by us. Static when reduced motion is on.
 */
export function Contours({
  rings = 9,
  colour = "var(--sun)",
  palette,
  stroke = 3,
  className = "",
  energyOnTap = true,
}: {
  rings?: number;
  colour?: string;
  /** Multi-colour rings (Wrapped auras): ring i uses palette[i % n] */
  palette?: string[];
  stroke?: number;
  className?: string;
  energyOnTap?: boolean;
}) {
  const g = useRef<SVGGElement>(null);

  useEffect(() => {
    const group = g.current;
    if (!group) return;
    const paths = [...group.querySelectorAll("path")];
    const STEPS = 72;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let energy = 0.35;
    let px = 0.5;
    let py = 0.5;
    let raf = 0;
    const seeds = paths.map((_, i) => [1.3 + i * 0.37, 2.1 + i * 0.23, i * 1.7]);

    const draw = (t: number) => {
      paths.forEach((p, i) => {
        const base = 60 + i * 52;
        const amp = (6 + i * 2.2) * (0.6 + energy);
        const [a, b, ph] = seeds[i];
        let d = "";
        for (let s = 0; s <= STEPS; s++) {
          const th = (s / STEPS) * Math.PI * 2;
          // pull the rings toward the pointer a little
          const lean = 14 * energy * Math.cos(th - Math.atan2(py - 0.5, px - 0.5));
          const r =
            base +
            amp * Math.sin(3 * th + t * 0.0006 * a + ph) +
            amp * 0.6 * Math.sin(5 * th - t * 0.0004 * b + ph * 2) +
            lean;
          const x = 500 + r * Math.cos(th);
          const y = 500 + r * Math.sin(th);
          d += `${s ? "L" : "M"}${x.toFixed(1)} ${y.toFixed(1)}`;
        }
        p.setAttribute("d", d + "Z");
      });
    };

    if (reduce) {
      draw(0);
      return;
    }
    const loop = (t: number) => {
      energy += (0.35 - energy) * 0.03; // settle back
      draw(t);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);

    const svg = group.ownerSVGElement!;
    let last = { x: 0, y: 0 };
    const onMove = (e: PointerEvent) => {
      const r = svg.getBoundingClientRect();
      px = (e.clientX - r.left) / r.width;
      py = (e.clientY - r.top) / r.height;
      const v = Math.hypot(e.clientX - last.x, e.clientY - last.y);
      last = { x: e.clientX, y: e.clientY };
      energy = Math.min(1.6, energy + v * 0.004);
    };
    const onDown = () => {
      if (energyOnTap) energy = Math.min(1.8, energy + 0.8);
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerdown", onDown, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerdown", onDown);
    };
  }, [energyOnTap]);

  return (
    <svg viewBox="0 0 1000 1000" aria-hidden="true" className={`pointer-events-none ${className}`} preserveAspectRatio="xMidYMid slice">
      <g ref={g} fill="none" stroke={colour} strokeWidth={stroke} strokeLinejoin="round">
        {Array.from({ length: rings }, (_, i) => (
          <path key={i} stroke={palette ? palette[i % palette.length] : undefined} opacity={palette ? 1 : 1 - i * (0.6 / rings)} />
        ))}
      </g>
    </svg>
  );
}
