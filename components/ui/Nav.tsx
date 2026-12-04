import Link from "next/link";
import { BracketLink } from "./BracketLink";

/** Global top bar. The Archive adds its own view switcher in the centre slot. */
export function Nav() {
  return (
    <header className="pointer-events-none fixed inset-x-0 top-0 z-50 flex items-center justify-between px-4 md:px-8 lg:px-12">
      <Link
        href="/"
        className="mono-label pointer-events-auto flex min-h-11 items-center bg-paper px-1 font-medium transition-colors hover:text-signal"
      >
        TECHITHON&apos;27
      </Link>
      <nav className="pointer-events-auto flex items-center gap-3 bg-paper px-1 md:gap-5" aria-label="Main">
        <BracketLink href="/archive" className="hidden sm:inline-flex">
          Archive
        </BracketLink>
        <BracketLink href="/archive/upload">Upload</BracketLink>
      </nav>
    </header>
  );
}
