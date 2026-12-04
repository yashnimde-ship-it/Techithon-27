"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { eventName } from "@/lib/archive/events";
import { padNumber, type Photo } from "@/lib/archive/types";

const fmtDate = (iso: string) => {
  const d = new Date(iso);
  return `${String(d.getDate()).padStart(2, "0")}.${String(d.getMonth() + 1).padStart(2, "0")}.${String(d.getFullYear()).slice(2)}`;
};

/** Exhibition mode: one full-screen photo per panel, revealed with a wipe as it enters. */
export function GalleryView({ photos }: { photos: Photo[] }) {
  const rootRef = useRef<HTMLElement>(null);

  useEffect(() => {
    // Observe the panels (not the clipped layer: a fully clipped element never "intersects")
    const els = rootRef.current?.querySelectorAll<HTMLElement>("[data-panel]");
    if (!els) return;
    const io = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => {
          if (e.isIntersecting) {
            const layer = e.target.querySelector<HTMLElement>("[data-wipe]");
            if (layer) layer.dataset.in = "true";
            io.unobserve(e.target);
          }
        }),
      { threshold: 0.15 },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [photos]);

  return (
    <main ref={rootRef}>
      {photos.map((p, i) => {
        const ev = eventName(p.eventSlug);
        return (
          <section key={p.id} data-panel className="relative h-svh w-full overflow-hidden bg-paper-dark">
            <div data-wipe className="wipe absolute inset-0">
              <img
                src={p.full}
                alt={p.caption ? `${p.caption}, by ${p.name}` : `Photo by ${p.name}`}
                width={p.width}
                height={p.height}
                loading={i < 2 ? "eager" : "lazy"}
                decoding="async"
                className="h-full w-full object-cover"
              />
            </div>
            <Link
              href={`/archive/${p.number}`}
              className="mono-label absolute bottom-16 left-4 flex flex-wrap gap-x-2 bg-paper px-2 py-1 transition-colors hover:bg-ink hover:text-paper md:bottom-6 md:left-8 lg:left-12"
            >
              <span>#{padNumber(p.number)}</span>
              <span>·</span>
              <span>{p.name}</span>
              {ev && (
                <>
                  <span>·</span>
                  <span>{ev}</span>
                </>
              )}
              <span>·</span>
              <span>{fmtDate(p.createdAt)}</span>
            </Link>
          </section>
        );
      })}
    </main>
  );
}
