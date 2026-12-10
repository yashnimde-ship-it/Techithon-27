"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { Badge } from "@/components/home/Badge";
import { CharReveal } from "./CharReveal";
import { t, v } from "./u";

/** Official Atharva University profiles (Instagram confirmed by the team; LinkedIn, YouTube and X from the atharvauniversity.org footer, 7 Dec 2026). */
const SOCIALS = [
  { name: "Instagram", handle: "@atharva_university_mumbai", href: "https://www.instagram.com/atharva_university_mumbai/", icon: "instagram", ring: "var(--pink)" },
  { name: "LinkedIn", handle: "Atharva University", href: "https://www.linkedin.com/company/atharva-university", icon: "linkedin", ring: "var(--sky)" },
  { name: "YouTube", handle: "@AtharvaUniversityMumbai", href: "https://www.youtube.com/@AtharvaUniversityMumbai", icon: "youtube", ring: "var(--tangerine)" },
  { name: "X", handle: "@Uni_atharva", href: "https://x.com/Uni_atharva", icon: "x", ring: "var(--mint)" },
] as const;
type Social = (typeof SOCIALS)[number];

type Ball = { el: HTMLElement; x: number; y: number; vx: number; vy: number; r: number; a: number; va: number };

/**
 * Deep footer: nav words assemble, badge, giant two-line headline, and a tiny physics sim —
 * the Atharva University social discs fall in, bounce, pile up, can be thrown, and open on tap (reference: footer balls).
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
      <div ref={area} className="relative touch-pan-y overflow-hidden select-none" style={{ height: v(744) }}>
        {/* badge sits fully inside the area (not clipped) with clear space above the headline */}
        <div className="pointer-events-none absolute left-1/2 -translate-x-1/2" style={{ top: v(16), width: v(181) }}>
          <div className="mx-auto" style={{ width: v(108), height: v(108), minWidth: 48, minHeight: 48 }}>
            <Badge tone="paper" className="size-full" />
          </div>
        </div>
        <h2 className="font-condensed pointer-events-none text-center" style={{ fontSize: v(197), lineHeight: v(144), paddingTop: v(150) }}>
          Build
          <br />
          with you
        </h2>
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
            className="absolute top-0 left-0 cursor-grab rounded-full outline-offset-4 focus-visible:outline-4 focus-visible:outline-paper active:cursor-grabbing"
            style={{ width: v(300), height: v(300), minWidth: 96, minHeight: 96 }}
          >
            <SocialDisc social={so} />
          </a>
        ))}
        <p className="pointer-events-none absolute inset-x-0 bottom-3 text-center font-bold" style={{ fontSize: t(13, 11) }}>
          © 2026 TECHITHON&apos;27 · Atharva University, Mumbai
        </p>
      </div>
    </footer>
  );
}

/**
 * Social "label" disc, built exactly like EventDisc (coloured ring + running text + paper face),
 * with the platform mark and name in the middle instead of an event name.
 */
function SocialDisc({ social }: { social: Social }) {
  const id = `social-${social.icon}`;
  const label = social.name.toUpperCase();
  const handle = social.handle.toUpperCase();
  // Don't repeat the university name when the handle already says it
  // Ring text: don't repeat the university name if the handle has it, but pad short rings so letters don't spread out
  const parts = ["FOLLOW US", handle, `ON ${label}`];
  if (!handle.includes("ATHARVA") || parts.join(" · ").length < 42) parts.splice(2, 0, "ATHARVA UNIVERSITY");
  const ring = `${parts.join(" · ")} ·`;
  return (
    <svg viewBox="0 0 200 200" className="pointer-events-none size-full" aria-hidden="true">
      <defs>
        <path id={`ring-${id}`} d="M 100 100 m -78 0 a 78 78 0 1 1 156 0 a 78 78 0 1 1 -156 0" />
      </defs>
      <circle cx="100" cy="100" r="98" fill={social.ring} />
      <circle cx="100" cy="100" r="70" fill="var(--paper)" />
      <path d="M86 50 Q100 36 114 50 Q100 44 86 50Z" fill={social.ring} />
      <text style={{ font: "800 11px var(--font-archivo), sans-serif", letterSpacing: "1.5px" }} fill="var(--ink)">
        <textPath href={`#ring-${id}`} startOffset="1%" textLength="476" lengthAdjust="spacing">
          {ring}
        </textPath>
      </text>
      <g transform="translate(76 56) scale(2)" color="var(--ink)">
        <SocialMark kind={social.icon} />
      </g>
      <text
        x="100"
        y="134"
        textAnchor="middle"
        fill="var(--ink)"
        style={{ font: `900 ${label.length > 7 ? 26 : label.length < 3 ? 44 : 30}px var(--font-archivo), sans-serif`, fontStretch: "64%", letterSpacing: "-0.5px" }}
      >
        {label}
      </text>
      <rect x="80" y="146" width="40" height="10" rx="2" fill="var(--ink)" opacity="0.85" />
    </svg>
  );
}

/** Outline platform marks on a 24-unit grid, stroked in currentColor. */
function SocialMark({ kind }: { kind: Social["icon"] }) {
  const p = { fill: "none", stroke: "currentColor", strokeWidth: 2.2, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  switch (kind) {
    case "instagram":
      return (
        <g {...p}>
          <rect x="2.5" y="2.5" width="19" height="19" rx="5.5" />
          <circle cx="12" cy="12" r="4.4" />
          <circle cx="17.6" cy="6.4" r="1.2" fill="currentColor" stroke="none" />
        </g>
      );
    case "linkedin":
      return (
        <g {...p}>
          <rect x="2.5" y="2.5" width="19" height="19" rx="4" />
          <line x1="7.6" y1="10.4" x2="7.6" y2="16.8" />
          <circle cx="7.6" cy="7.3" r="1.25" fill="currentColor" stroke="none" />
          <path d="M11.4 16.8v-6.4M11.4 13.1c0-1.7 1.2-2.8 2.7-2.8s2.4 1 2.4 2.7v3.8" />
        </g>
      );
    case "youtube":
      return (
        <g {...p}>
          <rect x="1.8" y="5" width="20.4" height="14" rx="4.5" />
          <path d="M10 9.2v5.6l4.8-2.8z" fill="currentColor" />
        </g>
      );
    case "x":
      return (
        <g {...p}>
          <path d="M4 3.5h4.6L20 20.5h-4.6z" />
          <path d="M19.6 3.5L13.4 10.6M4.4 20.5l6.2-7.1" />
        </g>
      );
  }
}
