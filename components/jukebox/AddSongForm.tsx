"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import type { TrackCandidate } from "@/lib/jukebox/types";
import { BracketButton } from "@/components/ui/BracketLink";

type Mode = "search" | "spotify";
type Status = { kind: "idle" } | { kind: "busy" } | { kind: "done"; duplicate?: number } | { kind: "error"; message: string };

const field = "w-full border border-line bg-paper-dark px-3 py-3 text-base outline-none focus:border-ink";

export function AddSongForm({ demo }: { demo: boolean }) {
  const [mode, setMode] = useState<Mode>("search");
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<TrackCandidate[]>([]);
  const [searching, setSearching] = useState(false);
  const [link, setLink] = useState("");
  const [picked, setPicked] = useState<TrackCandidate | null>(null);
  const [artist, setArtist] = useState("");
  const [status, setStatus] = useState<Status>({ kind: "idle" });
  const [previewing, setPreviewing] = useState<string | null>(null);
  const audioRef = useRef<HTMLAudioElement>(null);

  // Debounced iTunes search
  useEffect(() => {
    if (mode !== "search") return;
    const q = query.trim();
    if (q.length < 2) return;
    const ctrl = new AbortController();
    const t = setTimeout(async () => {
      setSearching(true);
      try {
        const res = await fetch(`/api/jukebox/search?q=${encodeURIComponent(q)}`, { signal: ctrl.signal });
        const json = (await res.json()) as { results?: TrackCandidate[]; error?: string };
        setResults(json.results ?? []);
        if (json.error) setStatus({ kind: "error", message: json.error });
        else setStatus((s) => (s.kind === "error" ? { kind: "idle" } : s));
      } catch {
        /* aborted */
      } finally {
        setSearching(false);
      }
    }, 400);
    return () => {
      clearTimeout(t);
      ctrl.abort();
    };
  }, [query, mode]);

  const resolveLink = async () => {
    setStatus({ kind: "busy" });
    const res = await fetch(`/api/jukebox/resolve?url=${encodeURIComponent(link.trim())}`).catch(() => null);
    const json = res ? ((await res.json().catch(() => ({}))) as { track?: TrackCandidate; error?: string }) : {};
    if (!res?.ok || !json.track) {
      setStatus({ kind: "error", message: json.error ?? "Couldn't read that link." });
      return;
    }
    setPicked(json.track);
    setArtist(json.track.artist);
    setStatus({ kind: "idle" });
  };

  const togglePreview = (t: TrackCandidate) => {
    const a = audioRef.current;
    if (!a || !t.preview) return;
    if (previewing === t.externalId) {
      a.pause();
      setPreviewing(null);
      return;
    }
    a.src = t.preview;
    a.play().then(() => setPreviewing(t.externalId)).catch(() => {});
  };

  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!picked) return;
    const data = new FormData(e.currentTarget);
    setStatus({ kind: "busy" });
    audioRef.current?.pause();
    const res = await fetch("/api/jukebox/add", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        source: picked.source,
        externalId: picked.externalId,
        artist,
        addedBy: String(data.get("addedBy") ?? ""),
        dedication: String(data.get("dedication") ?? ""),
        consent: data.get("consent") === "on",
      }),
    }).catch(() => null);
    const json = res ? ((await res.json().catch(() => ({}))) as { error?: string; duplicate?: boolean; number?: number }) : {};
    if (!res?.ok) {
      setStatus({ kind: "error", message: json.error ?? "Network error. Try again." });
      return;
    }
    setStatus({ kind: "done", duplicate: json.duplicate ? json.number : undefined });
  };

  if (status.kind === "done") {
    return (
      <div className="flex flex-col gap-6">
        <p className="font-display text-[length:var(--text-h1)]">{status.duplicate ? "+1 vote" : "#Pending"}</p>
        <p className="max-w-md leading-relaxed">
          {status.duplicate
            ? `That song is already disc #${String(status.duplicate).padStart(3, "0")}, so we counted it as your vote.`
            : "Your disc is in the queue. It appears on the wall once an organiser approves it."}
        </p>
        <div className="flex flex-wrap gap-3">
          <Link href="/jukebox" className="mono-label inline-flex min-h-11 items-center border border-ink bg-ink px-5 text-paper transition-colors hover:border-signal hover:bg-signal">
            Back to the jukebox
          </Link>
          <button
            type="button"
            onClick={() => {
              setPicked(null);
              setQuery("");
              setResults([]);
              setLink("");
              setStatus({ kind: "idle" });
            }}
            className="mono-label inline-flex min-h-11 cursor-pointer items-center border border-ink px-5 transition-colors hover:border-signal hover:text-signal"
          >
            Add another
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      {demo && (
        <p className="mono-label border border-signal px-3 py-2">Demo mode: adding songs switches on once Supabase is connected.</p>
      )}

      <p className="mono-sm uppercase text-muted">Up to 2 songs per person · duplicates count as a vote</p>

      <div className="flex gap-4" role="tablist" aria-label="How to add a song">
        <BracketButton role="tab" active={mode === "search"} aria-selected={mode === "search"} onClick={() => { setMode("search"); setPicked(null); }}>
          Search
        </BracketButton>
        <BracketButton role="tab" active={mode === "spotify"} aria-selected={mode === "spotify"} onClick={() => { setMode("spotify"); setPicked(null); }}>
          Paste Spotify link
        </BracketButton>
      </div>

      {!picked && mode === "search" && (
        <div className="flex flex-col gap-3">
          <label className="flex flex-col gap-2">
            <span className="mono-label">Song or artist</span>
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="e.g. Kesariya, AP Dhillon, Coldplay"
              className={field}
              autoComplete="off"
            />
          </label>
          {searching && <p className="mono-sm uppercase text-muted">Searching…</p>}
          <ul className="flex flex-col">
            {(query.trim().length >= 2 ? results : []).map((t) => (
              <li key={t.externalId} className="flex items-center gap-3 border-t border-line py-2">
                <img src={t.cover} alt="" width={48} height={48} className="size-12 shrink-0 object-cover" />
                <div className="min-w-0 flex-1">
                  <p className="truncate font-medium">{t.title}</p>
                  <p className="mono-sm truncate uppercase text-muted">{t.artist}</p>
                </div>
                {t.preview && (
                  <button type="button" onClick={() => togglePreview(t)} aria-label={`Preview ${t.title}`} className="mono-label min-h-11 cursor-pointer px-2 hover:opacity-60">
                    {previewing === t.externalId ? "❚❚" : "▶"}
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => {
                    audioRef.current?.pause();
                    setPreviewing(null);
                    setPicked(t);
                    setArtist(t.artist);
                  }}
                  className="mono-label min-h-11 cursor-pointer border border-ink px-3 hover:border-signal hover:text-signal"
                >
                  Pick
                </button>
              </li>
            ))}
          </ul>
          {results.length > 0 && query.trim().length >= 2 && (
            <p className="mono-sm uppercase text-muted">Results and 30-second previews from Apple Music.</p>
          )}
        </div>
      )}

      {!picked && mode === "spotify" && (
        <div className="flex flex-col gap-3">
          <label className="flex flex-col gap-2">
            <span className="mono-label">Spotify song link</span>
            <input
              value={link}
              onChange={(e) => setLink(e.target.value)}
              placeholder="https://open.spotify.com/track/…"
              className={field}
              inputMode="url"
              autoComplete="off"
            />
          </label>
          <p className="mono-sm uppercase text-muted">In Spotify: ••• → Share → Copy song link</p>
          <button
            type="button"
            disabled={!link.trim() || status.kind === "busy"}
            onClick={resolveLink}
            className="mono-label inline-flex min-h-11 cursor-pointer items-center justify-center border border-ink px-5 hover:border-signal hover:text-signal disabled:cursor-not-allowed disabled:opacity-40"
          >
            {status.kind === "busy" ? "Reading link…" : "Find song"}
          </button>
        </div>
      )}

      {picked && (
        <form onSubmit={submit} className="flex flex-col gap-6" noValidate>
          <div className="flex items-center gap-4 border border-ink p-3">
            <img src={picked.cover} alt="" width={72} height={72} className="size-18 shrink-0 object-cover" />
            <div className="min-w-0 flex-1">
              <p className="truncate font-medium">{picked.title}</p>
              <p className="mono-sm truncate uppercase text-muted">
                {picked.source === "spotify" ? "Spotify" : "Apple Music"} · {artist || "artist?"}
              </p>
            </div>
            <button type="button" onClick={() => setPicked(null)} className="mono-label min-h-11 cursor-pointer px-2 hover:opacity-60">
              Change
            </button>
          </div>

          {picked.source === "spotify" && (
            <label className="flex flex-col gap-2">
              <span className="mono-label">Artist *</span>
              <input value={artist} onChange={(e) => setArtist(e.target.value)} maxLength={160} required className={field} />
            </label>
          )}

          <label className="flex flex-col gap-2">
            <span className="mono-label">Your name *</span>
            <input name="addedBy" required maxLength={40} autoComplete="name" className={field} />
          </label>

          <label className="flex flex-col gap-2">
            <span className="mono-label">Dedication</span>
            <input name="dedication" maxLength={80} className={field} placeholder="For the 3 a.m. hackathon crew" />
          </label>

          <label className="flex cursor-pointer items-start gap-3">
            <input name="consent" type="checkbox" required className="mt-1 size-5 shrink-0 cursor-pointer accent-ink" />
            <span className="text-sm leading-relaxed">
              This song is fine to play at a college fest (no hateful or explicit content).
            </span>
          </label>

          {status.kind === "error" && (
            <p role="alert" className="mono-label border-l-2 border-signal pl-2">{status.message}</p>
          )}

          <button
            type="submit"
            disabled={status.kind === "busy" || demo}
            className="mono-label inline-flex min-h-12 cursor-pointer items-center justify-center border border-ink bg-ink px-6 text-paper transition-colors hover:border-signal hover:bg-signal disabled:cursor-not-allowed disabled:opacity-40"
          >
            {status.kind === "busy" ? "Adding…" : "Add my disc"}
          </button>
        </form>
      )}

      {!picked && status.kind === "error" && (
        <p role="alert" className="mono-label border-l-2 border-signal pl-2">{status.message}</p>
      )}

      <audio ref={audioRef} preload="none" onEnded={() => setPreviewing(null)} />
    </div>
  );
}
