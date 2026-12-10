"use client";

import Link from "next/link";
import { useCallback, useMemo, useState } from "react";
import { Contours } from "./Contours";
import { Story } from "./Story";
import { buildSlides } from "./Slides";
import type { WrappedData } from "@/lib/wrapped/types";

export function WrappedApp({ data, autoplay }: { data: WrappedData; autoplay: boolean }) {
  const [open, setOpen] = useState(autoplay);
  const [run, setRun] = useState(0); // bump to replay from the start
  const replay = useCallback(() => setRun((r) => r + 1), []);
  const slides = useMemo(() => buildSlides(data, replay), [data, replay]);

  return (
    <main className="relative flex min-h-dvh flex-col items-center justify-center overflow-hidden bg-grape px-6 py-28 text-center text-paper">
      <Contours className="absolute inset-0 size-full" colour="var(--sun)" />
      <div className="relative">
        <p className="mono-label uppercase">Techithon&apos;27</p>
        <h1 className="font-display mt-3 text-[clamp(4rem,16vw,11rem)] leading-[0.85] text-sun">Wrapped</h1>
        <p className="mx-auto mt-5 max-w-md text-lg">
          Your fest as a story: your events, your time, your photos, your disc and your fest twin. Tap through, then share it.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <button type="button" onClick={() => setOpen(true)} className="split split--lg">
            <span>{data.demo ? "Play the sample Wrapped" : "Play my Wrapped"}</span>
            <span aria-hidden="true">▶</span>
          </button>
          <Link href="/events" className="pill border-2 border-paper bg-transparent text-paper">
            Get your pass
          </Link>
        </div>
        <p className="mt-6 text-sm opacity-80">
          Your own Wrapped unlocks after the fest, built from your check-ins, Archive photos and Jukebox votes.
        </p>
      </div>
      {open && <Story key={run} slides={slides} onClose={() => setOpen(false)} />}
    </main>
  );
}
