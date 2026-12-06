"use client";

import { useEffect, useRef, useState } from "react";
import { EventArt } from "./EventArt";
import { bySlug, clashes, slotLabel, type FestEvent } from "@/lib/events/catalog";
import { cart, rupees, type CartLine } from "@/lib/events/cart";

/**
 * Split pop-up (art left, details right), like the reference's event sheet.
 * Native <dialog>: Esc, focus trap and the backdrop come for free.
 */
export function EventModal({
  event,
  left,
  lines,
  onClose,
}: {
  event: FestEvent | null;
  left: number;
  lines: CartLine[];
  onClose: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const [shown, setShown] = useState<FestEvent | null>(null);
  // Keep the last event painted while the close animation runs (render-time sync, no effect)
  if (event && event !== shown) setShown(event);

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (event) {
      if (!d.open) d.showModal();
    } else if (d.open) {
      d.dataset.closing = "";
      const t = setTimeout(() => {
        delete d.dataset.closing;
        d.close();
      }, 180);
      return () => clearTimeout(t);
    }
  }, [event]);

  return (
    <dialog
      ref={ref}
      data-lenis-prevent
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClick={(e) => {
        if (e.target === ref.current) onClose(); // click on the backdrop
      }}
      aria-labelledby="event-title"
      // The dialog itself is a transparent full-screen layer (so the custom cursor can live inside it
      // unclipped); the visible card is the panel inside. Clicks on the layer close the pop-up.
      className="event-sheet m-0 h-dvh max-h-none w-screen max-w-none items-center justify-center overflow-visible bg-transparent p-3 open:flex"
    >
      <div className="event-panel w-[min(100%,60rem)] max-h-[calc(100dvh-1.5rem)] overflow-hidden rounded-[2rem] border-2 border-ink bg-paper text-ink">
        {shown && <Sheet key={shown.slug} event={shown} left={left} lines={lines} onClose={onClose} />}
      </div>
    </dialog>
  );
}

function Sheet({ event, left, lines, onClose }: { event: FestEvent; left: number; lines: CartLine[]; onClose: () => void }) {
  const inCart = lines.find((l) => l.slug === event.slug);
  const [option, setOption] = useState(inCart?.option ?? event.options[0].id);
  const chosen = event.options.find((o) => o.id === option) ?? event.options[0];
  const clashWith = lines.map((l) => bySlug(l.slug)!).filter((other) => clashes(event, other));
  const soldOut = left <= 0 && !inCart;
  const format =
    event.options.length > 1
      ? event.options.map((o) => o.label).join(" / ")
      : chosen.players.max === 1 ? "Solo" : `${chosen.players.min}–${chosen.players.max} players`;

  const add = () => {
    clashWith.forEach((c) => cart.remove(c.slug));
    cart.add(event.slug, chosen.id);
    onClose();
  };

  return (
    <div className="flex max-h-[calc(100dvh-1.5rem)] flex-col md:grid md:h-[min(calc(100dvh-1.5rem),42rem)] md:grid-cols-[0.9fr_1.1fr]">
      <div className="relative h-32 shrink-0 sm:h-44 md:h-auto">
        <EventArt event={event} size="modal" className="absolute inset-0" />
        <span className="absolute left-4 top-4 rounded-full bg-paper px-3 py-1 text-xs font-bold uppercase tracking-wide">
          {event.category}
        </span>
        <span className="absolute bottom-4 left-4 flex gap-2 text-xs font-bold uppercase tracking-wide">
          <span className="rounded-full bg-ink px-3 py-1 text-paper">{event.mode}</span>
          <span className="rounded-full bg-paper px-3 py-1">Day {event.day}</span>
        </span>
      </div>

      <div className="flex min-h-0 flex-1 flex-col">
        <div className="flex items-start justify-between gap-4 border-b-2 border-ink/10 px-5 pb-4 pt-5 sm:px-7">
          <h2 id="event-title" className="font-condensed text-4xl leading-none sm:text-5xl">
            {event.name}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="grid size-10 shrink-0 place-items-center rounded-full bg-ink text-xl text-paper transition-transform duration-200 hover:rotate-90"
          >
            ×
          </button>
        </div>

        <div className="min-h-0 flex-1 space-y-5 overflow-y-auto overscroll-contain px-5 py-5 sm:px-7">
          <dl className="grid grid-cols-3 gap-2">
            <Stat label="Reg fee" value={rupees(chosen.price)} />
            <Stat label="Prize pool" value={event.prize} dark />
            <Stat label="Format" value={format} />
          </dl>

          <section>
            <h3 className="mono-sm uppercase text-muted">Overview</h3>
            <p className="mt-1.5 text-[0.95rem] leading-relaxed">{event.overview}</p>
          </section>

          <section className="grid grid-cols-2 gap-2 text-sm">
            <Info label="When" value={slotLabel(event)} />
            <Info label="Where" value={event.venue} />
          </section>

          {event.options.length > 1 && !soldOut && (
            <fieldset>
              <legend className="mono-sm uppercase text-muted">Entry</legend>
              <div className="mt-2 flex flex-wrap gap-2">
                {event.options.map((o) => (
                  <button
                    key={o.id}
                    type="button"
                    aria-pressed={o.id === option}
                    onClick={() => setOption(o.id)}
                    className="pill border-2 border-ink bg-paper aria-pressed:bg-ink aria-pressed:text-paper"
                  >
                    {o.label} · {rupees(o.price)}
                  </button>
                ))}
              </div>
            </fieldset>
          )}

          <section className="flex items-center gap-3 rounded-[1.25rem] border-2 border-ink/15 p-3">
            <span aria-hidden="true" className="grid size-10 shrink-0 place-items-center rounded-full bg-butter text-lg">
              ☎
            </span>
            <div className="min-w-0 flex-1">
              <p className="mono-sm uppercase text-muted">Coordinator</p>
              <p className="truncate font-semibold">
                {event.coordinator ? `${event.coordinator.name} · ${event.coordinator.phone}` : "Contact details coming soon"}
              </p>
            </div>
            {event.coordinator && <Contact phone={event.coordinator.phone} />}
          </section>

          {clashWith.length > 0 && !inCart && (
            <p role="status" className="rounded-[1.25rem] bg-blush px-4 py-3 text-sm">
              <strong>Time clash:</strong> this overlaps {clashWith.map((c) => `${c.name} (${slotLabel(c)})`).join(", ")} in your
              pass. Adding it will swap that one out.
            </p>
          )}
          {soldOut && <Waitlist slug={event.slug} />}
        </div>

        <div className="flex items-center justify-between gap-3 border-t-2 border-ink/10 px-5 py-4 sm:px-7">
          <button type="button" onClick={onClose} className="pill border-2 border-ink bg-paper">
            Back
          </button>
          {soldOut ? (
            <span className="mono-label text-cherry">Sold out</span>
          ) : inCart && inCart.option === chosen.id ? (
            <button
              type="button"
              onClick={() => {
                cart.remove(event.slug);
                onClose();
              }}
              className="pill border-2 border-ink bg-paper"
            >
              Remove from pass
            </button>
          ) : (
            <button type="button" onClick={add} className="split split--ink">
              <span>
                {inCart ? "Update pass" : clashWith.length ? "Swap into pass" : "Add to pass"}
                <span className="hidden sm:inline">&nbsp;· {rupees(chosen.price)}</span>
              </span>
              <span aria-hidden="true">+</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

function Stat({ label, value, dark }: { label: string; value: string; dark?: boolean }) {
  return (
    <div className={`rounded-[1.1rem] p-3 ${dark ? "bg-ink text-paper" : "bg-paper-dark"}`}>
      <dt className={`mono-sm uppercase ${dark ? "text-paper/70" : "text-muted"}`}>{label}</dt>
      <dd className="mt-1 text-sm font-bold leading-tight sm:text-base">{value}</dd>
    </div>
  );
}

function Info({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-[1.1rem] bg-paper-dark p-3">
      <p className="mono-sm uppercase text-muted">{label}</p>
      <p className="mt-1 font-semibold">{value}</p>
    </div>
  );
}

function Contact({ phone }: { phone: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <div className="flex shrink-0 gap-1.5">
      <button
        type="button"
        className="pill min-h-9 border-2 border-ink bg-paper px-3 text-sm"
        onClick={() => {
          navigator.clipboard?.writeText(phone).then(() => {
            setCopied(true);
            setTimeout(() => setCopied(false), 1400);
          });
        }}
      >
        {copied ? "Copied" : "Copy"}
      </button>
      <a href={`tel:${phone}`} className="pill min-h-9 bg-ink px-3 text-sm text-paper">
        Call
      </a>
    </div>
  );
}

function Waitlist({ slug }: { slug: string }) {
  const [state, setState] = useState<"idle" | "sending" | "done" | string>("idle");
  return state === "done" ? (
    <p role="status" className="rounded-[1.25rem] bg-mint px-4 py-3 text-sm font-semibold">
      You&apos;re on the waitlist. We&apos;ll email you if a seat opens.
    </p>
  ) : (
    <form
      className="space-y-2 rounded-[1.25rem] bg-paper-dark p-4"
      onSubmit={async (e) => {
        e.preventDefault();
        const f = new FormData(e.currentTarget);
        setState("sending");
        const r = await fetch("/api/events/waitlist", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ slug, name: f.get("name"), email: f.get("email") }),
        }).catch(() => null);
        const d = r ? await r.json().catch(() => ({})) : {};
        setState(r?.ok ? "done" : (d.error ?? "Couldn't join the waitlist. Try again."));
      }}
    >
      <p className="font-semibold">This one&apos;s full. Join the waitlist?</p>
      <div className="flex flex-col gap-2 sm:flex-row">
        <input name="name" required maxLength={60} placeholder="Your name" className="field flex-1" />
        <input name="email" type="email" required maxLength={120} placeholder="you@gmail.com" className="field flex-1" />
      </div>
      <button type="submit" disabled={state === "sending"} className="pill bg-ink text-paper">
        {state === "sending" ? "Joining…" : "Join waitlist"}
      </button>
      {state !== "idle" && state !== "sending" && (
        <p role="alert" className="text-sm text-cherry">
          {state}
        </p>
      )}
    </form>
  );
}
