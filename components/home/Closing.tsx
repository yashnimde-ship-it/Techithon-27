import Link from "next/link";
import { FAQ, FEST } from "@/lib/home/content";
import { Blob } from "./Blob";

/** Atharva University promo. Only facts we're sure of; official copy/photos to be added (see content.ts). */
export function Atharva() {
  return (
    <section className="relative mx-2 overflow-hidden rounded-[var(--radius-card)] bg-ink px-5 py-16 text-paper md:mx-4 md:px-10 md:py-24">
      <Blob seed={34} className="absolute -top-[30%] -right-[25%] h-[90%] w-[70%] text-grape" />
      <div className="relative grid gap-10 lg:grid-cols-2 lg:items-end">
        <div>
          <p className="mono-label mb-4 w-max rounded-full bg-sun px-3 py-1 text-ink">Hosted by</p>
          <h2 className="font-display text-[length:var(--text-h1)]">
            {FEST.host},<br />
            {FEST.city}
          </h2>
        </div>
        <div className="flex flex-col gap-5">
          <p className="max-w-lg text-lg leading-snug">
            {FEST.name} is run by the students of {FEST.host}: the events, the volunteers, and this website. Come for a
            day of building and playing on our campus.
          </p>
          <div className="flex flex-wrap gap-2">
            <span className="pill pill--paper">Student-run</span>
            <span className="pill">Mumbai</span>
            <span className="pill !bg-pink !text-paper">Built in-house</span>
          </div>
          <p className="hand rotate-[-2deg] text-2xl text-lilac">venue map &amp; directions come with your pass</p>
        </div>
      </div>
    </section>
  );
}

export function RegisterCta() {
  return (
    <section
      id="register"
      className="relative mx-2 scroll-mt-20 overflow-hidden rounded-[var(--radius-card)] bg-tangerine px-5 py-20 md:mx-4 md:px-10 md:py-28"
    >
      <Blob seed={8} className="absolute -bottom-[35%] -left-[15%] h-[90%] w-[60%] text-sun" />
      <div className="relative flex flex-col items-start gap-6">
        <span className="mono-label rounded-full bg-paper px-3 py-1">Registration</span>
        <h2 className="font-display max-w-[12ch] text-[length:var(--text-hero)]">Opening very soon</h2>
        <p className="max-w-md text-lg leading-snug font-medium">
          One form, your events, a QR pass on your phone. We&apos;ll put it right here.
        </p>
        <div className="flex flex-wrap gap-2">
          <Link href="/jukebox/add" className="pill pill--ink h-12 px-6 text-base">
            Meanwhile, add a song →
          </Link>
          <Link href="/archive/upload" className="pill pill--paper h-12 px-6 text-base">
            Upload a photo
          </Link>
        </div>
      </div>
      <p className="hand absolute right-6 bottom-6 rotate-[-6deg] text-3xl md:right-12 md:bottom-12 md:text-4xl">QR in, straight to the fun</p>
    </section>
  );
}

export function Faq() {
  return (
    <section className="px-5 py-20 md:px-10 md:py-28">
      <div className="grid gap-10 lg:grid-cols-[1fr_1.4fr]">
        <div>
          <h2 className="font-display text-[length:var(--text-h1)]">Questions</h2>
          <p className="hand mt-2 rotate-[-3deg] text-2xl md:text-3xl">ask us anything else at the help desk</p>
        </div>
        <div className="flex flex-col gap-2">
          {FAQ.map((f) => (
            <details key={f.q} className="group rounded-[var(--radius-tile)] bg-butter px-5 open:bg-sun">
              <summary className="flex min-h-16 cursor-pointer list-none items-center justify-between gap-4 text-lg font-bold [&::-webkit-details-marker]:hidden">
                {f.q}
                <span
                  aria-hidden="true"
                  className="flex size-9 shrink-0 items-center justify-center rounded-full bg-paper text-xl transition-transform group-open:rotate-45"
                >
                  +
                </span>
              </summary>
              <p className="max-w-xl pb-5 text-base leading-relaxed">{f.a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}

export function Footer() {
  return (
    <footer className="mx-2 mb-2 overflow-hidden rounded-[var(--radius-card)] bg-sun px-5 pt-10 pb-4 md:mx-4 md:mb-4 md:px-10">
      <div className="flex flex-col gap-6 md:flex-row md:items-start md:justify-between">
        <nav aria-label="Footer" className="flex flex-wrap gap-2">
          <Link href="#events" className="pill pill--paper">Events</Link>
          <Link href="/archive" className="pill pill--paper">Archive</Link>
          <Link href="/jukebox" className="pill pill--paper">Jukebox</Link>
          <Link href="#register" className="pill pill--cta">Register →</Link>
        </nav>
        <p className="mono-sm max-w-xs uppercase md:text-right">
          {FEST.host} · {FEST.city} · {FEST.dates}
          <br />
          Built by students. Fonts: Archivo, JetBrains Mono, Caveat (OFL).
        </p>
      </div>
      <p className="font-display mt-10 text-[11.6vw] leading-[0.8] whitespace-nowrap" aria-hidden="true">
        Techithon<span className="text-pink">&apos;</span>27
      </p>
    </footer>
  );
}
