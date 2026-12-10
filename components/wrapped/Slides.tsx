"use client";

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { EventDisc } from "@/components/about/EventDisc";
import { AURAS } from "./Aura";
import { Charm } from "./Charm";
import { ShareCard } from "./ShareCard";
import type { Slide } from "./Story";
import { fmtDuration, type WrappedData } from "@/lib/wrapped/types";

/*
 * Wrapped v2 slides (D-020), measured from Spotify Wrapped 2026:
 * one idea per slide, teaser → reveal pairs, giant glowing numbers that count up with a
 * changing label, big numbered lists that stagger in, a foil card pack, a summary poster.
 * All art and copy are ours.
 */

function Rise({ d = 0, className = "", children }: { d?: number; className?: string; children: ReactNode }) {
  return (
    <div className={`rise ${className}`} style={{ "--d": `${d}ms` } as CSSProperties}>
      {children}
    </div>
  );
}

const Center = ({ children, className = "" }: { children: ReactNode; className?: string }) => (
  <div className={`relative z-10 flex flex-1 flex-col items-center justify-center px-7 pt-16 pb-24 text-center ${className}`}>{children}</div>
);

const WIDE = { fontStretch: "112%" } as CSSProperties;

/** Bold one-liner + tiny grey subline (the Wrapped "teaser" slide) */
function Teaser({ title, sub, colour = "text-paper" }: { title: ReactNode; sub?: string; colour?: string }) {
  return (
    <Center>
      <Rise>
        <h2 className={`text-[clamp(1.6rem,7.4vw,2.2rem)] leading-[1.08] font-extrabold tracking-tight ${colour}`} style={WIDE}>
          {title}
        </h2>
      </Rise>
      {sub && (
        <Rise d={450}>
          <p className="mt-2 text-sm text-paper/60">{sub}</p>
        </Rise>
      )}
    </Center>
  );
}

/** Count-up with a label that changes as it climbs ("Nice" → "On fire" → "Legend") */
function CountUp({ to, ms = 3800, labels, colour }: { to: number; ms?: number; labels: string[]; colour: string }) {
  const num = useRef<HTMLSpanElement>(null);
  const [label, setLabel] = useState(labels[0]);
  useEffect(() => {
    const el = num.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      el.textContent = to.toLocaleString("en-IN");
      return;
    }
    let raf = 0;
    const t0 = performance.now() + 350;
    const step = (now: number) => {
      const p = Math.min(Math.max((now - t0) / ms, 0), 1);
      const eased = 1 - Math.pow(1 - p, 2.4);
      el.textContent = Math.round(to * eased).toLocaleString("en-IN");
      setLabel(labels[Math.min(labels.length - 1, Math.floor(eased * labels.length * 0.999))]);
      if (p < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [to, ms, labels]);
  return (
    <>
      <p key={label} className="label-pop text-sm font-bold" style={{ color: colour }}>
        {label}
      </p>
      <p className="glow-num mt-1 text-[clamp(5rem,26vw,8.5rem)] leading-none font-black tabular-nums" style={{ color: colour, ...WIDE }}>
        <span ref={num}>0</span>
      </p>
    </>
  );
}

/** Big numbered list with thin dividers, rows stagger in (Wrapped "top genres") */
function BigList({ title, rows, colour }: { title: string; rows: { main: string; side?: string; sub?: string }[]; colour: string }) {
  return (
    <div className="relative z-10 flex flex-1 flex-col justify-center px-6 pt-16 pb-24">
      <Rise>
        <h2 className="text-center text-lg font-extrabold" style={{ color: colour, ...WIDE }}>
          {title}
        </h2>
      </Rise>
      <ol className="mt-4 border-t border-paper/25">
        {rows.map((r, k) => (
          <li key={r.main} className="border-b border-paper/25">
            <Rise d={250 + k * 180} className="flex items-center gap-3 py-3 text-left">
              <span className="w-5 text-sm opacity-70">{k + 1}</span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-[clamp(1.25rem,6.2vw,1.7rem)] leading-tight font-extrabold" style={{ ...WIDE, color: k === 0 ? colour : undefined }}>
                  {r.main}
                </span>
                {r.sub && <span className="block truncate text-xs text-paper/60">{r.sub}</span>}
              </span>
              {r.side && <span className="text-sm font-bold opacity-90">{r.side}</span>}
            </Rise>
          </li>
        ))}
      </ol>
    </div>
  );
}

/* ── Slides ─────────────────────────────────────────────────────────────── */

function Intro({ d }: { d: WrappedData }) {
  return (
    <Center>
      <div className="orb-in grid size-24 place-items-center rounded-full bg-paper font-condensed text-3xl text-grape">T&apos;27</div>
      <Rise d={1500}>
        <h2 className="mt-8 text-[clamp(1.7rem,8vw,2.4rem)] font-extrabold text-lilac" style={WIDE}>
          Buckle up, {d.firstName}
        </h2>
      </Rise>
      <Rise d={2100}>
        <p className="mt-2 text-sm text-paper/60">{d.demo ? "Sample story · " : ""}Your TECHITHON&apos;27, wrapped.</p>
      </Rise>
    </Center>
  );
}

function FirstScan({ d }: { d: WrappedData }) {
  const e = d.events[0];
  return (
    <Center>
      <Rise>
        <p className="text-sm text-paper/70">Let&apos;s start at the very beginning</p>
      </Rise>
      <Rise d={300}>
        <p className="glow-num mt-1 text-[clamp(2.6rem,13vw,4rem)] leading-none font-black text-sun" style={WIDE}>
          Day {e.day} · {e.checkedInAt}
        </p>
      </Rise>
      <div className="spin-in my-6 w-[min(62%,15rem)]">
        <EventDisc id={`w-${e.slug}`} name={e.name} tag={e.category} ring={e.ring} face="var(--paper)" className="w-full" />
      </div>
      <Rise d={1100}>
        <p className="text-sm text-paper/70">Your first scan at the door</p>
        <p className="text-2xl font-extrabold" style={WIDE}>
          {e.name}
        </p>
      </Rise>
    </Center>
  );
}

const MIN_LABELS = ["Nice", "Going strong", "On fire", "Legend"];

function Minutes({ d }: { d: WrappedData }) {
  return (
    <Center>
      <CountUp to={d.minutes} labels={MIN_LABELS} colour="var(--sky)" />
      <Rise d={300}>
        <p className="mt-1 text-xl font-extrabold text-sky" style={WIDE}>
          minutes in the arenas
        </p>
      </Rise>
      <Rise d={1600}>
        <p className="mt-3 text-sm text-paper/60">
          ~{fmtDuration(d.minutes)} across {d.events.length} events
        </p>
      </Rise>
    </Center>
  );
}

function TopEvents({ d }: { d: WrappedData }) {
  const rows = [...d.events]
    .sort((a, b) => b.minutes - a.minutes)
    .map((e) => ({ main: e.name, side: fmtDuration(e.minutes), sub: `${e.category} · in at ${e.checkedInAt}` }));
  return <BigList title="Your top events" rows={rows} colour="var(--sun)" />;
}

/* Foil pack → rip → cards #n…#1, tap to flip (Wrapped trading-card pack) */
function Pack({ d }: { d: WrappedData }) {
  const order = [...d.events].sort((a, b) => b.minutes - a.minutes);
  const n = order.length;
  const [phase, setPhase] = useState<"sealed" | "ripping" | "open">("sealed");
  const [k, setK] = useState(n - 1); // countdown #n → #1
  const [flipped, setFlipped] = useState(false);
  const start = useRef<number | null>(null);
  const rip = () => {
    if (phase !== "sealed") return;
    setPhase("ripping");
    setTimeout(() => setPhase("open"), 650);
  };
  const e = order[k];
  return (
    <Center className="pb-28">
      {phase !== "open" ? (
        <>
          <button
            type="button"
            data-interactive
            onClick={rip}
            onPointerDown={(ev) => (start.current = ev.clientY)}
            onPointerUp={(ev) => {
              if (start.current !== null && start.current - ev.clientY > 30) rip();
              start.current = null;
            }}
            aria-label="Rip open your event card pack"
            className={`pack-float relative h-[22rem] w-[15rem] ${phase === "ripping" ? "pack-ripping" : ""}`}
          >
            <span className="foil absolute inset-0 rounded-[0.6rem]" />
            <span className="pack-strip foil absolute inset-x-0 top-0 h-7 rounded-t-[0.6rem] border-b border-dashed border-ink/40" />
            <span className="absolute inset-0 flex flex-col p-5 pt-10 text-left text-ink">
              <span className="font-condensed text-[3.6rem] leading-[0.86]">
                Your
                <br />
                top {n}
                <br />
                events
              </span>
              <span className="mt-auto flex items-end justify-between">
                <span className="mono-sm font-bold uppercase">Event card pack</span>
                <span className="mono-sm">#1–{n}</span>
              </span>
              <span className="absolute right-3 top-10 font-condensed text-xl [writing-mode:vertical-rl]">TECHITHON&apos;27 WRAPPED</span>
            </span>
          </button>
          <p className="mt-5 text-sm text-paper/70">
            Swipe up or tap to rip open
            <br />
            <span className="opacity-60">*crinkle crinkle*</span>
          </p>
        </>
      ) : (
        <>
          <p className="font-condensed text-3xl text-lilac">#{k + 1}</p>
          <div className="relative mt-2 h-[23rem] w-[17rem]" data-interactive>
            {k > 0 && <span className="absolute inset-0 translate-x-3 translate-y-2 rounded-[1.4rem] bg-lilac/40" />}
            {k > 1 && <span className="absolute inset-0 translate-x-6 translate-y-4 rounded-[1.4rem] bg-lilac/20" />}
            <button key={e.slug} type="button" onClick={() => setFlipped((f) => !f)} aria-label={`${e.name} card. Tap to flip.`} className="card-deal absolute inset-0 [perspective:1000px]">
              <span className={`card-3d relative block size-full ${flipped ? "is-flipped" : ""}`}>
                <span className="card-face absolute inset-0 flex flex-col rounded-[1.4rem] bg-[#1d1924] p-4 pr-12 text-left">
                  <span className={`mx-auto grid size-36 place-items-center rounded-full ring-4 ring-paper/70 ${e.colour}`}>
                    <EventDisc id={`card-${e.slug}`} name={e.name} tag={e.category} ring={e.ring} face="var(--paper)" className="w-28" />
                  </span>
                  <span className="font-condensed mt-3 text-[2.6rem] leading-[0.88] text-lilac">{e.name}</span>
                  <span className="mt-auto grid grid-cols-2 gap-2 border-t border-paper/20 pt-2">
                    <span>
                      <span className="mono-sm block text-lilac">TIME</span>
                      <span className="font-condensed text-2xl">{fmtDuration(e.minutes)}</span>
                    </span>
                    <span>
                      <span className="mono-sm block text-lilac">IN AT</span>
                      <span className="font-condensed text-2xl">{e.checkedInAt}</span>
                    </span>
                  </span>
                  <span className="foil absolute inset-y-3 right-2 w-8 rounded-[0.8rem]">
                    <span className="absolute inset-0 flex items-center justify-center font-condensed text-sm text-ink [writing-mode:vertical-rl]">
                      TECHITHON&apos;27 WRAPPED · #{k + 1}
                    </span>
                  </span>
                </span>
                <span className="card-face card-back absolute inset-0 flex flex-col justify-center rounded-[1.4rem] bg-lilac p-5 text-left text-ink">
                  <span className="mono-sm uppercase">
                    Card {n - k} of {n}
                  </span>
                  <span className="font-condensed mt-1 text-4xl leading-none">{e.name}</span>
                  <span className="mt-3 text-sm">
                    {e.category} · Day {e.day}. You scanned in at {e.checkedInAt} and spent ~{fmtDuration(e.minutes)} here.
                  </span>
                </span>
              </span>
            </button>
          </div>
          <div className="mt-5 flex items-center gap-2" data-interactive>
            <button type="button" onClick={() => setFlipped((f) => !f)} className="rounded-full bg-paper/15 px-4 py-2 text-sm">
              Tap to flip
            </button>
            {k > 0 && (
              <button
                type="button"
                onClick={() => {
                  setFlipped(false);
                  setK(k - 1);
                }}
                className="rounded-full bg-paper px-4 py-2 text-sm font-bold text-ink"
              >
                Next card →
              </button>
            )}
          </div>
        </>
      )}
    </Center>
  );
}

const CHARMS = ["hop", "heart", "moon", "star", "camera", "spark"];

function StatusTeaser() {
  return (
    <Center>
      <div className="relative mb-8 h-56 w-full">
        {CHARMS.map((c, k) => (
          <div
            key={c}
            className="charm-float absolute w-20"
            style={{ left: `${[6, 60, 30, 70, 12, 44][k]}%`, top: `${[0, 4, 30, 52, 58, 70][k]}%`, "--d": `${k * 120}ms`, "--r": `${[-12, 10, -4, 14, -8, 6][k]}deg` } as CSSProperties}
          >
            <Charm kind={c} />
          </div>
        ))}
      </div>
      <Rise d={500}>
        <h2 className="text-[clamp(1.6rem,7.4vw,2.2rem)] leading-[1.08] font-extrabold" style={WIDE}>
          You and the fest had chemistry
        </h2>
      </Rise>
      <Rise d={900}>
        <p className="mt-2 text-sm text-paper/60">So, what&apos;s your fest status?</p>
      </Rise>
    </Center>
  );
}

function Status({ d }: { d: WrappedData }) {
  return (
    <Center>
      <Rise>
        <p className="text-sm text-paper/70">Your fest status</p>
        <h2 className="text-[clamp(2rem,10vw,3rem)] leading-none font-black text-sun" style={WIDE}>
          {d.status.title}
        </h2>
      </Rise>
      <div className="charm-spin my-7 w-44">
        <Charm kind={d.status.charm} />
      </div>
      <Rise d={900}>
        <p className="mx-auto max-w-[18rem] text-sm text-paper/80">{d.status.line}</p>
      </Rise>
    </Center>
  );
}

function Photos({ d }: { d: WrappedData }) {
  const [hero, ...rest] = d.photos;
  return (
    <div className="relative flex flex-1 flex-col">
      <img src={hero.src} alt="" className="kenburns absolute inset-0 size-full object-cover" />
      <div className="absolute inset-0" style={{ background: "linear-gradient(to top, #141118 18%, rgb(20 17 24 / 0.6) 55%, transparent 75%, rgb(20 17 24 / 0.85))" }} />
      <div className="relative z-10 mt-auto px-7 pb-24 text-center">
        <Rise d={300}>
          <p className="mono-sm text-sun">#{String(hero.number).padStart(3, "0")} · THE ARCHIVE</p>
          <h2 className="mt-1 text-[clamp(1.7rem,8vw,2.4rem)] leading-[1.05] font-extrabold" style={WIDE}>
            You were there. It&apos;s on record.
          </h2>
        </Rise>
        <Rise d={700}>
          <div className="mt-4 flex justify-center gap-2">
            {rest.map((p) => (
              <img key={p.number} src={p.src} alt="" className="size-14 rounded-[0.6rem] object-cover ring-2 ring-paper/60" />
            ))}
          </div>
          <p className="mt-3 text-sm text-paper/70">{d.photos.length} of your photos made the fest&apos;s Archive.</p>
        </Rise>
      </div>
    </div>
  );
}

function TopArtist({ d }: { d: WrappedData }) {
  const st = d.soundtrack!;
  return (
    <Center>
      <Rise>
        <p className="text-sm text-paper/70">Your top artist on Spotify</p>
      </Rise>
      <Rise d={250}>
        <p className="glow-num mt-1 text-[clamp(3.6rem,18vw,5.6rem)] leading-[0.9] font-black text-mint" style={WIDE}>
          {st.artists[0].name}
        </p>
      </Rise>
      <Rise d={800}>
        <div className="mt-6 flex flex-wrap justify-center gap-1.5">
          {st.artists.slice(1).map((a, k) => (
            <span key={a.name} className="rounded-full bg-paper/12 px-3 py-1 text-sm">
              {k + 2}. {a.name}
            </span>
          ))}
        </div>
      </Rise>
      <Rise d={1100}>
        <p className="mt-4 text-xs text-paper/55">{st.source}</p>
      </Rise>
    </Center>
  );
}

function TopSongs({ d }: { d: WrappedData }) {
  const st = d.soundtrack!;
  return (
    <div className="relative flex flex-1 flex-col">
      <BigList title="Your top songs" colour="var(--mint)" rows={st.tracks.map((t) => ({ main: t.name, sub: t.by }))} />
      <div className="absolute inset-x-6 bottom-[4.6rem] z-20 flex justify-center gap-1.5" data-interactive>
        {st.tracks.map((t, k) => (
          <a key={t.url} href={t.url} target="_blank" rel="noopener noreferrer" aria-label={`Open ${t.name} on Spotify`} className="grid h-8 min-w-8 place-items-center rounded-full bg-paper/15 px-2 text-xs">
            {k + 1} ↗
          </a>
        ))}
      </div>
    </div>
  );
}

function Disc({ d }: { d: WrappedData }) {
  const s = d.song!;
  return (
    <Center>
      <Rise>
        <p className="text-sm text-paper/70">Your disc on the Jukebox</p>
      </Rise>
      <div className="relative my-6 aspect-square w-[min(66%,16rem)]">
        <div className="disc-spin absolute inset-0 rounded-full bg-black p-[9%] ring-2 ring-paper/20">
          <img src={s.cover} alt="" className="size-full rounded-full object-cover" />
          <span className="absolute left-1/2 top-1/2 size-[14%] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#141118] ring-4 ring-paper/70" />
        </div>
      </div>
      <Rise d={500}>
        <h2 className="text-[clamp(2rem,10vw,3rem)] leading-none font-black text-pink" style={WIDE}>
          {s.title}
        </h2>
        <p className="mt-1 text-sm text-paper/70">{s.artist}</p>
        <p className="mt-3 text-sm">
          <b>{s.votes} votes</b> · #{s.rank} on the Jukebox · you voted {d.votesCast} times
        </p>
      </Rise>
    </Center>
  );
}

function Twin({ d }: { d: WrappedData }) {
  const t = d.twin!;
  return (
    <Center>
      <div className="relative my-4 flex items-center">
        <span className="twin-l grid size-28 place-items-center rounded-full bg-paper font-condensed text-5xl text-ink ring-4 ring-sky">{d.firstName[0]}</span>
        <span className="twin-r -ml-6 grid size-28 place-items-center rounded-full bg-pink font-condensed text-5xl text-paper ring-4 ring-sky">{t.firstName[0]}</span>
      </div>
      <Rise d={600}>
        <p className="text-sm text-paper/70">Your fest twin is</p>
        <h2 className="text-[clamp(2.6rem,13vw,4rem)] leading-none font-black text-sky" style={WIDE}>
          {t.firstName}
        </h2>
      </Rise>
      <Rise d={1000}>
        <p className="mx-auto mt-3 max-w-[17rem] text-sm text-paper/80">
          You both picked <b>{t.song}</b>
          {t.more ? ` and ${t.more} more` : ""}. Same taste, same fest.
        </p>
        <p className="mt-2 text-xs text-paper/50">Twins are opt-in and first names only.</p>
      </Rise>
    </Center>
  );
}

function Receipt({ d }: { d: WrappedData }) {
  const rows: [string, string][] = [
    ...d.events.map((e) => [e.name, fmtDuration(e.minutes)] as [string, string]),
    ["Photos in the Archive", String(d.photos.length)],
    ...(d.song ? ([["Your disc", `${d.song.votes} votes`]] as [string, string][]) : []),
    ...(d.soundtrack ? ([["Top artist", d.soundtrack.artists[0].name]] as [string, string][]) : []),
  ];
  return (
    <Center className="justify-start pt-20">
      <Rise>
        <p className="text-sm text-paper/70">Here are your receipts</p>
      </Rise>
      <div className="mt-3 w-full overflow-hidden">
        <div className="receipt-print receipt mx-auto w-[min(100%,19rem)] bg-paper px-5 pt-5 pb-8 text-left font-mono text-[0.78rem] text-ink">
          <p className="text-center font-bold">TECHITHON&apos;27</p>
          <p className="text-center">ATHARVA UNIVERSITY · MUMBAI</p>
          <p className="text-center">
            {d.date} · PASS: {d.firstName.toUpperCase()}
          </p>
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
          <div className="mt-4 flex h-9 items-end justify-center gap-[2px]" aria-hidden="true">
            {Array.from({ length: 40 }, (_, k) => (
              <span key={k} className="bg-ink" style={{ width: (k * 7) % 3 === 0 ? 3 : 1.5, height: "100%" }} />
            ))}
          </div>
          <p className="mt-2 text-center">THANK YOU FOR SHOWING UP</p>
        </div>
      </div>
    </Center>
  );
}

function Fest({ d }: { d: WrappedData }) {
  const f = d.fest;
  const rows = [
    f.passes ? { main: f.passes.toLocaleString("en-IN"), sub: "event passes" } : null,
    f.photos ? { main: f.photos.toLocaleString("en-IN"), sub: "photos in the Archive" } : null,
    f.songs ? { main: f.songs.toLocaleString("en-IN"), sub: "songs on the Jukebox" } : null,
    f.topSong ? { main: f.topSong, sub: "#1 on the Jukebox" } : null,
    f.busiestEvent ? { main: f.busiestEvent, sub: "busiest arena" } : null,
  ].filter(Boolean) as { main: string; sub: string }[];
  if (!rows.length) return <Teaser title="Meanwhile, at Atharva…" sub="The whole-fest numbers fill in live on 11 Dec." colour="text-sun" />;
  return <BigList title="Meanwhile, at Atharva" rows={rows} colour="var(--sun)" />;
}

function Outro() {
  return (
    <Center>
      <div className="orb-in grid size-20 place-items-center rounded-full bg-paper font-condensed text-2xl text-grape">T&apos;27</div>
      <Rise d={700}>
        <h2 className="mt-6 text-[clamp(1.8rem,8.4vw,2.5rem)] font-extrabold" style={WIDE}>
          Whew, what a fest
        </h2>
      </Rise>
      <Rise d={1100}>
        <p className="mt-2 text-sm text-paper/60">Now go bask in your glory.</p>
      </Rise>
    </Center>
  );
}

function Share({ d, onReplay }: { d: WrappedData; onReplay: () => void }) {
  return (
    <div className="relative z-10 flex flex-1 flex-col items-center px-6 pt-16 pb-6">
      <Rise>
        <p className="text-sm font-bold text-sun">Your fest, wrapped</p>
      </Rise>
      <div className="mt-3 w-[min(68%,16rem)]">
        <Rise d={200}>
          <ShareCard d={d} onReplay={onReplay} />
        </Rise>
      </div>
    </div>
  );
}

export function buildSlides(d: WrappedData, onReplay: () => void): Slide[] {
  const ev = d.events.length > 0;
  const s: (Slide | false)[] = [
    { key: "intro", label: "Intro", aura: AURAS.grape, seconds: 4.5, node: <Intro d={d} /> },
    ev && { key: "first", label: "Your first scan", aura: AURAS.sunset, share: true, node: <FirstScan d={d} /> },
    ev && { key: "t-min", label: "Teaser", aura: AURAS.mint, auraFocus: "bottom", seconds: 3.5, node: <Teaser title="You showed up. A lot." sub="We kept a tally." colour="text-mint" /> },
    ev && { key: "minutes", label: "Minutes at the fest", aura: AURAS.mint, share: true, node: <Minutes d={d} /> },
    ev && { key: "top-events", label: "Your top events", aura: AURAS.sunset, auraFocus: "top", share: true, node: <TopEvents d={d} /> },
    ev && { key: "t-pack", label: "Teaser", aura: AURAS.lilac, auraFocus: "bottom", seconds: 3.5, node: <Teaser title={`You checked into ${d.events.length} events`} sub="Your cards are sealed inside." colour="text-lilac" /> },
    ev && { key: "pack", label: "Your event card pack", aura: AURAS.lilac, wait: true, node: <Pack d={d} /> },
    { key: "t-status", label: "Teaser", aura: AURAS.candy, seconds: 4, node: <StatusTeaser /> },
    { key: "status", label: "Your fest status", aura: AURAS.candy, share: true, node: <Status d={d} /> },
    d.photos.length > 0 && { key: "photos", label: "Your photos", share: true, node: <Photos d={d} /> },
    !!d.soundtrack && { key: "t-sound", label: "Teaser", aura: AURAS.ocean, auraFocus: "bottom", seconds: 3.5, node: <Teaser title="Your phone had a soundtrack too" sub="Straight from your Spotify." colour="text-mint" /> },
    !!d.soundtrack && { key: "artist", label: "Your top artist", aura: AURAS.ocean, share: true, node: <TopArtist d={d} /> },
    !!d.soundtrack && { key: "songs", label: "Your top songs", aura: AURAS.ocean, auraFocus: "top", share: true, seconds: 7, node: <TopSongs d={d} /> },
    !!d.song && { key: "disc", label: "Your disc", aura: AURAS.candy, share: true, node: <Disc d={d} /> },
    !!d.twin && { key: "t-twin", label: "Teaser", aura: AURAS.ocean, seconds: 3.5, node: <Teaser title="Don't panic, but you have a twin" sub="Fest-ically speaking." colour="text-sky" /> },
    !!d.twin && { key: "twin", label: "Your fest twin", aura: AURAS.ocean, share: true, node: <Twin d={d} /> },
    { key: "receipt", label: "Your receipts", aura: AURAS.grape, auraFocus: "bottom", seconds: 7, share: true, node: <Receipt d={d} /> },
    { key: "fest", label: "The whole fest", aura: AURAS.sunset, auraFocus: "top", node: <Fest d={d} /> },
    { key: "outro", label: "Outro", aura: AURAS.grape, seconds: 4, node: <Outro /> },
    { key: "share", label: "Share your Wrapped", aura: AURAS.grape, auraFocus: "bottom", wait: true, node: <Share d={d} onReplay={onReplay} /> },
  ];
  return s.filter(Boolean) as Slide[];
}
