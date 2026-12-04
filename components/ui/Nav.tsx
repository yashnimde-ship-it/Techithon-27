"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

const LINKS = [
  { href: "/about", label: "About" },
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
  const [compact, setCompact] = useState(false);

  // Homepage: once you scroll, only the centre pills stay (reference pattern)
  useEffect(() => {
    const onScroll = () => setCompact(window.location.pathname === "/" && window.scrollY > 120);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  const fade = `transition-[opacity,translate] duration-300 ${compact ? "lg:pointer-events-none lg:-translate-y-3 lg:opacity-0" : ""}`;


  return (
    <header id="site-nav" className="pointer-events-none fixed inset-x-0 top-0 z-[400] flex items-start justify-between gap-3 pt-3 pr-[calc(max(5.25rem,9.4vw)+max(0.75rem,1.03vw)+0.375rem)] pl-3 md:pt-4 md:pl-5">
      <Link
        href="/"
        className={`font-display pointer-events-auto flex h-10 shrink-0 items-center rounded-full bg-paper px-3 text-base hover:bg-butter sm:px-4 sm:text-lg ${fade}`}
      >
        Techithon<span className="text-pink">&apos;</span>27
      </Link>

      <nav className="pointer-events-auto absolute top-4 left-1/2 hidden -translate-x-1/2 items-center gap-1.5 lg:flex" aria-label="Main">
        <Suspense fallback={<PlainLinks />}>
          <ActiveLinks />
        </Suspense>
        <Link href="/#register" className="split split--cta ml-0.5 !h-10">
          <span>Register</span>
          <span aria-hidden="true" className="!w-10">→</span>
        </Link>
      </nav>

      <div className={`pointer-events-auto flex items-center gap-1.5 ${fade}`}>
        {/* Pages portal page-specific controls here (Archive: search · Jukebox: add song) */}
        <div id="nav-page-slot" className="flex items-center empty:hidden" />
        <Link href="/#register" className="pill pill--cta hidden sm:inline-flex lg:hidden">
          Register <span aria-hidden="true">→</span>
        </Link>
      </div>

    </header>
  );
}
