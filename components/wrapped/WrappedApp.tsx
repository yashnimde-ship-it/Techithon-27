"use client";

import Link from "next/link";
import { useCallback, useMemo, useState } from "react";
import { Contours } from "./Contours";
import { Story } from "./Story";
import { buildSlides } from "./Slides";
import type { WrappedData } from "@/lib/wrapped/types";

/**
 * mode: "mine" = this phone's own story; "sample" = demo; "empty" = nothing on this phone yet
 * (offers the sample and says how to build one).
 */
export function WrappedApp({ data, autoplay, mode }: { data: WrappedData; autoplay: boolean; mode: "mine" | "sample" | "empty" }) {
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
          {mode === "mine"
            ? `Hey ${data.firstName}, your fest is ready: ${[
                data.stamps.length && `${data.stamps.length} stamps`,
                data.photos.length && `${data.photos.length} photos`,
                data.votesCast && `${data.votesCast} votes`,
              ]
                .filter(Boolean)
                .join(", ")}, all from this phone.`
            : "Your fest as a story, built on your phone. No sign-up: scan stamp spots around campus, vote on the Jukebox and post to the Archive."}
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <button type="button" onClick={() => setOpen(true)} className="split split--lg">
            <span>{mode === "mine" ? "Play my Wrapped" : "Play a sample Wrapped"}</span>
            <span aria-hidden="true">▶</span>
          </button>
          <Link href="/jukebox" className="pill border-2 border-paper bg-transparent text-paper">
            Vote on the Jukebox
          </Link>
        </div>
        <p className="mx-auto mt-6 max-w-md text-sm opacity-80">
          {mode === "empty"
            ? "Nothing on this phone yet. Open Wrapped on the same phone you used at the fest. Photos and songs show up once organisers approve them."
            : mode === "mine"
              ? "Built only from this phone. Nobody else can open it, and clearing your browser resets it."
              : "This is a sample story."}
        </p>
      </div>
      {open && <Story key={run} slides={slides} onClose={() => setOpen(false)} />}
    </main>
  );
}
