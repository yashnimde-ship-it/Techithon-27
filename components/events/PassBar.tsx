"use client";

import Link from "next/link";
import { bySlug } from "@/lib/events/catalog";
import { cartTotal, rupees, type CartLine } from "@/lib/events/cart";

/** Floating "Your pass" bar: appears once something is added; on phones it is the cart. */
export function PassBar({ lines }: { lines: CartLine[] }) {
  if (!lines.length) return null;
  const names = lines.map((l) => bySlug(l.slug)!.name);
  return (
    <div
      role="region"
      aria-label="Your pass"
      className="pass-bar fixed bottom-4 left-1/2 z-[400] flex w-[min(100vw-1.5rem,34rem)] -translate-x-1/2 items-center gap-3 rounded-full border-2 border-ink bg-sun py-2 pl-5 pr-2"
    >
      <div className="min-w-0 flex-1">
        <p className="mono-sm uppercase">
          <span className="hidden sm:inline">Your pass · </span>
          {lines.length} {lines.length === 1 ? "event" : "events"}
        </p>
        <p className="truncate text-sm font-semibold">{names.join(", ")}</p>
      </div>
      <p className="text-lg font-black tabular-nums">{rupees(cartTotal(lines))}</p>
      <Link href="/register" className="split split--ink">
        <span>Review</span>
        <span aria-hidden="true">→</span>
      </Link>
    </div>
  );
}
