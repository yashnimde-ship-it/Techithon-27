"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { EventDisc } from "@/components/about/EventDisc";
import { SPOTS, SPOTS_ARE_SAMPLE, spotBySlug } from "@/lib/stamps/spots";

type State = { kind: "loading" } | { kind: "ok"; fresh: boolean; collected: string[]; demo?: boolean } | { kind: "error"; message: string };

/** Stamps the phone once on load, then shows the stamp and the full passport. */
export function StampCollect({ spot, code }: { spot: string; code: string }) {
  const s = spotBySlug(spot)!;
  const [state, setState] = useState<State>({ kind: "loading" });
  const sent = useRef(false);

  useEffect(() => {
    if (sent.current) return; // dev double-mount: stamp once
    sent.current = true;
    fetch("/api/stamp", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ spot, k: code }) })
      .then(async (r) => {
        const j = await r.json().catch(() => ({}));
        setState(r.ok ? { kind: "ok", fresh: j.fresh, collected: j.collected ?? [spot], demo: j.demo } : { kind: "error", message: j.error ?? "Something went wrong." });
      })
      .catch(() => setState({ kind: "error", message: "No connection. Try again in a moment." }));
  }, [spot, code]);

  const have = state.kind === "ok" ? new Set(state.collected) : new Set<string>();
  const n = have.size;

  return (
    <main className="mx-auto flex min-h-dvh max-w-xl flex-col items-center px-5 pt-24 pb-16 text-center">
      <p className="mono-label uppercase">TECHITHON&apos;27 · Stamp spots</p>

      <div className={`my-6 w-[min(70%,16rem)] ${state.kind === "ok" ? "stamp-hit" : "opacity-40"}`}>
        <EventDisc id={`stamp-${s.slug}`} name={s.name} tag="STAMP" ring={s.ring} face={s.face} className="w-full" />
      </div>

      {state.kind === "loading" && <p className="text-lg">Stamping your phone…</p>}
      {state.kind === "error" && (
        <div role="alert" className="rounded-[1.25rem] bg-blush px-5 py-4">
          <p className="font-bold">{state.message}</p>
        </div>
      )}
      {state.kind === "ok" && (
        <div role="status">
          <h1 className="font-display text-[clamp(2.2rem,11vw,3.6rem)] leading-[0.95]">{state.fresh ? "Stamped!" : "Already stamped"}</h1>
          <p className="mt-2 text-lg">
            {s.name}: <b>{n} of {SPOTS.length}</b> spots on this phone.
          </p>
          {state.demo && <p className="mono-sm mt-1 uppercase text-muted">Preview: stamps aren&apos;t saved yet</p>}
        </div>
      )}

      <ol className="mt-8 grid w-full grid-cols-4 gap-3" aria-label="Your stamp passport">
        {SPOTS.map((x) => {
          const got = have.has(x.slug);
          return (
            <li key={x.slug} className="flex flex-col items-center gap-1">
              <span
                className={`grid aspect-square w-full place-items-center rounded-full border-2 text-xs font-bold ${got ? "border-ink" : "border-dashed border-ink/30 text-ink/40"}`}
                style={got ? { background: x.ring } : undefined}
                aria-label={`${x.name}: ${got ? "stamped" : "not yet"}`}
              >
                {got ? "✓" : ""}
              </span>
              <span className="text-[0.7rem] leading-tight">{x.name}</span>
            </li>
          );
        })}
      </ol>

      <p className="mt-8 max-w-sm text-sm">
        Every spot you scan goes into <b>your Wrapped</b>, built on this phone. No sign-up needed. Collect all {SPOTS.length} for the full story.
      </p>
      <div className="mt-5 flex flex-wrap justify-center gap-3">
        <Link href="/wrapped" className="pill bg-ink text-paper">
          See my Wrapped
        </Link>
        <Link href="/jukebox" className="pill border-2 border-ink">
          Vote on the Jukebox
        </Link>
      </div>
      <p className="mono-sm mt-6 uppercase text-muted">
        We store only &quot;this phone scanned this spot at this time&quot;. No name, no location.{SPOTS_ARE_SAMPLE ? " · Sample spot names" : ""}
      </p>
    </main>
  );
}
