import Link from "next/link";
import { BracketLink } from "./BracketLink";

/** Global top bar. The Archive adds its own view switcher in the centre slot. */
export function Nav() {
  return (
    <header className="blend pointer-events-none fixed inset-x-0 top-0 z-50 flex items-center justify-between px-4 md:px-8 lg:px-12">
      <Link
        href="/"
        className="mono-label pointer-events-auto flex min-h-11 items-center font-medium transition-colors hover:text-signal"
      >
        TECHITHON&apos;27
      </Link>
      <nav className="pointer-events-auto flex items-center gap-3 md:gap-5" aria-label="Main">
        <BracketLink href="/archive" className="max-sm:hidden">
          Archive
        </BracketLink>
        <BracketLink href="/jukebox" className="max-sm:hidden">
          Jukebox
        </BracketLink>
        <BracketLink href="/archive/upload">Upload</BracketLink>
        {/* Pages portal page-specific controls here (Archive: search · Jukebox: add song) */}
        <div id="nav-page-slot" className="flex items-center empty:hidden" />
      </nav>
    </header>
  );
}
