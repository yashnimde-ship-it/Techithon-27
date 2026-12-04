"use client";

import { useEffect, useRef, useState } from "react";
import { Badge } from "./Badge";
import { SplitLink } from "@/components/ui/Split";

/** Floating round badge (bottom-right). Tap → a little "Want in?" card with the Register action. */
export function StickyBadge() {
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    const onDown = (e: PointerEvent) => {
      if (root.current && !root.current.contains(e.target as Node)) setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("pointerdown", onDown);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("pointerdown", onDown);
    };
  }, [open]);

  return (
    <div ref={root} className="fixed right-3 bottom-3 z-[350] flex flex-col items-end gap-2 md:right-5 md:bottom-5">
      {open && (
        <div
          id="badge-card"
          className="rise relative mr-2 w-60 -rotate-3 rounded-[var(--radius-tile)] bg-paper p-5 pt-8"
          role="dialog"
          aria-label="Register for TECHITHON'27"
        >
          <span aria-hidden="true" className="absolute -top-5 left-6 text-4xl">🌱</span>
          <p className="font-display text-3xl">Want in on Techithon&apos;27?</p>
          <SplitLink href="#register" className="mt-4">
            Register now
          </SplitLink>
        </div>
      )}
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-controls="badge-card"
        aria-label={open ? "Close" : "Register for TECHITHON'27"}
        className="grid size-14 cursor-pointer place-items-center rounded-full bg-paper transition-transform duration-300 ease-[var(--ease-bounce)] hover:scale-110 hover:rotate-12 md:size-16"
      >
        <Badge className="size-12 md:size-14" />
      </button>
    </div>
  );
}
