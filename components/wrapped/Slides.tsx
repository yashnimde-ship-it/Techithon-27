"use client";

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { EventDisc } from "@/components/about/EventDisc";
import { Contours } from "./Contours";
import { Charm } from "./Charm";
import { ShareCard } from "./ShareCard";
import type { Slide } from "./Story";
import { fmtDuration, type WrappedData } from "@/lib/wrapped/types";

/** Staggered entrance: <Rise d={200}>…</Rise> */
function Rise({ d = 0, className = "", children }: { d?: number; className?: string; children: ReactNode }) {
  return (
    <div className={`rise ${className}`} style={{ "--d": `${d}ms` } as CSSProperties}>
      {children}
    </div>
  );
}

function Count({ to, ms = 1400 }: { to: number; ms?: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      el.textContent = to.toLocaleString("en-IN");
      return;
    }
    let raf = 0;
    const t0 = performance.now() + 250;
    const step = (now: number) => {
      const p = Math.min(Math.max((now - t0) / ms, 0), 1);
      el.textContent = Math.round(to * (1 - Math.pow(1 - p, 3))).toLocaleString("en-IN");
      if (p < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [to, ms]);
  return <span ref={ref}>0</span>;
}

const Pad = ({ children, className = "" }: { children: ReactNode; className?: string }) => (
  <div className={`relative z-10 flex flex-1 flex-col px-6 pt-20 pb-8 ${className}`}>{children}</div>
);

/* 1 ─ Intro */
function Intro({ d }: { d: WrappedData }) {
  return (
    <>
      <Contours className="absolute inset-0 size-full" colour="var(--sun)" />
      <Pad className="justify-center text-center">
        <Rise>
          <p className="mono-label uppercase">{d.demo ? "Sample story" : `Hey ${d.firstName}`}</p>
        </Rise>
        <Rise d={150}>
          <h2 className="font-condensed mt-3 text-[clamp(2.8rem,15vw,4.3rem)] leading-[0.88] text-sun">
            Your
            <br />
            Techithon<span className="text-pink">&apos;</span>27
            <br />
            Wrapped
          </h2>
        </Rise>
        <Rise d={350}>
          <p className="mono-label mt-5">{d.date} · Atharva University</p>
        </Rise>
        <Rise d={600} className="mt-auto">
          <p className="text-sm opacity-80">Tap to go on · hold to pause · move your finger on the rings</p>
        </Rise>
      </Pad>
    </>
  );
}

/* 2 ─ Intro event (first check-in) */
function IntroEvent({ d }: { d: WrappedData }) {
  const e = d.events[0];
  return (
    <Pad className="items-center text-center">
      <Rise>
        <p className="mono-label uppercase">It all started at {e.checkedInAt}</p>
      </Rise>
      <Rise d={150}>
        <h2 className="font-display mt-2 text-5xl">Your intro event</h2>
      </Rise>
      <div className="spin-in my-auto w-[min(78%,19rem)]">
        <EventDisc id={`w-${e.slug}`} name={e.name} tag={e.category} ring={e.ring} face="var(--paper)" className="w-full" />
      </div>
      <Rise d={900}>
        <p className="text-xl font-bold">
          {e.name} · Day {e.day}
        </p>
        <p className="mt-1 opacity-80">First scan of your pass. The rest is history.</p>
      </Rise>
    </Pad>
  );
}

/* 3 ─ Minutes */
function Minutes({ d }: { d: WrappedData }) {
  const max = Math.max(...d.events.map((e) => e.minutes));
  return (
    <Pad>
      <Rise>
        <p className="mono-label uppercase">Time at the fest</p>
      </Rise>
      <Rise d={150}>
        <p className="font-display mt-2 text-[clamp(5rem,30vw,9rem)] leading-none tabular-nums">
          <Count to={d.minutes} />
        </p>
        <p className="font-display text-3xl">minutes in the arenas</p>
      </Rise>
      <Rise d={400}>
        <p className="mt-3 text-lg">
          That&apos;s ~{fmtDuration(d.minutes)} across {d.events.length} {d.events.length === 1 ? "event" : "events"}.
        </p>
      </Rise>
      <ul className="mt-auto space-y-2.5">
        {d.events.map((e, k) => (
          <li key={e.slug}>
            <Rise d={600 + k * 150}>
              <div className="flex items-center gap-3">
                <span className="w-28 shrink-0 truncate text-sm font-bold">{e.name}</span>
                <span className="h-9 flex-1">
                  <span
                    className="bar-grow flex h-full items-center justify-end rounded-full bg-ink px-3 text-sm font-bold text-paper"
                    style={{ width: `${Math.max((e.minutes / max) * 100, 28)}%`, "--d": `${700 + k * 150}ms` } as CSSProperties}
                  >
                    {fmtDuration(e.minutes)}
                  </span>
                </span>
              </div>
            </Rise>
          </li>
        ))}
      </ul>
      <p className="mt-3 text-xs opacity-70">~ Based on check-in scans × each event&apos;s scheduled time.</p>
    </Pad>
  );
}

/* 4 ─ Event card pack (tap to open) */
function Pack({ d }: { d: WrappedData }) {
  const [open, setOpen] = useState(false);
  return (
    <Pad className="items-center text-center">
      <Rise>
        <p className="mono-label uppercase">Your event pack</p>
      </Rise>
      <Rise d={120}>
        <h2 className="font-display mt-2 text-4xl">{open ? `${d.events.length} cards pulled` : "Tap to tear it open"}</h2>
      </Rise>
      <div className="relative my-auto h-[22rem] w-full">
        {!open ? (
          <button
            type="button"
            onClick={() => setOpen(true)}
            data-interactive
            className="pack-wobble absolute left-1/2 top-1/2 flex h-72 w-52 -translate-x-1/2 -translate-y-1/2 flex-col items-center justify-center rounded-[1.75rem] border-4 border-ink bg-pink text-paper"
            aria-label="Open your event card pack"
          >
            <span className="pack-teeth absolute inset-x-0 top-6 h-3 bg-paper/90" aria-hidden="true" />
            <span className="font-display text-4xl leading-none">
              Event
              <br />
              Pack
            </span>
            <span className="mono-sm mt-3 uppercase">Techithon&apos;27 · {d.events.length} cards</span>
          </button>
        ) : (
          d.events.map((e, k) => {
            const n = d.events.length;
            const spread = (k - (n - 1) / 2) * 1;
            return (
              <div
                key={e.slug}
                className="card-out absolute left-1/2 top-1/2 h-64 w-44 rounded-[1.5rem] border-[3px] border-ink bg-paper p-3 text-ink"
                style={{ "--r": `${spread * 12}deg`, "--x": `${spread * 62}%`, "--y": `${Math.abs(spread) * 8}%`, "--d": `${k * 140}ms`, zIndex: 10 - Math.abs(k - 1) } as CSSProperties}
              >
                <div className={`flex h-28 items-center justify-center rounded-[1rem] ${e.colour}`}>
                  <EventDisc id={`pack-${e.slug}`} name={e.name} tag={e.category} ring={e.ring} face="var(--paper)" className="w-24" />
                </div>
                <p className="mono-sm mt-2 uppercase text-muted">Card {k + 1} of {n}</p>
                <p className="font-condensed text-2xl leading-none">{e.name}</p>
                <p className="mt-1 text-sm font-bold">{fmtDuration(e.minutes)}</p>
                <p className="text-xs text-muted">{e.category} · in at {e.checkedInAt}</p>
              </div>
            );
          })
        )}
      </div>
      <Rise d={300}>
        <p className="opacity-80">{open ? "Tap the right side to keep going." : "One card for every event you checked into."}</p>
      </Rise>
    </Pad>
  );
}

/* 5 ─ Fest status */
function Status({ d }: { d: WrappedData }) {
  return (
    <Pad className="items-center text-center">
      <Rise>
        <p className="mono-label uppercase">Your fest status</p>
      </Rise>
      <div className="charm-drop my-auto w-48">
        <Charm kind={d.status.charm} />
      </div>
      <Rise d={700}>
        <h2 className="font-display text-[clamp(3rem,15vw,5rem)] leading-[0.9]">{d.status.title}</h2>
      </Rise>
      <Rise d={900}>
        <p className="mx-auto mt-3 max-w-xs text-lg">{d.status.line}</p>
      </Rise>
      <Rise d={1100}>
        <p className="mt-4 text-xs opacity-70">One of 6 fest statuses, picked from your events, photos and votes.</p>
      </Rise>
    </Pad>
  );
}

/* 6 ─ Photos */
function Photos({ d }: { d: WrappedData }) {
  const tilt = [-6, 4, -2];
  return (
    <Pad>
      <Rise>
        <p className="mono-label uppercase">In the Archive</p>
        <h2 className="font-display mt-2 text-5xl">You were there</h2>
      </Rise>
      <div className="relative my-auto h-[24rem]">
        {d.photos.map((p, k) => (
          <figure
            key={p.number}
            className="photo-drop absolute w-[58%] rounded-[1.1rem] bg-paper p-2 pb-8 text-ink"
            style={{ left: `${[2, 38, 16][k]}%`, top: `${[0, 18, 46][k]}%`, "--r": `${tilt[k]}deg`, "--d": `${300 + k * 220}ms` } as CSSProperties}
          >
            <img src={p.src} alt="" className="aspect-[4/3] w-full rounded-[0.7rem] object-cover" />
            <figcaption className="mono-sm absolute bottom-2 left-3">#{String(p.number).padStart(3, "0")} · {p.caption}</figcaption>
          </figure>
        ))}
      </div>
      <Rise d={1000}>
        <p className="text-lg">
          {d.photos.length} {d.photos.length === 1 ? "photo" : "photos"} of yours made it into the fest&apos;s Archive.
        </p>
      </Rise>
    </Pad>
  );
}

/* 7 ─ Your disc */
function Disc({ d }: { d: WrappedData }) {
  const s = d.song!;
  return (
    <Pad className="items-center text-center">
      <Rise>
        <p className="mono-label uppercase">Your disc on the Jukebox</p>
      </Rise>
      <div className="relative my-auto aspect-square w-[min(80%,20rem)]">
        <div className="disc-spin absolute inset-0 rounded-full bg-ink p-[9%]">
          <img src={s.cover} alt="" className="size-full rounded-full object-cover" />
          <span className="absolute left-1/2 top-1/2 size-[14%] -translate-x-1/2 -translate-y-1/2 rounded-full bg-paper ring-4 ring-ink" />
        </div>
      </div>
      <Rise d={500}>
        <h2 className="font-display text-5xl leading-none">{s.title}</h2>
        <p className="mt-1 text-lg font-semibold">{s.artist}</p>
      </Rise>
      <Rise d={800}>
        <div className="mt-4 flex justify-center gap-2">
          <span className="pill bg-ink text-paper">{s.votes} votes</span>
          <span className="pill bg-paper text-ink">#{s.rank} on the Jukebox</span>
        </div>
        <p className="mt-3 text-sm opacity-90">And you voted {d.votesCast} times for everyone else&apos;s.</p>
      </Rise>
    </Pad>
  );
}

/* 8 ─ Your soundtrack (real Spotify snapshot via Composio) */
function Soundtrack({ d }: { d: WrappedData }) {
  const st = d.soundtrack!;
  const [top, ...rest] = st.artists;
  return (
    <>
      <Contours className="absolute inset-0 size-full opacity-40" colour="var(--mint)" rings={8} />
      <Pad>
        <Rise>
          <p className="mono-label uppercase">Your soundtrack this year</p>
        </Rise>
        <Rise d={150}>
          <p className="mt-3 text-sm opacity-80">Top artist</p>
          <p className="font-display text-[clamp(3.2rem,16vw,5rem)] leading-[0.9] text-mint">{top.name}</p>
        </Rise>
        <ol className="mt-3 flex flex-wrap gap-1.5">
          {rest.map((a, k) => (
            <li key={a.name}>
              <Rise d={350 + k * 90}>
                <span className="pill min-h-8 bg-paper/15 px-3 text-sm text-paper">
                  {k + 2}. {a.name}
                </span>
              </Rise>
            </li>
          ))}
        </ol>
        <div className="mt-auto">
          <Rise d={800}>
            <p className="mono-label uppercase opacity-80">On repeat</p>
          </Rise>
          <ol className="mt-2 space-y-1.5">
            {st.tracks.map((t, k) => (
              <li key={t.url}>
                <Rise d={900 + k * 110}>
                  <div className="flex items-center gap-3 rounded-[1rem] bg-paper py-1.5 pr-1.5 pl-3 text-left text-ink">
                    <span className="font-condensed w-6 text-2xl">{k + 1}</span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate font-bold">{t.name}</span>
                      <span className="block truncate text-xs text-muted">{t.by}</span>
                    </span>
                    {/* only this small button opens Spotify; the rest of the row still taps through the story */}
                    <a
                      href={t.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      data-interactive
                      aria-label={`Open ${t.name} on Spotify`}
                      className="grid size-9 shrink-0 place-items-center rounded-full bg-ink text-paper"
                    >
                      ↗
                    </a>
                  </div>
                </Rise>
              </li>
            ))}
          </ol>
          <Rise d={1500}>
            <p className="mt-3 text-xs opacity-75">
              {st.totals.artists} artists · {st.totals.tracks} tracks in your top lists · {st.source}
            </p>
          </Rise>
        </div>
      </Pad>
    </>
  );
}

/* 9 ─ Fest twin */
function Twin({ d }: { d: WrappedData }) {
  const t = d.twin!;
  return (
    <>
      <Contours className="absolute inset-0 size-full opacity-60" colour="var(--ink)" rings={7} />
      <Pad className="items-center text-center">
        <Rise>
          <p className="mono-label uppercase">Your fest twin</p>
        </Rise>
        <div className="my-auto flex items-center">
          <span className="twin-l grid size-32 place-items-center rounded-full border-4 border-ink bg-paper font-display text-5xl">
            {d.firstName[0]}
          </span>
          <span className="twin-r -ml-8 grid size-32 place-items-center rounded-full border-4 border-ink bg-pink font-display text-5xl text-paper">
            {t.firstName[0]}
          </span>
        </div>
        <Rise d={700}>
          <h2 className="font-display text-[clamp(3rem,14vw,4.6rem)] leading-[0.9]">Meet {t.firstName}</h2>
        </Rise>
        <Rise d={900}>
          <p className="mx-auto mt-3 max-w-xs text-lg">
            You both picked <strong>{t.song}</strong>
            {t.more ? ` and ${t.more} more` : ""}. Same taste, same fest.
          </p>
        </Rise>
        <Rise d={1100}>
          <p className="mt-4 text-xs opacity-75">Twins are opt-in and first names only.</p>
        </Rise>
      </Pad>
    </>
  );
}

/* 9 ─ Receipt */
function Receipt({ d }: { d: WrappedData }) {
  const rows: [string, string][] = [
    ...d.events.map((e) => [e.name, fmtDuration(e.minutes)] as [string, string]),
    ["Photos in the Archive", String(d.photos.length)],
    ...(d.song ? ([["Your disc", `${d.song.votes} votes`]] as [string, string][]) : []),
    ["Votes cast", String(d.votesCast)],
  ];
  return (
    <Pad className="items-center">
      <Rise>
        <p className="mono-label uppercase">Your fest receipt</p>
      </Rise>
      <div className="mt-4 w-full overflow-hidden">
        <div className="receipt-print receipt mx-auto w-[min(100%,20rem)] bg-paper px-5 pt-5 pb-8 font-mono text-[0.8rem] text-ink">
          <p className="text-center font-bold">TECHITHON&apos;27</p>
          <p className="text-center">ATHARVA UNIVERSITY · MUMBAI</p>
          <p className="text-center">{d.date} · PASS HOLDER: {d.firstName.toUpperCase()}</p>
          <p className="my-2 border-t border-dashed border-ink" />
          {rows.map(([k, v]) => (
            <p key={k} className="flex justify-between gap-3">
              <span className="truncate">{k.toUpperCase()}</span>
              <span>{v}</span>
            </p>
          ))}
          <p className="my-2 border-t border-dashed border-ink" />
          <p className="flex justify-between font-bold">
            <span>TOTAL TIME</span>
            <span>~{fmtDuration(d.minutes)}</span>
          </p>
          <p className="flex justify-between font-bold">
            <span>STATUS</span>
            <span>{d.status.title.toUpperCase()}</span>
          </p>
          <div className="mt-4 flex h-10 items-end justify-center gap-[2px]" aria-hidden="true">
            {Array.from({ length: 42 }, (_, k) => (
              <span key={k} className="bg-ink" style={{ width: (k * 7) % 3 === 0 ? 3 : 1.5, height: "100%" }} />
            ))}
          </div>
          <p className="mt-2 text-center">THANK YOU FOR SHOWING UP</p>
        </div>
      </div>
    </Pad>
  );
}

/* 10 ─ The whole fest (real numbers) */
function Fest({ d }: { d: WrappedData }) {
  const f = d.fest;
  const stats = [
    f.passes ? { n: f.passes, l: "event passes" } : null,
    f.photos ? { n: f.photos, l: "photos in the Archive" } : null,
    f.songs ? { n: f.songs, l: "songs on the Jukebox" } : null,
  ].filter(Boolean) as { n: number; l: string }[];
  return (
    <>
      <Contours className="absolute inset-0 size-full opacity-50" colour="var(--sun)" rings={11} />
      <Pad>
        <Rise>
          <p className="mono-label uppercase">Meanwhile, at Atharva</p>
          <h2 className="font-display mt-2 text-5xl text-sun">The whole fest</h2>
        </Rise>
        <ul className="my-auto space-y-5">
          {stats.map((s, k) => (
            <li key={s.l}>
              <Rise d={300 + k * 200}>
                <p className="font-display text-7xl leading-none tabular-nums">
                  <Count to={s.n} />
                </p>
                <p className="text-lg font-semibold">{s.l}</p>
              </Rise>
            </li>
          ))}
          {f.topSong && (
            <li>
              <Rise d={900}>
                <p className="mono-label uppercase opacity-80">#1 on the Jukebox</p>
                <p className="text-2xl font-bold">{f.topSong}</p>
              </Rise>
            </li>
          )}
          {f.busiestEvent && (
            <li>
              <Rise d={1050}>
                <p className="mono-label uppercase opacity-80">Busiest arena</p>
                <p className="text-2xl font-bold">{f.busiestEvent}</p>
              </Rise>
            </li>
          )}
          {!stats.length && !f.topSong && (
            <li>
              <Rise d={300}>
                <p className="text-2xl font-bold">The fest numbers fill in live on 11 Dec.</p>
              </Rise>
            </li>
          )}
        </ul>
        <Rise d={1200}>
          <p className="text-xs opacity-75">{f.live ? "Live numbers from the Archive, Jukebox and registrations." : "Shown live once the fest starts."}</p>
        </Rise>
      </Pad>
    </>
  );
}

/* 11 ─ Share */
function Share({ d, onReplay }: { d: WrappedData; onReplay: () => void }) {
  return (
    <Pad className="items-center pt-16">
      <Rise>
        <p className="mono-label uppercase">That&apos;s a wrap</p>
      </Rise>
      <div className="mt-3 w-[min(62%,15rem)]">
        <Rise d={200}>
          <ShareCard d={d} onReplay={onReplay} />
        </Rise>
      </div>
    </Pad>
  );
}

export function buildSlides(d: WrappedData, onReplay: () => void): Slide[] {
  const s: (Slide | false)[] = [
    { key: "intro", bg: "bg-grape", fg: "text-paper", label: "Intro", seconds: 6, node: <Intro d={d} /> },
    d.events.length > 0 && { key: "first", bg: "bg-sun", label: "Your intro event", node: <IntroEvent d={d} /> },
    d.events.length > 0 && { key: "minutes", bg: "bg-mint", label: "Time at the fest", node: <Minutes d={d} /> },
    d.events.length > 0 && { key: "pack", bg: "bg-ink", fg: "text-paper", label: "Your event pack", wait: true, node: <Pack d={d} /> },
    { key: "status", bg: "bg-lilac", label: "Your fest status", node: <Status d={d} /> },
    d.photos.length > 0 && { key: "photos", bg: "bg-tangerine", label: "Your photos", node: <Photos d={d} /> },
    !!d.song && { key: "disc", bg: "bg-pink", fg: "text-paper", label: "Your disc", node: <Disc d={d} /> },
    !!d.soundtrack && { key: "soundtrack", bg: "bg-ink", fg: "text-paper", label: "Your soundtrack", seconds: 9, node: <Soundtrack d={d} /> },
    !!d.twin && { key: "twin", bg: "bg-sky", label: "Your fest twin", node: <Twin d={d} /> },
    { key: "receipt", bg: "bg-butter", label: "Your fest receipt", seconds: 8, node: <Receipt d={d} /> },
    { key: "fest", bg: "bg-grape", fg: "text-paper", label: "The whole fest", node: <Fest d={d} /> },
    { key: "share", bg: "bg-ink", fg: "text-paper", label: "Share your Wrapped", wait: true, node: <Share d={d} onReplay={onReplay} /> },
  ];
  return s.filter(Boolean) as Slide[];
}
