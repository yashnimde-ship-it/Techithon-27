"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

const LINKS = [
  { href: "/#events", label: "Events" },
  { href: "/archive", label: "Archive" },
  { href: "/jukebox", label: "Jukebox" },
  { href: "/archive/upload", label: "Upload" },
];

/** Global top bar: wordmark · pill links · page slot · Register CTA. Mobile: menu sheet. */
function isActive(href: string, pathname: string) {
  return (
    !href.includes("#") &&
    (href === pathname ||
      (href !== "/" && pathname.startsWith(href) && !(href === "/archive" && pathname.startsWith("/archive/upload"))))
  );
}

function PlainLinks() {
  return LINKS.map((l) => (
    <Link key={l.href} href={l.href} className="pill">
      {l.label}
    </Link>
  ));
}

/** Reads the URL, so it sits in its own Suspense boundary (cacheComponents). */
function ActiveLinks() {
  const pathname = usePathname();
  return LINKS.map((l) => (
    <Link key={l.href} href={l.href} aria-current={isActive(l.href, pathname) ? "page" : undefined} className="pill">
      {l.label}
    </Link>
  ));
}

export function Nav() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <header className="pointer-events-none fixed inset-x-0 top-0 z-[400] flex items-start justify-between gap-3 px-3 pt-3 md:px-5 md:pt-4">
      <Link
        href="/"
        className="font-display pointer-events-auto flex h-10 items-center rounded-full bg-paper px-4 text-lg transition-colors hover:bg-butter"
      >
        Techithon<span className="text-pink">&apos;</span>27
      </Link>

      <nav className="pointer-events-auto hidden items-center gap-1.5 lg:flex" aria-label="Main">
        <Suspense fallback={<PlainLinks />}>
          <ActiveLinks />
        </Suspense>
      </nav>

      <div className="pointer-events-auto flex items-center gap-1.5">
        {/* Pages portal page-specific controls here (Archive: search · Jukebox: add song) */}
        <div id="nav-page-slot" className="flex items-center empty:hidden" />
        <Link href="/#register" className="pill pill--cta hidden sm:inline-flex">
          Register <span aria-hidden="true">→</span>
        </Link>
        <button
          type="button"
          onClick={() => setOpen((o) => !o)}
          aria-expanded={open}
          aria-controls="mobile-menu"
          className="pill pill--ink cursor-pointer lg:hidden"
        >
          {open ? "Close" : "Menu"}
        </button>
      </div>

      {open && (
        <div
          id="mobile-menu"
          className="pointer-events-auto fixed inset-x-3 top-16 flex flex-col gap-1 rounded-[var(--radius-card)] bg-sun p-5 lg:hidden"
        >
          {LINKS.map((l) => (
            <Link key={l.href} href={l.href} onClick={() => setOpen(false)} className="font-display rounded-2xl px-3 py-2 text-4xl hover:bg-butter">
              {l.label}
            </Link>
          ))}
          <Link href="/#register" onClick={() => setOpen(false)} className="pill pill--ink mt-3 h-12 text-base">
            Register for TECHITHON&apos;27 →
          </Link>
        </div>
      )}
    </header>
  );
}
