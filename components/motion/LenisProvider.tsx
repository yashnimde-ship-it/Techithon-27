"use client";

import { useEffect } from "react";
import Lenis from "lenis";

/** Smooth scroll for the whole site. Disabled when the user prefers reduced motion. */
export function LenisProvider() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const lenis = new Lenis({ autoRaf: true, lerp: 0.12 });
    return () => lenis.destroy();
  }, []);
  return null;
}
