"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

/** Our own flat sticker drawings (no emoji images, no third-party art). */
export function HeartEyes({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 120 110" className={className} aria-hidden="true">
      <path d="M60 104 C20 76 4 52 8 30 C12 8 40 2 60 24 C80 2 108 8 112 30 C116 52 100 76 60 104Z" fill="var(--pink)" />
      <ellipse cx="42" cy="44" rx="13" ry="15" fill="var(--paper)" />
      <ellipse cx="78" cy="44" rx="13" ry="15" fill="var(--paper)" />
      <path d="M42 29 A13 15 0 0 1 42 59 Z" fill="var(--ink)" />
      <path d="M78 29 A13 15 0 0 1 78 59 Z" fill="var(--ink)" />
      <path d="M50 72 Q60 80 70 72" stroke="var(--ink)" strokeWidth="4" fill="none" strokeLinecap="round" />
    </svg>
  );
}

export function Trophy({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 120 130" className={className} aria-hidden="true">
      <path d="M30 14 H90 V48 C90 70 76 82 60 82 C44 82 30 70 30 48Z" fill="var(--marigold)" />
      <path d="M30 24 H12 C12 48 22 58 34 58" stroke="var(--marigold)" strokeWidth="8" fill="none" />
      <path d="M90 24 H108 C108 48 98 58 86 58" stroke="var(--marigold)" strokeWidth="8" fill="none" />
      <rect x="52" y="80" width="16" height="20" fill="var(--tangerine)" />
      <rect x="34" y="98" width="52" height="18" rx="5" fill="var(--grape)" />
      <path d="M44 24 V50" stroke="var(--butter)" strokeWidth="7" strokeLinecap="round" />
    </svg>
  );
}

export function Popper({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 140 140" className={className} aria-hidden="true">
      <path d="M20 124 L52 40 L102 90Z" fill="var(--grape)" />
      <path d="M34 88 L74 62 M28 106 L88 76" stroke="var(--sun)" strokeWidth="8" />
      <circle cx="96" cy="26" r="7" fill="var(--pink)" />
      <rect x="112" y="48" width="12" height="12" rx="2" fill="var(--sky)" transform="rotate(20 118 54)" />
      <circle cx="70" cy="14" r="5" fill="var(--mint)" />
      <path d="M84 50 Q100 40 108 20" stroke="var(--tangerine)" strokeWidth="5" fill="none" strokeLinecap="round" />
      <path d="M100 70 Q118 66 130 76" stroke="var(--pink)" strokeWidth="5" fill="none" strokeLinecap="round" />
    </svg>
  );
}

export function Sparkle({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 100 100" className={className} aria-hidden="true">
      <path d="M50 0 C54 34 66 46 100 50 C66 54 54 66 50 100 C46 66 34 54 0 50 C34 46 46 34 50 0Z" fill="var(--sun)" />
    </svg>
  );
}

/** Wrap a section's stickers: they fly in from off-screen when the section arrives. */
export function StickerLayer({ children }: { children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    gsap.registerPlugin(ScrollTrigger);
    const mm = gsap.matchMedia(el);
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      gsap.from(el.children, {
        x: (i: number) => (i % 2 ? 400 : -400),
        y: -300,
        rotate: (i: number) => (i % 2 ? 160 : -160),
        scale: 0.3,
        duration: 1.2,
        ease: "back.out(1.4)",
        stagger: 0.12,
        scrollTrigger: { trigger: el.parentElement, start: "top 70%", once: true },
      });
    });
    return () => mm.revert();
  }, []);
  return (
    <div ref={ref} aria-hidden="true" className="pointer-events-none absolute inset-0 z-10">
      {children}
    </div>
  );
}
