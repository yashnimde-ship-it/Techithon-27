"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { EVENTS, SAMPLE_DATA, clock, seatsLeft } from "@/lib/events/catalog";
import { useSeats } from "@/lib/events/useSeats";

/**
 * "Now boarding": an airport-style departure board of every event (day, time, event, arena,
 * live seats left). Rows flip in like split-flap letters when the board scrolls into view.
 * Data straight from the events catalog + /api/events/seats; nothing invented here.
 */
export function FestBoard() {
  const taken = useSeats();
  const board = useRef<HTMLDivElement>(null);
  const [on, setOn] = useState(false);

  useEffect(() => {
    const el = board.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => e.isIntersecting && (setOn(true), io.disconnect()), { threshold: 0.25 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const rows = [...EVENTS].sort((a, b) => a.day - b.day || a.start.localeCompare(b.start));

  return (
    <div ref={board} className="fest-board w-full rounded-[1.5rem] border-[3px] border-ink bg-ink p-3 text-paper md:p-4" data-on={on ? "true" : "false"}>
      <div className="flex items-center justify-between px-1 pb-2 font-mono text-[0.7rem] font-bold tracking-widest uppercase">
        <span className="flex items-center gap-2 text-sun">
          <span className="inline-block size-2 animate-pulse rounded-full bg-mint" aria-hidden="true" />
          Now boarding
        </span>
        <span className="text-paper/60">Techithon&apos;27</span>
      </div>
      <table className="w-full border-separate border-spacing-y-1 font-mono text-[0.72rem] uppercase md:text-[0.8rem]">
        <caption className="sr-only">Fest schedule: day, time, event, arena and seats left</caption>
        <thead>
          <tr className="text-left text-[0.6rem] tracking-widest text-paper/50">
            <th scope="col" className="px-2 font-normal">When</th>
            <th scope="col" className="px-2 font-normal">Event</th>
            <th scope="col" className="hidden px-2 font-normal sm:table-cell">Arena</th>
            <th scope="col" className="px-2 text-right font-normal">Seats</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((e, k) => {
            const left = seatsLeft(e.seats, taken, e.slug);
            const status = left === 0 ? "Full" : left <= Math.ceil(e.seats * 0.15) ? `${left} left` : String(left);
            return (
              <tr key={e.slug} className="board-row" style={{ "--d": `${k * 70}ms` } as React.CSSProperties}>
                <td className="rounded-l-[0.5rem] bg-paper/8 px-2 py-1.5 whitespace-nowrap text-sun">
                  D{e.day} · {clock(e.start)}
                </td>
                <td className="max-w-0 truncate bg-paper/8 px-2 py-1.5 font-bold">
                  <Link href="/events" className="hover:text-sun focus-visible:text-sun">
                    {e.name}
                  </Link>
                </td>
                <td className="hidden bg-paper/8 px-2 py-1.5 text-paper/70 sm:table-cell">{e.category}</td>
                <td className={`rounded-r-[0.5rem] bg-paper/8 px-2 py-1.5 text-right whitespace-nowrap ${left === 0 ? "text-pink" : left <= Math.ceil(e.seats * 0.15) ? "text-tangerine" : "text-mint"}`}>
                  {status}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
      <p className="px-1 pt-2 font-mono text-[0.6rem] text-paper/50 uppercase">
        Seats update live{SAMPLE_DATA ? " · sample schedule until the official list is out" : ""}
      </p>
    </div>
  );
}
