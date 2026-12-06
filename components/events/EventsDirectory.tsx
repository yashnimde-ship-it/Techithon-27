"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { EventArt } from "./EventArt";
import { EventModal } from "./EventModal";
import { PassBar } from "./PassBar";
import {
  CATEGORIES,
  EVENTS,
  SAMPLE_DATA,
  bySlug,
  clashes,
  isFree,
  priceRange,
  slotLabel,
  type Category,
  type FestEvent,
} from "@/lib/events/catalog";
import { cart, useCart } from "@/lib/events/cart";
import { seatsLeft, useSeats } from "@/lib/events/useSeats";

type Fee = "all" | "free" | "paid";
type Entry = "all" | "solo" | "team";

/** Layout follows the reference directory: title + live counter, one filter box, 3-up card grid, split pop-up. */
export function EventsDirectory() {
  const lines = useCart();
  const taken = useSeats();
  const [q, setQ] = useState("");
  const [cat, setCat] = useState<Category | "all">("all");
  const [day, setDay] = useState<"all" | "1" | "2">("all");
  const [fee, setFee] = useState<Fee>("all");
  const [entry, setEntry] = useState<Entry>("all");
  const [open, setOpen] = useState<FestEvent | null>(null);

  const shown = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return EVENTS.filter((e) => {
      if (cat !== "all" && e.category !== cat) return false;
      if (day !== "all" && String(e.day) !== day) return false;
      if (fee === "free" && !isFree(e)) return false;
      if (fee === "paid" && isFree(e)) return false;
      const team = e.options.some((o) => o.players.max > 1);
      const soloOk = e.options.some((o) => o.players.max === 1);
      if (entry === "solo" && !soloOk) return false;
      if (entry === "team" && !team) return false;
      if (!needle) return true;
      return [e.name, e.blurb, e.category, e.mode, `day ${e.day}`].join(" ").toLowerCase().includes(needle);
    });
  }, [q, cat, day, fee, entry]);

  const count = (c: Category) => EVENTS.filter((e) => e.category === c).length;
  const filtered = q || cat !== "all" || day !== "all" || fee !== "all" || entry !== "all";
  const reset = () => {
    setQ("");
    setCat("all");
    setDay("all");
    setFee("all");
    setEntry("all");
  };

  return (
    <main className="mx-auto max-w-[84rem] px-4 pb-40 pt-24 sm:px-8 sm:pt-28">
      <Link href="/" className="pill border-2 border-ink bg-paper">
        <span aria-hidden="true">←</span> Back to home
      </Link>

      <header className="mt-6 flex flex-wrap items-end justify-between gap-4 border-b-[3px] border-ink pb-5">
        <div>
          <p className="hand text-2xl sm:text-3xl">pick your battles</p>
          <h1 className="font-display text-[clamp(3rem,10vw,7.5rem)]">Events</h1>
        </div>
        <p className="pill bg-ink text-paper" aria-live="polite">
          {shown.length} of {EVENTS.length} events
        </p>
      </header>

      {SAMPLE_DATA && (
        <p className="mt-4 rounded-full bg-butter px-4 py-2 text-sm font-semibold">
          Sample line-up. The final events, fees and timings are being confirmed.
        </p>
      )}

      {/* Filter box */}
      <section aria-label="Find an event" className="mt-6 rounded-[2rem] border-2 border-ink bg-paper-dark p-4 sm:p-6">
        <label className="relative block">
          <span className="sr-only">Search events</span>
          <span aria-hidden="true" className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-lg">
            ⌕
          </span>
          <input
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search events or keywords"
            className="field min-h-13 pl-11"
          />
        </label>

        <div className="mt-4 grid gap-3 border-t-2 border-ink/10 pt-4 sm:grid-cols-2 lg:grid-cols-4">
          <Select label="Category" value={cat} onChange={(v) => setCat(v as Category | "all")}>
            <option value="all">All categories ({EVENTS.length})</option>
            {CATEGORIES.filter(count).map((c) => (
              <option key={c} value={c}>
                {c} ({count(c)})
              </option>
            ))}
          </Select>
          <Select label="Day" value={day} onChange={(v) => setDay(v as "all" | "1" | "2")}>
            <option value="all">Both days</option>
            <option value="1">Day 1</option>
            <option value="2">Day 2</option>
          </Select>
          <Select label="Entry" value={entry} onChange={(v) => setEntry(v as Entry)}>
            <option value="all">Solo and team</option>
            <option value="solo">Solo</option>
            <option value="team">Team</option>
          </Select>
          <Select label="Fee type" value={fee} onChange={(v) => setFee(v as Fee)}>
            <option value="all">All fees (free and paid)</option>
            <option value="free">Free only</option>
            <option value="paid">Paid only</option>
          </Select>
        </div>

        <div className="mt-4 flex flex-wrap gap-2 border-t-2 border-ink/10 pt-4">
          {CATEGORIES.filter(count).map((c) => (
            <button
              key={c}
              type="button"
              aria-pressed={cat === c}
              onClick={() => setCat(cat === c ? "all" : c)}
              className="pill min-h-9 border-2 border-ink bg-paper px-3.5 text-sm"
            >
              {c}
            </button>
          ))}
          {filtered && (
            <button type="button" onClick={reset} className="pill min-h-9 px-3.5 text-sm underline underline-offset-4 bg-transparent">
              Clear filters
            </button>
          )}
        </div>
      </section>

      {/* Card grid */}
      {shown.length ? (
        <ul className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {shown.map((e) => {
            const left = seatsLeft(e.seats, taken, e.slug);
            const line = lines.find((l) => l.slug === e.slug);
            const clash = !line && lines.some((l) => clashes(e, bySlug(l.slug)!));
            return (
              <li key={e.slug}>
                <Card event={e} left={left} added={Boolean(line)} clash={clash} onOpen={() => setOpen(e)} />
              </li>
            );
          })}
        </ul>
      ) : (
        <div className="mt-10 rounded-[2rem] border-2 border-dashed border-ink/30 p-10 text-center">
          <p className="font-display text-3xl">Nothing matches that</p>
          <p className="mt-2 text-muted">Try a different word, or clear the filters to see every event.</p>
          <button type="button" onClick={reset} className="pill mt-5 bg-ink text-paper">
            Clear filters
          </button>
        </div>
      )}

      <EventModal
        event={open}
        left={open ? seatsLeft(open.seats, taken, open.slug) : 0}
        lines={lines}
        onClose={() => setOpen(null)}
      />
      <PassBar lines={lines} />
    </main>
  );
}

function Select({
  label,
  value,
  onChange,
  children,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  children: React.ReactNode;
}) {
  return (
    <label className="block">
      <span className="mono-sm uppercase text-muted">{label}</span>
      <select value={value} onChange={(e) => onChange(e.target.value)} className="field mt-1.5">
        {children}
      </select>
    </label>
  );
}

function Card({
  event,
  left,
  added,
  clash,
  onOpen,
}: {
  event: FestEvent;
  left: number;
  added: boolean;
  clash: boolean;
  onOpen: () => void;
}) {
  const soldOut = left <= 0 && !added;
  const few = !soldOut && left <= Math.max(5, Math.round(event.seats * 0.15));
  return (
    <article
      className={`event-card group relative flex h-full flex-col overflow-hidden rounded-[2rem] border-2 bg-paper ${
        added ? "border-mint ring-4 ring-mint/40" : "border-ink"
      }`}
    >
      <div className="relative h-44">
        <EventArt event={event} className={`absolute inset-0 ${soldOut ? "grayscale" : ""}`} />
        <div className="absolute inset-x-3 top-3 flex items-start justify-between gap-2 text-[0.7rem] font-bold uppercase tracking-wide">
          <span className="flex gap-1.5">
            <span className="rounded-full bg-paper px-2.5 py-1">{event.category}</span>
            {soldOut && <span className="rounded-full bg-cherry px-2.5 py-1 text-paper">Sold out</span>}
          </span>
          <span className="flex gap-1.5">
            <span className="rounded-full bg-paper px-2.5 py-1">{event.mode}</span>
            <span className="rounded-full bg-ink px-2.5 py-1 text-paper">Day {event.day}</span>
          </span>
        </div>
      </div>

      <div className="flex flex-1 flex-col p-5">
        <h2 className="font-condensed text-[2rem] leading-none">
          {/* Whole card opens the pop-up; the link covers the card for one tab stop */}
          <button type="button" onClick={onOpen} className="text-left after:absolute after:inset-0 after:content-['']">
            {event.name}
          </button>
        </h2>
        <p className="mt-2 text-[0.95rem] leading-snug text-muted">{event.blurb}</p>
        <p className="mono-sm mt-3 text-ink/70">{slotLabel(event)}</p>

        <div className="mt-auto pt-4">
          <div className="border-t-2 border-ink pt-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="flex flex-wrap gap-1.5 text-sm font-bold">
                <span className="rounded-full border-2 border-ink px-3 py-0.5">{priceRange(event)}</span>
                <span className="rounded-full bg-ink px-3 py-0.5 text-paper">
                  {event.prize === "TBA" ? "Prize TBA" : `Worth ${event.prize}`}
                </span>
              </span>
              {added ? (
                <button
                  type="button"
                  onClick={() => cart.remove(event.slug)}
                  className="relative z-10 pill min-h-9 bg-mint px-3 text-sm"
                  aria-label={`Remove ${event.name} from your pass`}
                >
                  ✓ Added
                </button>
              ) : soldOut ? (
                <span className="relative z-10 pill min-h-9 bg-paper-dark px-3 text-sm">Waitlist ↗</span>
              ) : (
                <span className="relative z-10 flex items-center gap-2 text-sm font-bold uppercase tracking-wider pointer-events-none">
                  Register
                  <span aria-hidden="true" className="grid size-9 place-items-center rounded-full bg-ink text-paper transition-transform duration-300 group-hover:rotate-45">
                    ↗
                  </span>
                </span>
              )}
            </div>
            {(few || clash) && (
              <p className={`mt-2 text-xs font-semibold ${clash ? "text-cherry" : "text-tangerine"}`}>
                {clash ? "Clashes with an event in your pass" : `Only ${left} ${left === 1 ? "seat" : "seats"} left`}
              </p>
            )}
          </div>
        </div>
      </div>
    </article>
  );
}
