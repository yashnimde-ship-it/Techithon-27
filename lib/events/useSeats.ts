"use client";

import { useEffect, useState } from "react";

/** Seats already taken per event (paid + pending checkouts still holding a seat). */
export type SeatMap = Record<string, number>;

export function useSeats() {
  const [taken, setTaken] = useState<SeatMap>({});
  useEffect(() => {
    let alive = true;
    const load = () =>
      fetch("/api/events/seats", { cache: "no-store" })
        .then((r) => (r.ok ? r.json() : { taken: {} }))
        .then((d: { taken?: SeatMap }) => alive && setTaken(d.taken ?? {}))
        .catch(() => {});
    load();
    const t = setInterval(load, 30_000); // keep "seats left" fresh while browsing
    return () => {
      alive = false;
      clearInterval(t);
    };
  }, []);
  return taken;
}

export const seatsLeft = (capacity: number, taken: SeatMap, slug: string) => Math.max(capacity - (taken[slug] ?? 0), 0);
