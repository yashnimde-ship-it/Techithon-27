import Link from "next/link";
import { FAQ, FEST } from "@/lib/home/content";
import { Blob } from "./Blob";
import { EVENTS, CATEGORIES } from "@/lib/events/catalog";
import { FestBoard } from "./FestBoard";
import { HandNote } from "./HandNote";
import { SplitLink } from "@/components/ui/Split";

/** Atharva University promo. Only facts we're sure of; official copy/photos to be added (see content.ts). */
export function Atharva() {
  return (
    <section className="relative mx-2 overflow-hidden rounded-[var(--radius-card)] bg-ink px-5 py-16 text-paper md:mx-4 md:px-10 md:py-24">
      <Blob seed={34} className="absolute -top-[30%] -right-[25%] h-[90%] w-[70%] text-grape" />
      <div className="relative grid gap-10 lg:grid-cols-2 lg:items-end">
        <div>
          <p className="mb-4 w-max rounded-full bg-sun px-3 py-1 font-bold text-ink">Hosted by</p>
          <h2 className="sr-only">
            {FEST.host}, {FEST.city}
          </h2>
          {/* Official logo on a paper card: its maroon lettering disappears on the ink background */}
          <div className="w-full max-w-[34rem] rounded-[var(--radius-card)] bg-paper p-[5%]">
            { }
            <img
              src="/atharva/atharva-university-logo.png"
              alt="Atharva University, Mumbai, Sunil Rane, Founder & Chancellor"
              width={1024}
              height={369}
              className="block w-full"
            />
          </div>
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
          <HandNote text="venue map & directions|come with your pass" className="rotate-[-2deg] text-2xl !text-lilac" />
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
        <span className="rounded-full bg-paper px-3 py-1 font-bold">Registration</span>
        <h2 className="font-display max-w-[12ch] text-[length:var(--text-hero)]">Build your pass</h2>
        <p className="max-w-md text-lg leading-snug font-medium">
          Pick your events, pay once, get a QR pass on your phone.
        </p>
        <div className="flex flex-wrap gap-3">
          <SplitLink href="/events" tone="ink" size="lg">
            Pick events
          </SplitLink>
          <SplitLink href="/jukebox/add" tone="paper" size="lg">
            Add a song
          </SplitLink>
        </div>
      </div>
      <HandNote
        text="QR in,|straight to the fun"
        className="absolute right-6 bottom-6 -rotate-6 text-right text-3xl md:right-12 md:bottom-12 md:text-4xl"
      />
    </section>
  );
}

export function Faq() {
  return (
    <section className="relative overflow-hidden bg-paper px-4 py-24 md:py-32">
      <Blob seed={101} points={8} wobble={0.55} className="absolute top-[5%] left-[-20%] h-[100%] w-[80%] text-sky/25" />
      <Blob seed={107} points={7} wobble={0.5} className="absolute top-[30%] right-[-25%] h-[90%] w-[70%] text-sky/25" />
      <div className="relative mx-auto flex max-w-2xl flex-col items-center gap-8">
        <h2 className="font-display text-center text-[length:var(--text-h1)]">Common questions</h2>
        <div className="flex w-full flex-col gap-2">
          {FAQ.map((f) => (
            <details key={f.q} className="group rounded-[var(--radius-tile)] bg-sky/30 px-5 open:bg-sky/60">
              <summary className="flex min-h-16 cursor-pointer list-none items-center justify-between gap-4 text-lg font-bold [&::-webkit-details-marker]:hidden">
                {f.q}
                <span aria-hidden="true" className="text-2xl transition-transform group-open:rotate-45">
                  +
                </span>
              </summary>
              <p className="max-w-xl pb-5 text-base leading-relaxed">{f.a}</p>
            </details>
          ))}
        </div>
        <SplitLink href="#register">Still curious? Register</SplitLink>
      </div>
    </section>
  );
}

export function Footer() {
  return (
    <footer className="relative mt-2 overflow-hidden rounded-t-[2.5rem] bg-grape text-paper md:mt-4 md:rounded-t-[5rem]">
      <div className="mx-auto grid max-w-7xl gap-10 px-6 pt-16 pb-12 md:px-10 md:pt-24 lg:grid-cols-[1fr_1.5fr] lg:gap-14">
        <div className="flex flex-col items-start gap-6">
          <p className="font-display text-5xl">
            Techithon<span className="text-pink">&apos;</span>27
          </p>
          {/* Fest at a glance: counted from the events list, nothing invented (dates/prizes until official) */}
          <dl className="grid w-full max-w-md grid-cols-3 gap-2">
            {[
              [String(EVENTS.length), "events"],
              [String(new Set(EVENTS.map((e) => e.day)).size), "days"],
              [String(CATEGORIES.length), "arenas"],
            ].map(([n, label]) => (
              <div key={label} className="rounded-[1.1rem] border-[3px] border-ink bg-sun px-3 py-2 text-ink">
                <dt className="sr-only">{label}</dt>
                <dd className="font-display text-4xl leading-none">{n}</dd>
                <dd className="font-mono text-[0.7rem] font-bold uppercase">{label}</dd>
              </div>
            ))}
          </dl>
          <ul className="flex flex-col gap-1 font-mono text-sm uppercase">
            <li>
              <span className="text-sun">Where</span> · {FEST.host} campus, {FEST.city}
            </li>
            <li>
              <span className="text-sun">When</span> · {FEST.dates}
            </li>
            <li>
              <span className="text-sun">Entry</span> · QR pass on your phone
            </li>
          </ul>
          <div className="flex flex-wrap items-center gap-3">
            <SplitLink href="/events">Build your pass</SplitLink>
          </div>
          <nav aria-label="Footer" className="flex flex-wrap gap-2">
            <Link href="/events" className="pill pill--paper">Events</Link>
            <Link href="/archive" className="pill pill--paper">Archive</Link>
            <Link href="/jukebox" className="pill pill--paper">Jukebox</Link>
            <Link href="/wrapped" className="pill pill--paper">Wrapped</Link>
            <Link href="/volunteer" className="pill pill--paper">Volunteer</Link>
          </nav>
        </div>
        <FestBoard />
      </div>
      <div className="bg-ink px-6 py-4 md:px-10">
        <div className="mx-auto flex max-w-7xl flex-col gap-1 text-sm md:flex-row md:justify-between">
          <span>© 2026 {FEST.name} · {FEST.host}, {FEST.city}</span>
          <span className="opacity-70">Made in Atharva University · Topic photos: <a href="https://unsplash.com/license" className="underline" target="_blank" rel="noopener noreferrer">Unsplash</a></span>
        </div>
      </div>
    </footer>
  );
}
