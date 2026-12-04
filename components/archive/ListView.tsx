"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import gsap from "gsap";
import { eventName } from "@/lib/archive/events";
import { padNumber, type Photo } from "@/lib/archive/types";

/** Centred catalogue list. Hover = ink bar + floating preview that follows the cursor. */
export function ListView({ photos, freshId }: { photos: Photo[]; freshId: string | null }) {
  const previewRef = useRef<HTMLDivElement>(null);
  const [hovered, setHovered] = useState<Photo | null>(null);
  const [canHover, setCanHover] = useState(true);

  useEffect(() => {
    const mq = window.matchMedia("(hover: hover) and (pointer: fine)");
    const update = () => setCanHover(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    const el = previewRef.current;
    if (!el || !canHover) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const dur = reduced ? 0 : 0.35;
    const xTo = gsap.quickTo(el, "x", { duration: dur, ease: "power3.out" });
    const yTo = gsap.quickTo(el, "y", { duration: dur, ease: "power3.out" });
    const onMove = (e: PointerEvent) => {
      xTo(e.clientX + 28);
      yTo(e.clientY - el.offsetHeight / 2);
    };
    window.addEventListener("pointermove", onMove);
    return () => window.removeEventListener("pointermove", onMove);
  }, [canHover]);

  return (
    <main className="px-4 pt-32 pb-28 md:px-8 md:pb-16 lg:px-12">
      <ol className="mx-auto flex max-w-3xl flex-col" onPointerLeave={() => setHovered(null)}>
        {photos.map((p) => {
          const ev = eventName(p.eventSlug);
          return (
            <li key={p.id}>
              <Link
                href={`/archive/${p.number}`}
                onPointerEnter={() => setHovered(p)}
                onFocus={() => setHovered(p)}
                onBlur={() => setHovered(null)}
                className={`mono-label grid min-h-11 grid-cols-[3.5rem_1fr_auto] items-center gap-3 px-2 py-1 transition-colors duration-200 hover:bg-ink hover:text-paper focus-visible:bg-ink focus-visible:text-paper focus-visible:outline-none sm:grid-cols-[4rem_1fr_10rem] ${
                  p.id === freshId ? "bg-signal text-paper" : ""
                }`}
              >
                <span className="flex items-center gap-2">
                  {!canHover && (
                    <img
                      src={p.thumb}
                      alt=""
                      width={28}
                      height={28}
                      loading="lazy"
                      className="duotone size-7 object-cover"
                    />
                  )}
                  {padNumber(p.number)}
                </span>
                <span className="truncate text-center sm:text-center">{p.name}</span>
                <span className="hidden truncate text-right opacity-60 sm:block">{ev ?? "—"}</span>
              </Link>
            </li>
          );
        })}
      </ol>

      {canHover && (
        <div
          ref={previewRef}
          aria-hidden="true"
          className="pointer-events-none fixed top-0 left-0 z-40 w-48 transition-opacity duration-200 lg:w-56"
          style={{ opacity: hovered ? 1 : 0 }}
        >
          {hovered && (
            <img
              src={hovered.thumb}
              alt=""
              width={hovered.width}
              height={hovered.height}
              className="block h-auto w-full"
            />
          )}
        </div>
      )}
    </main>
  );
}
