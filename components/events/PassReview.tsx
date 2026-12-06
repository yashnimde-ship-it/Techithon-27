"use client";

import Link from "next/link";
import { EventArt } from "./EventArt";
import { bySlug, clashes, optionOf, slotLabel } from "@/lib/events/catalog";
import { cart, cartTotal, lineTotal, rupees, useCart } from "@/lib/events/cart";

export const STEPS = ["Pick events", "Your details", "Team", "Pay"] as const;

export function StepBar({
  at,
  skipTeam = false,
  onPick,
  canGo = () => false,
}: {
  at: number;
  skipTeam?: boolean;
  onPick?: (n: number) => void;
  canGo?: (n: number) => boolean;
}) {
  return (
    <ol className="flex flex-wrap gap-2" aria-label="Registration steps">
      {STEPS.map((s, i) => {
        const skipped = i === 2 && skipTeam;
        const done = i < at && !skipped;
        const tone = i === at ? "bg-ink text-paper" : done ? "bg-mint" : "bg-paper-dark text-muted";
        const label = (
          <>
            <span className="mono-sm">{done ? "✓" : i + 1}</span> {s}
            {skipped && <span className="sr-only"> (not needed: no team events)</span>}
          </>
        );
        return (
          <li key={s} aria-current={i === at ? "step" : undefined} className={skipped ? "opacity-45 line-through" : ""}>
            {onPick && i !== at && !skipped && canGo(i) ? (
              <button type="button" onClick={() => onPick(i)} className={`pill min-h-9 px-3.5 text-sm ${tone}`}>
                {label}
              </button>
            ) : (
              <span className={`pill min-h-9 px-3.5 text-sm ${tone}`}>{label}</span>
            )}
          </li>
        );
      })}
    </ol>
  );
}

/** Step 1 review: what's in the pass, change entry type, remove, total. */
export function PassReview({ onNext }: { onNext?: () => void }) {
  const lines = useCart();

  if (!lines.length) {
    return (
      <div className="mt-8 rounded-[2rem] border-2 border-dashed border-ink/30 p-10 text-center">
        <p className="font-display text-4xl">Your pass is empty</p>
        <p className="mx-auto mt-2 max-w-md text-muted">Pick the events you want first. You pay once for all of them.</p>
        <Link href="/events" className="split split--ink mt-6">
          <span>Browse events</span>
          <span aria-hidden="true">→</span>
        </Link>
      </div>
    );
  }

  const events = lines.map((l) => bySlug(l.slug)!);
  return (
    <div className="mt-8 grid gap-6 lg:grid-cols-[1fr_22rem]">
      <ul className="space-y-3">
        {lines.map((l) => {
          const e = bySlug(l.slug)!;
          const clash = events.find((o) => clashes(e, o));
          return (
            <li key={l.slug} className="flex gap-4 rounded-[1.75rem] border-2 border-ink bg-paper p-3 pr-4">
              <EventArt event={e} size="thumb" className="size-24 shrink-0 rounded-[1.25rem] sm:size-28" />
              <div className="min-w-0 flex-1">
                <div className="flex items-start justify-between gap-3">
                  <h2 className="font-condensed text-3xl leading-none">{e.name}</h2>
                  <p className="font-black tabular-nums">{rupees(lineTotal(l))}</p>
                </div>
                <p className="mono-sm mt-1.5 text-ink/70">{slotLabel(e)} · {e.mode}</p>
                <div className="mt-3 flex flex-wrap items-center gap-2">
                  {e.options.length > 1 ? (
                    <label className="flex items-center gap-2 text-sm">
                      <span className="sr-only">Entry type for {e.name}</span>
                      <select
                        value={l.option}
                        onChange={(ev) => cart.add(e.slug, ev.target.value)}
                        className="field min-h-9 w-auto py-0 text-sm"
                      >
                        {e.options.map((o) => (
                          <option key={o.id} value={o.id}>
                            {o.label} · {rupees(o.price)}
                          </option>
                        ))}
                      </select>
                    </label>
                  ) : (
                    <span className="pill min-h-9 bg-paper-dark px-3 text-sm">{optionOf(e, l.option)!.label}</span>
                  )}
                  <button
                    type="button"
                    onClick={() => cart.remove(e.slug)}
                    className="pill min-h-9 bg-transparent px-2 text-sm underline underline-offset-4"
                  >
                    Remove
                  </button>
                </div>
                {clash && (
                  <p className="mt-2 text-sm font-semibold text-cherry">Clashes with {clash.name}. Keep only one of them.</p>
                )}
              </div>
            </li>
          );
        })}
        <li>
          <Link href="/events" className="pill border-2 border-ink bg-paper">
            + Add more events
          </Link>
        </li>
      </ul>

      <aside className="h-fit rounded-[2rem] bg-sun p-5 lg:sticky lg:top-24">
        <p className="mono-sm uppercase">Your pass</p>
        <ul className="mt-3 space-y-1.5 text-sm">
          {lines.map((l) => (
            <li key={l.slug} className="flex justify-between gap-3">
              <span>{bySlug(l.slug)!.name}</span>
              <span className="tabular-nums">{rupees(lineTotal(l))}</span>
            </li>
          ))}
        </ul>
        <div className="mt-4 flex justify-between border-t-2 border-dashed border-ink pt-3 text-xl font-black">
          <span>Total</span>
          <span className="tabular-nums">{rupees(cartTotal(lines))}</span>
        </div>
        {onNext ? (
          <button type="button" onClick={onNext} className="split split--ink split--lg mt-5 w-full">
            <span className="flex-1 justify-center">Continue to your details</span>
            <span aria-hidden="true">→</span>
          </button>
        ) : (
          <p role="alert" className="mt-4 rounded-[1.25rem] bg-blush p-3 text-sm font-semibold text-cherry">
            Two events in your pass clash. Remove one to continue.
          </p>
        )}
      </aside>
    </div>
  );
}
