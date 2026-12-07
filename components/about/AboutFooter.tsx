"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { Badge } from "@/components/home/Badge";
import { CharReveal } from "./CharReveal";
import { EventDisc } from "./EventDisc";
import { LINEUP } from "@/lib/home/content";
import { t, v } from "./u";

const RINGS = ["var(--sky)", "var(--lilac)", "var(--sun)", "var(--mint)", "var(--pink)", "var(--tangerine)"];

/** Official Atharva University profiles (Instagram confirmed by the team; LinkedIn, YouTube and X from the atharvauniversity.org footer, 7 Dec 2026). */
const SOCIALS = [
  { name: "Instagram", href: "https://www.instagram.com/atharva_university_mumbai/", icon: "instagram" },
  { name: "LinkedIn", href: "https://www.linkedin.com/company/atharva-university", icon: "linkedin" },
  { name: "YouTube", href: "https://www.youtube.com/@AtharvaUniversityMumbai", icon: "youtube" },
  { name: "X", href: "https://x.com/Uni_atharva", icon: "x" },
] as const;

type Ball = { el: HTMLElement; x: number; y: number; vx: number; vy: number; r: number; a: number; va: number };

/**
 * Deep footer: nav words assemble, badge, giant two-line headline, and a tiny physics sim —
 * the event discs fall in, bounce, pile up, and can be grabbed and thrown (reference: footer balls).
 */
export function AboutFooter() {
  const area = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const box = area.current;
    if (!box) return;
    const els = Array.from(box.querySelectorAll<HTMLElement>("[data-ball]"));
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let W = box.clientWidth;
    let H = box.clientHeight;
    const balls: Ball[] = els.map((el, i) => {
      const r = el.offsetWidth / 2;
      return { el, r, x: ((i + 0.5) / els.length) * W, y: reduce ? H - r - (i % 2) * r : -r * 2 - i * r * 1.2, vx: (i % 2 ? 1 : -1) * 1.5, vy: 0, a: i * 40, va: 0 };
    });
    const draw = () => balls.forEach((b) => (b.el.style.transform = `translate(${b.x - b.r}px, ${b.y - b.r}px) rotate(${b.a}deg)`));
    draw();
    if (reduce) return;

    let running = false;
    let raf = 0;
    let drag: { b: Ball; px: number; py: number; lx: number; ly: number; t: number; moved: number } | null = null;

    const step = () => {
      const G = 0.6;
      for (const b of balls) {
        if (drag?.b === b) continue;
        b.vy += G;
        b.x += b.vx;
        b.y += b.vy;
        b.a += b.vx * 1.2;
        if (b.y + b.r > H) { b.y = H - b.r; b.vy *= -0.45; b.vx *= 0.96; }
        if (b.x - b.r < 0) { b.x = b.r; b.vx *= -0.6; }
        if (b.x + b.r > W) { b.x = W - b.r; b.vx *= -0.6; }
      }
      // circle–circle collisions (a few relaxation passes)
      for (let k = 0; k < 3; k++) {
        for (let i = 0; i < balls.length; i++)
          for (let j = i + 1; j < balls.length; j++) {
            const p = balls[i], q = balls[j];
            const dx = q.x - p.x, dy = q.y - p.y;
            const d = Math.hypot(dx, dy) || 0.01;
            const overlap = p.r + q.r - d;
            if (overlap > 0) {
              const nx = dx / d, ny = dy / d;
              const pf = drag?.b === p ? 0 : drag?.b === q ? 1 : 0.5;
              p.x -= nx * overlap * pf; p.y -= ny * overlap * pf;
              q.x += nx * overlap * (1 - pf); q.y += ny * overlap * (1 - pf);
              const rel = (q.vx - p.vx) * nx + (q.vy - p.vy) * ny;
              if (rel < 0) {
                const imp = -rel * 0.75;
                p.vx -= imp * nx; p.vy -= imp * ny; q.vx += imp * nx; q.vy += imp * ny;
              }
            }
          }
      }
      draw();
      raf = requestAnimationFrame(step);
    };

    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting && !running) { running = true; raf = requestAnimationFrame(step); }
      if (!e.isIntersecting && running) { running = false; cancelAnimationFrame(raf); }
    }, { threshold: 0.2 });
    io.observe(box);

    const local = (e: PointerEvent) => { const r = box.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };
    const down = (e: PointerEvent) => {
      const p = local(e);
      const b = balls.find((b) => Math.hypot(b.x - p.x, b.y - p.y) < b.r);
      if (!b) return;
      drag = { b, px: p.x, py: p.y, lx: p.x, ly: p.y, t: performance.now(), moved: 0 };
      box.setPointerCapture(e.pointerId);
      e.preventDefault();
    };
    const move = (e: PointerEvent) => {
      if (!drag) return;
      const p = local(e);
      drag.moved = Math.max(drag.moved, Math.hypot(p.x - drag.px, p.y - drag.py));
      drag.b.vx = p.x - drag.lx; drag.b.vy = p.y - drag.ly;
      drag.b.x = p.x; drag.b.y = p.y;
      drag.lx = p.x; drag.ly = p.y;
    };
    // Reference behaviour: a quick tap on a social disc opens the profile; a drag throws it
    const up = () => {
      const href = drag?.b.el.getAttribute("href");
      if (drag && href && drag.moved < 8 && performance.now() - drag.t < 450) window.open(href, "_blank", "noopener,noreferrer");
      drag = null;
    };
    const resize = () => { W = box.clientWidth; H = box.clientHeight; };
    box.addEventListener("pointerdown", down);
    box.addEventListener("pointermove", move);
    box.addEventListener("pointerup", up);
    box.addEventListener("pointercancel", up);
    window.addEventListener("resize", resize);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
      box.removeEventListener("pointerdown", down);
      box.removeEventListener("pointermove", move);
      box.removeEventListener("pointerup", up);
      box.removeEventListener("pointercancel", up);
      window.removeEventListener("resize", resize);
    };
  }, []);

  const links = [
    { href: "/events", t: "Events" },
    { href: "/archive", t: "Archive" },
    { href: "/jukebox", t: "Jukebox" },
    { href: "/register", t: "Register" },
  ];

  return (
    <footer className="paper-tex relative -mt-[9vw] bg-grape text-sun" style={{ paddingTop: v(141 + 122) }}>
      <nav aria-label="Footer" className="relative flex items-start justify-between" style={{ paddingInline: v(14) }}>
        {links.map((l) => (
          <Link key={l.href} href={l.href} className="transition-opacity hover:opacity-70">
            <CharReveal text={l.t} as="span" scrub={false} start="top 98%" className="font-condensed" style={{ fontSize: t(38, 18), lineHeight: 1 }} />
          </Link>
        ))}
      </nav>
      <div ref={area} className="relative touch-pan-y overflow-hidden select-none" style={{ height: v(644) }}>
        <div className="pointer-events-none absolute left-1/2 -translate-x-1/2" style={{ top: v(-25), width: v(181) }}>
          <Badge tone="paper" className="mx-auto size-[8vw]" />
        </div>
        <h2 className="font-condensed pointer-events-none text-center" style={{ fontSize: v(197), lineHeight: v(144), paddingTop: v(33) }}>
          Build
          <br />
          with you
        </h2>
        {LINEUP.map((e, i) => (
          <div key={e.slug} data-ball className="absolute top-0 left-0 cursor-grab active:cursor-grabbing" style={{ width: v(255), height: v(255) }}>
            <EventDisc id={`ball-${e.slug}`} name={e.name} tag={e.tags[0]} ring={RINGS[i]} face="var(--paper)" className="pointer-events-none size-full" />
          </div>
        ))}
        {SOCIALS.map((so) => (
          <a
            key={so.name}
            data-ball
            href={so.href}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`Atharva University on ${so.name} (opens in a new tab)`}
            // Pointer taps are handled by the physics (tap opens, drag throws); keyboard Enter still works
            onClick={(e) => {
              if (e.detail > 0 && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) e.preventDefault();
            }}
            className="paper-tex absolute top-0 left-0 grid cursor-grab place-items-center overflow-hidden rounded-full bg-sun text-grape outline-offset-4 focus-visible:outline-4 focus-visible:outline-paper active:cursor-grabbing"
            style={{ width: v(200), height: v(200) }}
          >
            <SocialIcon kind={so.icon} />
          </a>
        ))}
        <p className="pointer-events-none absolute inset-x-0 bottom-3 text-center font-bold" style={{ fontSize: t(13, 11) }}>
          © 2026 TECHITHON&apos;27 · Atharva University, Mumbai
        </p>
      </div>
    </footer>
  );
}

/** Simple outline marks drawn here (stroke in currentColor), sized 23.5% of the disc like the reference. */
function SocialIcon({ kind }: { kind: "instagram" | "linkedin" | "youtube" | "x" }) {
  const size = v(200 * 0.235);
  const common = {
    viewBox: "0 0 24 24",
    "aria-hidden": true,
    className: "pointer-events-none",
    style: { width: size, height: size },
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 2.2,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
  };
  switch (kind) {
    case "instagram":
      return (
        <svg {...common}>
          <rect x="2.5" y="2.5" width="19" height="19" rx="5.5" />
          <circle cx="12" cy="12" r="4.4" />
          <circle cx="17.6" cy="6.4" r="1.2" fill="currentColor" stroke="none" />
        </svg>
      );
    case "linkedin":
      return (
        <svg {...common}>
          <rect x="2.5" y="2.5" width="19" height="19" rx="4" />
          <line x1="7.6" y1="10.4" x2="7.6" y2="16.8" />
          <circle cx="7.6" cy="7.3" r="1.25" fill="currentColor" stroke="none" />
          <path d="M11.4 16.8v-6.4M11.4 13.1c0-1.7 1.2-2.8 2.7-2.8s2.4 1 2.4 2.7v3.8" />
        </svg>
      );
    case "youtube":
      return (
        <svg {...common}>
          <rect x="1.8" y="5" width="20.4" height="14" rx="4.5" />
          <path d="M10 9.2v5.6l4.8-2.8z" fill="currentColor" />
        </svg>
      );
    case "x":
      return (
        <svg {...common}>
          <path d="M4 3.5h4.6L20 20.5h-4.6z" />
          <path d="M19.6 3.5L13.4 10.6M4.4 20.5l6.2-7.1" />
        </svg>
      );
  }
}
