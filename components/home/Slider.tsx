"use client";

import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";

/** Horizontal card slider: native scroll-snap (touch), mouse drag, and round ← → buttons. */
export function Slider({
  children,
  label,
  controls = "top",
  className = "",
}: {
  children: ReactNode;
  label: string;
  /** "sides": arrows float on the left/right edges of the cards, so they're always on screen together */
  controls?: "top" | "bottom" | "sides";
  className?: string;
}) {
  const track = useRef<HTMLDivElement>(null);
  const [edge, setEdge] = useState({ start: true, end: false });

  const update = useCallback(() => {
    const t = track.current;
    if (!t) return;
    setEdge({ start: t.scrollLeft < 8, end: t.scrollLeft + t.clientWidth > t.scrollWidth - 8 });
  }, []);

  useEffect(() => {
    const t = track.current;
    if (!t) return;
    update();
    t.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);

    // Mouse drag (touch already scrolls natively)
    let down = false;
    let startX = 0;
    let startLeft = 0;
    let moved = false;
    const onDown = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      down = true;
      moved = false;
      startX = e.clientX;
      startLeft = t.scrollLeft;
      t.style.scrollSnapType = "none";
    };
    const onMove = (e: PointerEvent) => {
      if (!down) return;
      const dx = e.clientX - startX;
      if (Math.abs(dx) > 4) moved = true;
      t.scrollLeft = startLeft - dx;
    };
    const onUp = () => {
      if (!down) return;
      down = false;
      t.style.scrollSnapType = "";
    };
    const onClick = (e: MouseEvent) => {
      if (moved) {
        e.preventDefault();
        e.stopPropagation();
        moved = false;
      }
    };
    t.addEventListener("pointerdown", onDown);
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
    t.addEventListener("click", onClick, true);
    return () => {
      t.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
      t.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      t.removeEventListener("click", onClick, true);
    };
  }, [update]);

  const go = (dir: 1 | -1) => {
    const t = track.current;
    if (!t) return;
    const card = t.firstElementChild as HTMLElement | null;
    const step = card ? card.offsetWidth + 24 : t.clientWidth * 0.8;
    t.scrollBy({ left: dir * step, behavior: "smooth" });
  };

  const sides = controls === "sides";
  const buttons = (
    <div
      className={
        sides
          ? "pointer-events-none absolute inset-x-2 top-1/2 z-10 flex -translate-y-1/2 justify-between md:inset-x-5"
          : `flex gap-2 px-4 md:px-6 ${controls === "top" ? "justify-end" : "justify-center"}`
      }
    >
      {([-1, 1] as const).map((d) => {
        const disabled = d === -1 ? edge.start : edge.end;
        return (
          <button
            key={d}
            type="button"
            onClick={() => go(d)}
            disabled={disabled}
            aria-label={`${d === -1 ? "Previous" : "Next"} — ${label}`}
            className={`grid size-12 cursor-pointer place-items-center rounded-full bg-ink text-xl text-paper transition-[transform,background-color,opacity] hover:scale-105 disabled:cursor-default disabled:hover:scale-100 ${
              sides ? "pointer-events-auto border-[3px] border-paper disabled:opacity-0 md:size-14" : "disabled:bg-ink/20"
            }`}
          >
            {d === -1 ? "←" : "→"}
          </button>
        );
      })}
    </div>
  );

  return (
    <div className={`${sides ? "relative" : ""} ${className}`}>
      {(controls === "top" || sides) && buttons}
      <div
        ref={track}
        role="region"
        aria-label={label}
        className="flex cursor-grab snap-x snap-mandatory gap-6 overflow-x-auto overscroll-x-contain px-4 py-10 select-none [scrollbar-width:none] active:cursor-grabbing md:px-[max(1.5rem,calc((100vw-80rem)/2))] [&::-webkit-scrollbar]:hidden"
      >
        {children}
      </div>
      {controls === "bottom" && buttons}
    </div>
  );
}
