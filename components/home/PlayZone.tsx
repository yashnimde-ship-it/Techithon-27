import Link from "next/link";

/** "Not just events": the interactive bits of the site (Jukebox, Archive, Wrapped, games). */
export function PlayZone() {
  return (
    <section className="mx-2 rounded-[var(--radius-card)] bg-sky px-5 py-16 md:mx-4 md:px-10 md:py-20">
      <div className="mb-10 flex flex-col gap-2 md:flex-row md:items-end md:justify-between">
        <h2 className="font-display max-w-[12ch] text-[length:var(--text-h1)]">Not just events</h2>
        <p className="hand rotate-[-3deg] text-2xl md:text-3xl">try these right now ↓</p>
      </div>

      <div className="grid gap-4 lg:grid-cols-12">
        {/* Jukebox */}
        <Link
          href="/jukebox"
          className="group relative flex min-h-[22rem] flex-col justify-end overflow-hidden rounded-[var(--radius-card)] bg-grape p-6 text-paper lg:col-span-7"
        >
          <div aria-hidden="true" className="absolute -top-16 -right-16 size-72 md:size-96">
            <div className="disc-spin relative size-full rounded-full bg-pink">
              <div className="absolute inset-[14%] rounded-full border-[10px] border-sun/80" />
              <div className="absolute inset-[30%] rounded-full bg-lilac" />
              <span className="mono-sm absolute top-[8%] left-1/2 -translate-x-1/2 text-ink">♫ TECHITHON&apos;27 ♫</span>
              <div className="absolute inset-[44%] rounded-full bg-grape" />
            </div>
          </div>
          <span className="mono-label mb-3 w-max rounded-full bg-sun px-3 py-1 text-ink">Live</span>
          <h3 className="font-display text-5xl md:text-6xl">Fest Jukebox</h3>
          <p className="mt-2 max-w-sm text-lg leading-snug">
            Add a song as a spinning disc and vote. Top discs make the DJ-night playlist.
          </p>
          <span className="pill pill--paper mt-5 w-max transition-transform group-hover:translate-x-1">Open the Jukebox →</span>
        </Link>

        {/* Archive */}
        <Link
          href="/archive"
          className="group relative flex min-h-[22rem] flex-col justify-end overflow-hidden rounded-[var(--radius-card)] bg-butter p-6 lg:col-span-5"
        >
          <div aria-hidden="true" className="absolute top-6 right-6 flex">
            {["/seed/007.svg", "/seed/012.svg", "/seed/016.svg"].map((src, i) => (
               
              <img
                key={src}
                src={src}
                alt=""
                loading="lazy"
                className={`-ml-10 w-28 rounded-2xl border-4 border-paper transition-transform duration-500 ease-[var(--ease-bounce)] md:w-32 ${
                  ["-rotate-12 group-hover:-rotate-[20deg] group-hover:-translate-x-3", "rotate-2 group-hover:-translate-y-3", "rotate-12 group-hover:rotate-[20deg] group-hover:translate-x-3"][i]
                }`}
              />
            ))}
          </div>
          <span className="mono-label mb-3 w-max rounded-full bg-pink px-3 py-1 text-paper">Live</span>
          <h3 className="font-display text-5xl md:text-6xl">The Archive</h3>
          <p className="mt-2 max-w-sm text-lg leading-snug">Every fest photo gets a number. Grid, list or gallery.</p>
          <span className="pill pill--ink mt-5 w-max transition-transform group-hover:translate-x-1">See the wall →</span>
        </Link>

        {/* Coming soon */}
        <div className="flex min-h-[12rem] flex-col justify-between rounded-[var(--radius-card)] border-[3px] border-dashed border-ink/25 p-6 lg:col-span-6">
          <span className="mono-label w-max rounded-full bg-paper px-3 py-1">After the fest</span>
          <div>
            <h3 className="font-display text-4xl">TECHITHON Wrapped</h3>
            <p className="mt-2 max-w-md text-base leading-snug">Your events, your pics, your songs, and your music twin. Opt-in.</p>
          </div>
        </div>
        <div className="flex min-h-[12rem] flex-col justify-between rounded-[var(--radius-card)] border-[3px] border-dashed border-ink/25 p-6 lg:col-span-6">
          <span className="mono-label w-max rounded-full bg-paper px-3 py-1">Coming soon</span>
          <div>
            <h3 className="font-display text-4xl">Mini-games</h3>
            <p className="mt-2 max-w-md text-base leading-snug">Quick games to play between rounds, right on this site.</p>
          </div>
        </div>
      </div>
    </section>
  );
}
