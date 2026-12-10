"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { eventName } from "@/lib/archive/events";
import { padNumber, type Photo } from "@/lib/archive/types";

/**
 * Exhibition mode, rebuilt to match the reference feel:
 * - No page scroll. Wheel / trackpad / drag / keys move a *target*; the stack eases toward it every
 *   frame (lerp), so motion has weight instead of stepping.
 * - Each photo is a full-screen panel. The next panel slides up OVER the current one.
 * - The incoming panel's top edge bends with scroll speed (clip-path curve), the outgoing photo
 *   drifts slower than its panel (parallax) and settles back when you stop.
 * - After you stop, it snaps to the nearest photo.
 * Only 4 panels are mounted at any time, so 500 photos cost the same as 4.
 */

const EASE = 0.085; // follow speed (lower = smoother, heavier)
const SNAP_DELAY = 160; // ms of no input before snapping to the nearest photo
const MAX_BEND = 70; // px the incoming edge can bow at full speed
const BEND_GAIN = 2.2; // px of bend per px/frame of velocity
const PARALLAX = 0.35; // outgoing photo moves at 35% of the panel speed
const CURVE_POINTS = 24;

const fmtDate = (iso: string) => {
  const d = new Date(iso);
  return `${String(d.getDate()).padStart(2, "0")}.${String(d.getMonth() + 1).padStart(2, "0")}.${String(d.getFullYear()).slice(2)}`;
};

/** Polygon whose top edge is a parabola: bows down in the middle when moving forward, up when moving back. */
const bentClip = (bend: number) => {
  if (Math.abs(bend) < 0.3) return "inset(0 0 0 0)";
  const pts: string[] = [];
  for (let i = 0; i <= CURVE_POINTS; i++) {
    const t = i / CURVE_POINTS;
    const u = t * 2 - 1;
    const y = bend > 0 ? bend * (1 - u * u) : -bend * u * u;
    pts.push(`${(t * 100).toFixed(2)}% ${y.toFixed(1)}px`);
  }
  pts.push("100% 100%", "0% 100%");
  return `polygon(${pts.join(",")})`;
};

export function GalleryView({ photos }: { photos: Photo[] }) {
  const router = useRouter();
  const rootRef = useRef<HTMLDivElement>(null);
  const panelRefs = useRef(new Map<number, HTMLDivElement>());
  const imgRefs = useRef(new Map<number, HTMLImageElement>());

  const current = useRef(0); // px along the stack (index × viewport height)
  const target = useRef(0);
  const height = useRef(1);
  const lastInput = useRef(0);
  const drag = useRef({ active: false, id: -1, lastY: 0, lastT: 0, moved: 0, v: 0 });
  const reduced = useRef(false);
  const count = useRef(photos.length);

  const [base, setBase] = useState(0); // index of the panel underneath
  const [active, setActive] = useState(0); // nearest photo (for the caption)

  const n = photos.length;
  const clamp = (v: number) => Math.min(Math.max(v, 0), (count.current - 1) * height.current);

  // The parent remounts this view (via `key`) when filters change, so only the count needs syncing.
  useEffect(() => {
    count.current = photos.length;
  }, [photos.length]);

  useLayoutEffect(() => {
    reduced.current = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const el = rootRef.current!;
    const measure = () => {
      const idx = current.current / height.current;
      height.current = el.clientHeight || window.innerHeight;
      current.current = target.current = Math.round(idx) * height.current;
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Render loop: ease current → target, then position the panels imperatively
  useEffect(() => {
    let raf = 0;
    let last = performance.now();
    let prev = current.current;
    const tick = (now: number) => {
      const dt = Math.min((now - last) / 16.667, 3);
      last = now;
      const H = height.current;
      const total = count.current;

      const d = drag.current;
      if (!d.active && Math.abs(d.v) > 0.1) {
        target.current = clamp(target.current + d.v * dt);
        d.v *= Math.pow(0.92, dt);
        lastInput.current = now;
      }
      if (!d.active && now - lastInput.current > SNAP_DELAY) {
        target.current = clamp(Math.round(target.current / H) * H);
      }

      const k = reduced.current ? 1 : 1 - Math.pow(1 - EASE, dt);
      current.current += (target.current - current.current) * k;
      if (Math.abs(target.current - current.current) < 0.1) current.current = target.current;

      const velocity = (current.current - prev) / Math.max(dt, 0.001);
      prev = current.current;

      const pos = current.current / H;
      const i = Math.max(0, Math.min(Math.floor(pos), total - 1));
      const p = pos - i; // 0 → 1 while panel i+1 slides in
      setBase((b) => (b === i ? b : i));
      const nearest = Math.max(0, Math.min(Math.round(pos), total - 1));
      setActive((a) => (a === nearest ? a : nearest));

      const bend = reduced.current ? 0 : Math.max(-MAX_BEND, Math.min(MAX_BEND, velocity * BEND_GAIN));

      panelRefs.current.forEach((panel, idx) => {
        const img = imgRefs.current.get(idx);
        if (idx === i) {
          panel.style.transform = "translate3d(0,0,0)";
          panel.style.clipPath = "inset(0 0 0 0)";
          panel.style.zIndex = "1";
          if (img) img.style.transform = `translate3d(0, ${(-p * H * PARALLAX).toFixed(1)}px, 0) scale(1)`;
        } else if (idx === i + 1) {
          panel.style.transform = `translate3d(0, ${((1 - p) * H).toFixed(1)}px, 0)`;
          panel.style.clipPath = bentClip(bend);
          panel.style.zIndex = "2";
          if (img) img.style.transform = `translate3d(0, ${((1 - p) * H * -0.15).toFixed(1)}px, 0) scale(1)`;
        } else {
          panel.style.transform = `translate3d(0, ${idx < i ? -H : H}px, 0)`;
          panel.style.zIndex = "0";
        }
      });

      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  // Wheel / trackpad
  useEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      const unit = e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? height.current : 1;
      const delta = (Math.abs(e.deltaY) >= Math.abs(e.deltaX) ? e.deltaY : e.deltaX) * unit;
      drag.current.v = 0;
      target.current = clamp(target.current + delta);
      lastInput.current = performance.now();
    };
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => el.removeEventListener("wheel", onWheel);
  }, []);

  // Keyboard
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement) return;
      const H = height.current;
      const idx = Math.round(target.current / H);
      const go = (to: number) => {
        e.preventDefault();
        target.current = clamp(to * H);
        lastInput.current = 0;
      };
      if (["ArrowDown", "PageDown", " "].includes(e.key)) go(idx + 1);
      else if (["ArrowUp", "PageUp"].includes(e.key)) go(idx - 1);
      else if (e.key === "Home") go(0);
      else if (e.key === "End") go(count.current - 1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const onPointerDown = (e: React.PointerEvent) => {
    if (e.button !== 0) return;
    drag.current = { active: true, id: e.pointerId, lastY: e.clientY, lastT: performance.now(), moved: 0, v: 0 };
  };
  const onPointerMove = (e: React.PointerEvent) => {
    const d = drag.current;
    if (!d.active || e.pointerId !== d.id) return;
    const dy = e.clientY - d.lastY;
    const now = performance.now();
    const dt = Math.max(now - d.lastT, 1);
    d.moved += Math.abs(dy);
    if (d.moved > 6 && !rootRef.current!.hasPointerCapture(e.pointerId)) rootRef.current!.setPointerCapture(e.pointerId);
    target.current = clamp(target.current - dy * 1.4);
    d.v = d.v * 0.2 + ((-dy * 1.4 * 16) / dt) * 0.8;
    d.lastY = e.clientY;
    d.lastT = now;
    lastInput.current = now;
  };
  const onPointerUp = (e: React.PointerEvent) => {
    const d = drag.current;
    if (e.pointerId !== d.id || !d.active) return;
    d.active = false;
    if (performance.now() - d.lastT > 80) d.v = 0;
    if (d.moved <= 6 && e.type === "pointerup") router.push(`/archive/${photos[active]?.number}`);
  };

  if (!n) return null;
  const mounted = [base - 1, base, base + 1, base + 2].filter((i) => i >= 0 && i < n);
  const cur = photos[Math.min(active, n - 1)];
  const ev = eventName(cur.eventSlug);

  return (
    <div
      ref={rootRef}
      data-lenis-prevent
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerUp}
      onDragStart={(e) => e.preventDefault()}
      role="region"
      aria-roledescription="carousel"
      aria-label="Archive gallery. Scroll, swipe or use arrow keys."
      className="fixed inset-0 cursor-grab touch-none overflow-hidden bg-paper-dark select-none active:cursor-grabbing"
    >
      {mounted.map((i) => {
        const p = photos[i];
        return (
          <div
            key={p.id}
            ref={(el) => {
              if (el) panelRefs.current.set(i, el);
              else panelRefs.current.delete(i);
            }}
            className="absolute inset-0 overflow-hidden will-change-transform"
            style={{ transform: `translate3d(0, ${i <= base ? "0" : "100%"}, 0)`, zIndex: i === base ? 1 : 0 }}
            aria-hidden={i !== active}
          >
            {/* soft fill behind the photo so portrait shots don't leave empty bars */}
            <img src={p.thumb} alt="" aria-hidden="true" className="absolute inset-0 h-full w-full scale-110 object-cover opacity-60 blur-2xl" />
            <img
              ref={(el) => {
                if (el) imgRefs.current.set(i, el);
                else imgRefs.current.delete(i);
              }}
              src={p.full}
              alt={p.caption ? `${p.caption}, by ${p.name}` : `Photo by ${p.name}`}
              width={p.width}
              height={p.height}
              draggable={false}
              decoding="async"
              className="relative h-full w-full object-contain will-change-transform"
              style={{ transform: "scale(1)" }}
            />
          </div>
        );
      })}

      <div className="mono-label pointer-events-none absolute bottom-20 left-3 z-10 flex max-w-[calc(100%-1.5rem)] flex-wrap gap-x-2 rounded-full bg-paper px-4 py-2 md:bottom-5 md:left-5">
        <span>#{padNumber(cur.number)}</span>
        <span>·</span>
        <span>{cur.name}</span>
        {ev && (
          <>
            <span>·</span>
            <span>{ev}</span>
          </>
        )}
        <span>·</span>
        <span>{fmtDate(cur.createdAt)}</span>
      </div>
      <p className="mono-sm pointer-events-none absolute right-3 bottom-[8.5rem] z-10 rounded-full bg-paper px-3 py-2 uppercase md:right-5 md:bottom-5">
        {String(active + 1).padStart(2, "0")} / {String(n).padStart(2, "0")}
      </p>
    </div>
  );
}
