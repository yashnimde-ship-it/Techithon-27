import Link from "next/link";

/** Temporary homepage. The real one is build #2 (docs/00-FINAL-GOAL.md). */
export default function Home() {
  return (
    <main className="flex min-h-svh flex-col justify-between px-4 pt-24 pb-8 md:px-8 lg:px-12">
      <div className="mono-label flex justify-between text-muted">
        <span>Atharva University · Mumbai</span>
        <span>11.12.26</span>
      </div>

      <h1 className="font-display text-[length:var(--text-hero)] break-words">
        Techi
        <br />
        thon<span className="text-signal">&apos;</span>27
      </h1>

      <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
        <p className="max-w-md text-base leading-relaxed">
          The technical fest of Atharva University. Events, games, and a living archive of every
          moment, uploaded by you.
        </p>
        <Link
          href="/archive"
          className="mono-label inline-flex min-h-11 items-center justify-center border border-ink bg-ink px-6 text-paper transition-colors duration-200 hover:border-signal hover:bg-signal"
        >
          Enter the Archive →
        </Link>
      </div>
    </main>
  );
}
