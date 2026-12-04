"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { Badge } from "@/components/home/Badge";
import { CharReveal } from "./CharReveal";
import { EventDisc } from "./EventDisc";
import { LINEUP } from "@/lib/home/content";
import { t, v } from "./u";

const RINGS = ["var(--sky)", "var(--lilac)", "var(--sun)", "var(--mint)", "var(--pink)", "var(--tangerine)"];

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
    let drag: { b: Ball; px: number; py: number; lx: number; ly: number } | null = null;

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
      drag = { b, px: p.x, py: p.y, lx: p.x, ly: p.y };
      box.setPointerCapture(e.pointerId);
      e.preventDefault();
    };
    const move = (e: PointerEvent) => {
      if (!drag) return;
      const p = local(e);
      drag.b.vx = p.x - drag.lx; drag.b.vy = p.y - drag.ly;
      drag.b.x = p.x; drag.b.y = p.y;
      drag.lx = p.x; drag.ly = p.y;
    };
    const up = () => { drag = null; };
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
    { href: "/#events", t: "Events" },
    { href: "/archive", t: "Archive" },
    { href: "/jukebox", t: "Jukebox" },
    { href: "/#register", t: "Register" },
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
        <p className="pointer-events-none absolute inset-x-0 bottom-3 text-center font-bold" style={{ fontSize: t(13, 11) }}>
          © 2026 TECHITHON&apos;27 · Atharva University, Mumbai
        </p>
      </div>
    </footer>
  );
}
