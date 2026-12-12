"use client";

import Link from "next/link";
import { useCallback, useMemo, useState, useSyncExternalStore } from "react";
import { Contours } from "./Contours";
import { Story } from "./Story";
import { buildSlides } from "./Slides";
import type { WrappedData } from "@/lib/wrapped/types";

/**
 * mode: "mine" = this phone's own story; "sample" = demo; "empty" = nothing on this phone yet
 * (offers the sample and says how to build one).
 */
/* The name on a device story is only a guess (the last name typed on this phone for a photo or a song),
   so the visitor confirms it once; it's kept on this phone only. Pass holders use their registered name. */
const NAME_KEY = "techithon27:wrapped-name";
const nameListeners = new Set<() => void>();
const readName = () => {
  try {
    return localStorage.getItem(NAME_KEY);
  } catch {
    return null;
  }
};
const subscribeName = (fn: () => void) => {
  nameListeners.add(fn);
  return () => void nameListeners.delete(fn);
};
const saveName = (n: string) => {
  try {
    localStorage.setItem(NAME_KEY, n);
  } catch {
    /* private mode: keep it for this visit only */
  }
  nameListeners.forEach((f) => f());
};
/** One name part: first word, letters/digits only, max 20 chars, capitalised ("sharma" → "Sharma"). */
const tidy = (raw: string) => {
  const w = raw.trim().split(/\s+/)[0]?.replace(/[^\p{L}\p{N}'-]/gu, "").slice(0, 20) ?? "";
  return w ? w[0].toUpperCase() + w.slice(1) : "";
};

export function WrappedApp({ data, autoplay, mode }: { data: WrappedData; autoplay: boolean; mode: "mine" | "sample" | "empty" }) {
  // everyone except the pure demo links is asked (empty phones get the sample, personalised)
  const askName = (mode === "mine" && data.source === "device") || mode === "empty";
  const saved = useSyncExternalStore(subscribeName, readName, () => null);
  const [editing, setEditing] = useState(false);
  // "Friend" = nothing typed on this phone
  const [draft, setDraft] = useState(mode === "empty" || data.firstName === "Friend" ? "" : data.firstName);
  const [surname, setSurname] = useState("");
  const [memo, setMemo] = useState<string | null>(null); // fallback if storage is blocked
  const chosen = saved ?? memo;
  const needName = askName && (!chosen || editing);
  // stored as "First Surname"; the story greets by first name
  const shown = useMemo(() => (askName && chosen ? { ...data, firstName: chosen.split(" ")[0] } : data), [askName, chosen, data]);

  const [open, setOpen] = useState(autoplay && !askName);
  const [run, setRun] = useState(0); // bump to replay from the start
  const replay = useCallback(() => setRun((r) => r + 1), []);
  const slides = useMemo(() => buildSlides(shown, replay), [shown, replay]);

  const confirm = (e: React.FormEvent) => {
    e.preventDefault();
    const first = tidy(draft);
    const last = tidy(surname);
    if (!first || !last) return;
    const n = `${first} ${last}`;
    saveName(n);
    setMemo(n);
    setEditing(false);
    setOpen(true);
  };

  return (
    <main className="relative flex min-h-dvh flex-col items-center justify-center overflow-hidden bg-grape px-6 py-28 text-center text-paper">
      <Contours className="absolute inset-0 size-full" colour="var(--sun)" />
      <div className="relative">
        <p className="mono-label uppercase">Techithon&apos;27</p>
        <h1 className="font-display mt-3 text-[clamp(4rem,16vw,11rem)] leading-[0.85] text-sun">Wrapped</h1>
        <p className="mx-auto mt-5 max-w-md text-lg">
          {mode === "mine"
            ? `${needName ? "Your" : `Hey ${shown.firstName}, your`} fest is ready: ${[
                data.stamps.length && `${data.stamps.length} stamps`,
                data.photos.length && `${data.photos.length} photos`,
                data.votesCast && `${data.votesCast} votes`,
              ]
                .filter(Boolean)
                .join(", ")}, all from this phone.`
            : "Your fest as a story, built on your phone. No sign-up: scan stamp spots around campus, vote on the Jukebox and post to the Archive."}
        </p>
        {needName ? (
          <form onSubmit={confirm} className="mx-auto mt-8 flex max-w-sm flex-col items-center gap-3">
            <p className="mono-label uppercase">Add your first name and surname</p>
            <label htmlFor="wrapped-name" className="sr-only">
              First name
            </label>
            <input
              id="wrapped-name"
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              maxLength={30}
              autoComplete="given-name"
              autoFocus
              required
              placeholder="First name"
              className="w-full rounded-full border-2 border-paper bg-paper px-5 py-3 text-center text-lg font-bold text-ink outline-none focus-visible:ring-4 focus-visible:ring-sun"
            />
            <label htmlFor="wrapped-surname" className="sr-only">
              Surname
            </label>
            <input
              id="wrapped-surname"
              value={surname}
              onChange={(e) => setSurname(e.target.value)}
              maxLength={30}
              autoComplete="family-name"
              required
              placeholder="Surname"
              className="w-full rounded-full border-2 border-paper bg-paper px-5 py-3 text-center text-lg font-bold text-ink outline-none focus-visible:ring-4 focus-visible:ring-sun"
            />
            <button type="submit" disabled={!tidy(draft) || !tidy(surname)} className="split split--lg disabled:opacity-50">
              <span>{mode === "empty" ? "Play a sample Wrapped" : "Play my Wrapped"}</span>
              <span aria-hidden="true">▶</span>
            </button>
            <p className="text-sm opacity-80">Shown only on your story and share card. Saved on this phone only.</p>
          </form>
        ) : (
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <button type="button" onClick={() => setOpen(true)} className="split split--lg">
            <span>{mode === "mine" ? "Play my Wrapped" : "Play a sample Wrapped"}</span>
            <span aria-hidden="true">▶</span>
          </button>
          <Link href="/jukebox" className="pill border-2 border-paper bg-transparent text-paper">
            Vote on the Jukebox
          </Link>
          {askName && (
            <button
              type="button"
              onClick={() => {
                setDraft(shown.firstName === "Friend" ? "" : shown.firstName);
                setSurname(chosen?.split(" ")[1] ?? "");
                setEditing(true);
              }}
              className="pill border-2 border-paper bg-transparent text-paper"
            >
              Not {shown.firstName}? Change name
            </button>
          )}
        </div>
        )}
        <p className="mx-auto mt-6 max-w-md text-sm opacity-80">
          {mode === "empty"
            ? "Nothing on this phone yet. Open Wrapped on the same phone you used at the fest. Photos and songs show up once organisers approve them."
            : mode === "mine"
              ? "Built only from this phone. Nobody else can open it, and clearing your browser resets it."
              : "This is a sample story."}
        </p>
      </div>
      {open && <Story key={run} slides={slides} onClose={() => setOpen(false)} shareName={shown.firstName.toLowerCase().replace(/[^a-z0-9]+/g, "-") || "wrapped"} demo={shown.demo} />}
    </main>
  );
}
