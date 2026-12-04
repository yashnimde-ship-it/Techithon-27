"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import Link from "next/link";
import gsap from "gsap";
import { padNumber, type Photo } from "@/lib/archive/types";

/**
 * Endless draggable wall of photos.
 * - The world is an infinite grid of cells; each cell maps (deterministically) to a photo or stays empty.
 * - Only cells near the viewport are rendered; the wrapper is moved with translate3d every frame.
 * - React re-renders only when the visible cell range changes.
 */

type Layout = { tile: number; cellW: number; cellH: number };
type Range = { c0: number; c1: number; r0: number; r1: number };

const layoutFor = (vw: number): Layout => {
  const tile = vw < 640 ? 118 : vw < 1024 ? 150 : 176;
  return { tile, cellW: Math.round(tile * 1.62), cellH: Math.round(tile * 1.9) };
};

// Small integer hash so the same cell always shows the same thing.
const hash = (c: number, r: number) => {
  let h = Math.imul(c, 374761393) ^ Math.imul(r, 668265263);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return (h ^ (h >>> 16)) >>> 0;
};
const mod = (a: number, n: number) => ((a % n) + n) % n;

const MARGIN = 1; // extra cells rendered around the viewport
const FRICTION = 0.92; // momentum decay after a flick (applied to the target)
const EASE = 0.085; // how fast the wall follows the target each frame (lower = silkier)
const DRAG_THRESHOLD = 6;

export function GridCanvas({ photos }: { photos: Photo[] }) {
  const rootRef = useRef<HTMLDivElement>(null);
  const worldRef = useRef<HTMLDivElement>(null);
  const offset = useRef({ x: 0, y: 0 }); // what is on screen
  const target = useRef({ x: 0, y: 0 }); // where input wants the wall to be
  const velocity = useRef({ x: 0, y: 0 });
  const drag = useRef({ active: false, id: -1, lastX: 0, lastY: 0, lastT: 0, moved: 0 });
  const introDone = useRef(false);
  const reduced = useRef(false);

  const [layout, setLayout] = useState<Layout | null>(null);
  const [range, setRange] = useState<Range | null>(null);

  const computeRange = useCallback((l: Layout): Range => {
    const el = rootRef.current!;
    const { x, y } = offset.current;
    const w = el.clientWidth;
    const h = el.clientHeight;
    return {
      c0: Math.floor(-x / l.cellW) - MARGIN,
      c1: Math.ceil((w - x) / l.cellW) + MARGIN,
      r0: Math.floor(-y / l.cellH) - MARGIN - 1,
      r1: Math.ceil((h - y) / l.cellH) + MARGIN,
    };
  }, []);

  const sync = useCallback(
    (l: Layout) => {
      const world = worldRef.current;
      if (world) world.style.transform = `translate3d(${offset.current.x}px, ${offset.current.y}px, 0)`;
      const next = computeRange(l);
      setRange((prev) =>
        prev && prev.c0 === next.c0 && prev.c1 === next.c1 && prev.r0 === next.r0 && prev.r1 === next.r1
          ? prev
          : next,
      );
    },
    [computeRange],
  );

  // Initial layout + resize
  useLayoutEffect(() => {
    reduced.current = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const el = rootRef.current!;
    const apply = () => {
      const l = layoutFor(el.clientWidth);
      if (!introDone.current) {
        // Centre cell (0,0) on screen.
        offset.current = {
          x: el.clientWidth / 2 - l.cellW / 2,
          y: el.clientHeight / 2 - l.cellH / 2,
        };
        target.current = { ...offset.current };
      }
      setLayout(l);
      sync(l);
    };
    apply();
    const ro = new ResizeObserver(apply);
    ro.observe(el);
    return () => ro.disconnect();
  }, [sync]);

  // Animation loop: momentum moves the target; the wall eases toward the target (lerp),
  // which is what gives the smooth, weighted feel instead of a 1:1 jerk.
  useEffect(() => {
    if (!layout) return;
    let raf = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min((now - last) / 16.667, 3); // frame-rate independent
      last = now;
      const v = velocity.current;
      const t = target.current;
      const o = offset.current;
      if (!drag.current.active && (Math.abs(v.x) > 0.05 || Math.abs(v.y) > 0.05)) {
        t.x += v.x * dt;
        t.y += v.y * dt;
        const f = Math.pow(FRICTION, dt);
        v.x *= f;
        v.y *= f;
      }
      const dx = t.x - o.x;
      const dy = t.y - o.y;
      if (Math.abs(dx) > 0.05 || Math.abs(dy) > 0.05) {
        const k = reduced.current ? 1 : 1 - Math.pow(1 - EASE, dt);
        o.x += dx * k;
        o.y += dy * k;
        sync(layout);
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [layout, sync]);

  // Wheel / trackpad pans the wall (non-passive so the page doesn't scroll)
  useEffect(() => {
    const el = rootRef.current;
    if (!el || !layout) return;
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      velocity.current = { x: 0, y: 0 };
      const unit = e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? window.innerHeight : 1;
      target.current.x -= (e.shiftKey ? e.deltaY : e.deltaX) * unit;
      target.current.y -= (e.shiftKey ? 0 : e.deltaY) * unit;
    };
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => el.removeEventListener("wheel", onWheel);
  }, [layout, sync]);

  // Intro: tiles rise in, staggered outward from the centre of the screen
  useLayoutEffect(() => {
    if (introDone.current || !range || !rootRef.current) return;
    introDone.current = true;
    if (reduced.current) return;
    const root = rootRef.current;
    const cx = root.clientWidth / 2;
    const cy = root.clientHeight / 2;
    const tiles = root.querySelectorAll<HTMLElement>("[data-tile]");
    tiles.forEach((t) => {
      const b = t.getBoundingClientRect();
      const d = Math.hypot(b.left + b.width / 2 - cx, b.top + b.height / 2 - cy);
      gsap.fromTo(
        t,
        { opacity: 0, scale: 0.8 },
        { opacity: 1, scale: 1, duration: 0.7, ease: "expo.out", delay: 0.1 + d * 0.0011 },
      );
    });
  }, [range]);

  const onPointerDown = (e: React.PointerEvent) => {
    if (e.button !== 0) return;
    velocity.current = { x: 0, y: 0 };
    drag.current = {
      active: true,
      id: e.pointerId,
      lastX: e.clientX,
      lastY: e.clientY,
      lastT: performance.now(),
      moved: 0,
    };
  };

  const onPointerMove = (e: React.PointerEvent) => {
    const d = drag.current;
    if (!d.active || e.pointerId !== d.id || !layout) return;
    const dx = e.clientX - d.lastX;
    const dy = e.clientY - d.lastY;
    const now = performance.now();
    const dt = Math.max(now - d.lastT, 1);
    d.moved += Math.abs(dx) + Math.abs(dy);
    if (d.moved > DRAG_THRESHOLD && !rootRef.current!.hasPointerCapture(e.pointerId)) {
      rootRef.current!.setPointerCapture(e.pointerId);
    }
    target.current.x += dx;
    target.current.y += dy;
    // Velocity in px per frame (~16ms), smoothed
    velocity.current.x = velocity.current.x * 0.2 + (dx / dt) * 16 * 0.8;
    velocity.current.y = velocity.current.y * 0.2 + (dy / dt) * 16 * 0.8;
    d.lastX = e.clientX;
    d.lastY = e.clientY;
    d.lastT = now;
  };

  const endDrag = (e: React.PointerEvent) => {
    const d = drag.current;
    if (e.pointerId !== d.id) return;
    d.active = false;
    if (reduced.current || performance.now() - d.lastT > 80) velocity.current = { x: 0, y: 0 };
  };

  // Keyboard panning for accessibility
  const onKeyDown = (e: React.KeyboardEvent) => {
    if (!layout) return;
    const step = layout.cellW;
    const map: Record<string, [number, number]> = {
      ArrowLeft: [step, 0],
      ArrowRight: [-step, 0],
      ArrowUp: [0, step],
      ArrowDown: [0, -step],
    };
    const m = map[e.key];
    if (!m) return;
    e.preventDefault();
    target.current.x += m[0];
    target.current.y += m[1];
  };

  const cells: { key: string; photo: Photo; x: number; y: number; w: number; h: number }[] = [];
  if (layout && range && photos.length) {
    const { tile, cellW, cellH } = layout;
    const n = photos.length;
    for (let c = range.c0; c <= range.c1; c++) {
      for (let r = range.r0; r <= range.r1; r++) {
        const h = hash(c, r);
        if (n > 3 && (h >>> 11) % 8 === 0 && Math.abs(c) + Math.abs(r) > 1) continue; // occasional gaps, never at the centre
        const photo = photos[mod(c * 5 + r * 3 + (h % 2), n)];
        const ratio = photo.height / photo.width;
        const w = ratio < 0.85 ? tile * 1.2 : tile;
        const ht = Math.min(w * ratio, tile * 1.45);
        const jx = ((h >>> 3) % 21) - 10;
        const jy = ((h >>> 7) % 31) - 15;
        cells.push({
          key: `${c}:${r}`,
          photo,
          x: c * cellW + (cellW - w) / 2 + jx * (tile / 60),
          y: r * cellH + (mod(c, 2) ? cellH / 2 : 0) + jy * (tile / 60),
          w,
          h: ht,
        });
      }
    }
  }

  return (
    <div
      ref={rootRef}
      data-lenis-prevent
      tabIndex={0}
      aria-label="Archive wall. Drag, scroll or use arrow keys to explore."
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={endDrag}
      onPointerCancel={endDrag}
      onKeyDown={onKeyDown}
      onClickCapture={(e) => {
        if (drag.current.moved > DRAG_THRESHOLD) {
          e.preventDefault();
          e.stopPropagation();
        }
      }}
      onDragStart={(e) => e.preventDefault()}
      className="fixed inset-0 cursor-grab touch-none overflow-hidden outline-none select-none active:cursor-grabbing"
    >
      <div ref={worldRef} className="absolute top-0 left-0 will-change-transform">
        {cells.map(({ key, photo, x, y, w, h }) => (
          <Link
            key={key}
            href={`/archive/${photo.number}`}
            data-tile
            draggable={false}
            className="group absolute block"
            style={{ left: x, top: y, width: w }}
          >
            <span className="mono-sm mb-1.5 flex gap-3 truncate uppercase">
              <span>{padNumber(photo.number)}.</span>
              <span className="truncate transition-colors group-hover:text-pink">{photo.name}</span>
            </span>
            <img
              src={photo.thumb}
              alt={photo.caption ? `${photo.caption}, by ${photo.name}` : `Photo by ${photo.name}`}
              width={Math.round(w)}
              height={Math.round(h)}
              loading="lazy"
              decoding="async"
              draggable={false}
              className="block rounded-[var(--radius-tile)] bg-paper-dark object-cover transition-transform duration-300 group-hover:-rotate-2 group-hover:scale-[1.03]"
              style={{ width: w, height: h }}
            />
          </Link>
        ))}
      </div>
      <p className="mono-sm pointer-events-none fixed right-5 bottom-5 z-40 hidden rounded-full bg-paper px-3 py-2 uppercase md:block">
        Drag to explore · {photos.length} entries
      </p>
    </div>
  );
}
