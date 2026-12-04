"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

export function Nav() {
  const [compact, setCompact] = useState(false);

  // Homepage: once you scroll, the wordmark tucks away so only the PULL ME tag stays (reference pattern)
  useEffect(() => {
    const onScroll = () =>
      setCompact(window.location.pathname === "/" && window.scrollY > 120);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  const fade = `transition-[opacity,translate] duration-300 ${compact ? "lg:pointer-events-none lg:-translate-y-3 lg:opacity-0" : ""}`;

  return (
    <header
      id="site-nav"
      className="pointer-events-none fixed inset-x-0 top-0 z-[400] flex items-start justify-between gap-3 pt-3 pr-[calc(max(5.25rem,9.4vw)+max(0.75rem,1.03vw)+0.375rem)] pl-3 md:pt-4 md:pl-5"
    >
      <Link
        href="/"
        className={`font-display pointer-events-auto flex h-10 shrink-0 items-center rounded-full bg-paper px-3 text-base hover:bg-butter sm:px-4 sm:text-lg ${fade}`}
      >
        Techithon<span className="text-pink">&apos;</span>27
      </Link>

      <div className={`pointer-events-auto flex items-center gap-1.5 ${fade}`}>
        {/* Pages portal page-specific controls here (Archive: search · Jukebox: add song) */}
        <div id="nav-page-slot" className="flex items-center empty:hidden" />
      </div>
    </header>
  );
}
