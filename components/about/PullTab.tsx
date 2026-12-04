"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Badge } from "@/components/home/Badge";

const ITEMS = [
  { href: "/", label: "Home" },
  { href: "/about", label: "About" },
  { href: "/#events", label: "Events" },
  { href: "/archive", label: "Archive" },
  { href: "/jukebox", label: "Jukebox" },
  { href: "/archive/upload", label: "Upload" },
  { href: "/#register", label: "Register" },
];

/** Site-wide "PULL ME" paper tag (top-right on every page): tap to drop the paper menu (reference: pull-tab menu). */
export function PullTab() {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <div className="fixed top-0 z-[450] flex flex-col items-end" style={{ right: "max(0.75rem, 1.03vw)" }}>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-controls="pull-menu"
        className="tag-zig font-condensed flex h-20 w-[max(5.25rem,9.4vw)] cursor-pointer flex-col items-center justify-start gap-1 bg-paper pt-6 text-lg text-grape md:text-xl transition-transform duration-300 ease-[var(--ease-bounce)] hover:translate-y-1"
      >
        <span aria-hidden="true" className="w-20 border-t-[3px] border-dotted border-grape" />
        {open ? "Push up" : "Pull me"}
      </button>
      <div
        id="pull-menu"
        className={`paper-tex absolute top-full right-0 mt-1 w-[min(22rem,calc(100vw-1.5rem))] origin-top overflow-hidden rounded-b-2xl bg-paper transition-[clip-path] duration-500 ease-[var(--ease-out)] ${
          open ? "[clip-path:inset(0_0_0_0)]" : "pointer-events-none [clip-path:inset(0_0_100%_0)]"
        }`}
        aria-hidden={!open}
      >
        <ul className="flex flex-col px-5 pt-3 pb-4">
          {ITEMS.map((it, i) => (
            <li key={it.href} className="border-b-2 border-dotted border-ink/30 last:border-0">
              <Link
                href={it.href}
                tabIndex={open ? 0 : -1}
                onClick={() => setOpen(false)}
                className="font-condensed group flex items-center justify-between py-2 text-5xl text-grape"
              >
                <span className="flex items-center gap-3">
                  {i === 0 && <Badge className="size-10" />}
                  {it.label}
                </span>
                <span className="grid size-8 place-items-center rounded-full bg-sun text-base text-ink transition-transform group-hover:rotate-45">
                  ↗
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
