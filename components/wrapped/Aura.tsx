"use client";

import { Contours } from "./Contours";

/**
 * Glowing backdrop for every Wrapped slide (D-020): our contour rings, drawn thick in Fest Pop
 * colours, blurred, and masked so the centre stays dark for text. Breathes on its own and swells
 * with touch. Wrapped-only exception to the "no gradients/glow" rule.
 */
export function Aura({ palette, focus = "edges" }: { palette: string[]; focus?: "edges" | "top" | "bottom" | "full" }) {
  const mask = {
    edges: "radial-gradient(ellipse 115% 50% at 50% 50%, transparent 46%, #000 84%)",
    top: "linear-gradient(to bottom, #000 0%, #000 14%, transparent 46%)",
    bottom: "linear-gradient(to top, #000 0%, #000 14%, transparent 46%)",
    full: "none",
  }[focus];
  return (
    <div aria-hidden="true" className="aura-in pointer-events-none absolute inset-0 overflow-hidden" style={{ maskImage: mask, WebkitMaskImage: mask }}>
      <Contours
        className="absolute left-1/2 top-1/2 h-[150%] w-[260%] -translate-x-1/2 -translate-y-1/2 opacity-75 blur-[16px] saturate-150"
        palette={palette}
        rings={10}
        stroke={34}
      />
    </div>
  );
}

/** Per-slide colour mixes, all from the Fest Pop palette */
export const AURAS = {
  grape: ["var(--grape)", "var(--sun)", "var(--lilac)", "var(--mint)"],
  sunset: ["var(--tangerine)", "var(--pink)", "var(--sun)", "var(--grape)"],
  mint: ["var(--mint)", "var(--sky)", "var(--grape)", "var(--sun)"],
  candy: ["var(--pink)", "var(--lilac)", "var(--sky)", "var(--tangerine)"],
  ocean: ["var(--sky)", "var(--grape)", "var(--mint)", "var(--pink)"],
  lilac: ["var(--lilac)", "var(--grape)", "var(--pink)", "var(--sky)"],
};
