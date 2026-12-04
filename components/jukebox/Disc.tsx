"use client";

import { memo, useEffect, useId, useMemo, useRef } from "react";
import { padNumber } from "@/lib/archive/types";
import type { Song } from "@/lib/jukebox/types";

/** A hand-drawn loop around the active disc (drawn in the disc's tilted plane). */
function Scribble({ seed }: { seed: number }) {
  const d = useMemo(() => {
    let s = seed * 9301 + 49297;
    const rnd = () => ((s = (s * 9301 + 49297) % 233280) / 233280);
    const pts: string[] = [];
    const turns = 1.35;
    const steps = 96;
    for (let i = 0; i <= steps; i++) {
      const t = (i / steps) * Math.PI * 2 * turns - 0.6;
      const r = 51.5 + Math.sin(i * 0.7) * 1.2 + (rnd() - 0.5) * 1.6 + (i / steps) * 1.8;
      pts.push(`${(50 + Math.cos(t) * r).toFixed(2)},${(50 + Math.sin(t) * r * 0.985).toFixed(2)}`);
    }
    return `M${pts[0]} ` + pts.slice(1).map((p) => `L${p}`).join(" ");
  }, [seed]);
  return (
    <svg className="disc-scribble pointer-events-none absolute -inset-[6%] h-[112%] w-[112%] overflow-visible" viewBox="0 0 100 100" aria-hidden="true">
      <path d={d} pathLength={1} />
    </svg>
  );
}

type Props = {
  song: Song;
  flipped: boolean;
  playing: boolean;
  active: boolean;
  scribbleKey: number;
};

/** Eases the spin animation's speed between 0 and 1 instead of snapping on/off. */
function useSmoothSpin(playing: boolean) {
  const ref = useRef<HTMLDivElement>(null);
  const rate = useRef(0);
  useEffect(() => {
    const anim = ref.current?.getAnimations()[0];
    if (!anim) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      anim.updatePlaybackRate(0);
      return;
    }
    const target = playing ? 1 : 0;
    let raf = 0;
    let last = performance.now();
    const step = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.1);
      last = now;
      // ~1.6 s to reach full speed, ~2.4 s to glide to a stop
      const k = 1 - Math.exp(-dt * (playing ? 2.2 : 1.5));
      rate.current += (target - rate.current) * k;
      if (Math.abs(target - rate.current) < 0.002) rate.current = target;
      anim.updatePlaybackRate(rate.current);
      if (rate.current !== target) raf = requestAnimationFrame(step);
    };
    anim.updatePlaybackRate(rate.current);
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [playing]);
  return ref;
}

export const Disc = memo(function Disc({ song, flipped, playing, active, scribbleKey }: Props) {
  const pathId = useId().replace(/:/g, "");
  const spinRef = useSmoothSpin(playing);
  const ring = `TECHITHON'27 · #${padNumber(song.number)} · ADDED BY ${song.addedBy.toUpperCase()} · `;

  return (
    <div className="disc-tilt">
      {active && scribbleKey > 0 && <Scribble key={scribbleKey} seed={song.number + scribbleKey} />}
      <div className="disc-flip" data-flipped={flipped}>
        {/* Front: album cover label */}
        <div className="disc-face bg-paper-dark">
          <div ref={spinRef} className="disc-spin">
            <img
              src={song.cover}
              alt=""
              draggable={false}
              decoding="async"
              className="absolute inset-0 h-full w-full object-cover"
            />
            <svg viewBox="0 0 100 100" className="absolute inset-0 h-full w-full" aria-hidden="true">
              <defs>
                <path id={pathId} d="M50,50 m-23.5,0 a23.5,23.5 0 1,1 47,0 a23.5,23.5 0 1,1 -47,0" />
              </defs>
              <text
                fontFamily="var(--font-jetbrains), monospace"
                fontSize="2.35"
                letterSpacing="0.35"
                fill="#f3f0e8"
                stroke="#111"
                strokeWidth="0.45"
                paintOrder="stroke"
              >
                <textPath href={`#${pathId}`}>{ring}</textPath>
              </text>
            </svg>
          </div>
          <div className="disc-sheen" />
          <div className="disc-hub" />
        </div>
        {/* Back: the data side */}
        <div className="disc-face disc-face--back">
          <div className="disc-sheen" />
          <div className="disc-hub" />
        </div>
      </div>
    </div>
  );
});
