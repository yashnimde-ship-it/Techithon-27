"use client";

import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { padNumber } from "@/lib/archive/types";
import type { Song } from "@/lib/jukebox/types";
import { BracketButton } from "@/components/ui/BracketLink";
import { Disc } from "./Disc";
import { useJukeboxRealtime } from "./useJukeboxRealtime";

/**
 * Fest Jukebox stage (interaction modelled on the disc-carousel reference, rebuilt in CSS 3D):
 * discs sit on a diagonal — older ones shrink away bottom-left, newer ones loom in top-right.
 * Wheel / drag / arrow keys move a target index; the row eases toward it and snaps.
 * Space flips the front disc, Enter plays it (iTunes preview) or opens Spotify's player.
 */

type Anchor = { x: number; y: number; s: number; o: number };
// Positions relative to the stage centre, as fractions of width/height, for offsets −2…+2
const DESKTOP: Anchor[] = [
  { x: -0.62, y: 0.34, s: 0.5, o: 0 },
  { x: -0.31, y: 0.17, s: 0.76, o: 1 },
  { x: 0, y: 0, s: 1, o: 1 },
  { x: 0.37, y: -0.31, s: 1.32, o: 1 },
  { x: 0.8, y: -0.66, s: 1.7, o: 0 },
];
const MOBILE: Anchor[] = [
  { x: -0.9, y: 0.3, s: 0.5, o: 0 },
  { x: -0.5, y: 0.16, s: 0.7, o: 1 },
  { x: 0, y: 0, s: 1, o: 1 },
  { x: 0.6, y: -0.17, s: 1.2, o: 1 },
  { x: 1.2, y: -0.34, s: 1.45, o: 0 },
];

const anchorAt = (table: Anchor[], k: number): Anchor => {
  const t = Math.max(-2, Math.min(2, k)) + 2;
  const i = Math.min(Math.floor(t), 3);
  const f = t - i;
  const a = table[i];
  const b = table[i + 1];
  return { x: a.x + (b.x - a.x) * f, y: a.y + (b.y - a.y) * f, s: a.s + (b.s - a.s) * f, o: a.o + (b.o - a.o) * f };
};

const EASE = 0.065; // lower = silkier, slower glide between discs
const noopSubscribe = () => () => {};
type Sort = "new" | "top";

export function JukeboxStage({ initialSongs, demo: initialDemo }: { initialSongs: Song[]; demo: boolean }) {
  const [songs, setSongs] = useState(initialSongs);
  const [demo, setDemo] = useState(initialDemo);
  const [sort, setSort] = useState<Sort>("new");
  const [active, setActive] = useState(0);
  const [flipped, setFlipped] = useState<Set<string>>(() => new Set());
  const [playingId, setPlayingId] = useState<string | null>(null);
  const [remaining, setRemaining] = useState(30);
  const [spotifyId, setSpotifyId] = useState<string | null>(null);
  const [voted, setVoted] = useState<Set<string>>(() => new Set());
  const [scribble, setScribble] = useState(0);
  const [toast, setToast] = useState<string | null>(null);

  const rootRef = useRef<HTMLDivElement>(null);
  const discRefs = useRef(new Map<string, HTMLDivElement>());
  const audioRef = useRef<HTMLAudioElement>(null);
  const current = useRef(0);
  const target = useRef(0);
  const size = useRef({ w: 1, h: 1, d: 300, mobile: false });
  const drag = useRef({ active: false, id: -1, startX: 0, startY: 0, startTarget: 0, moved: 0 });
  const wheel = useRef({ acc: 0, last: 0 });
  const reduced = useRef(false);

  const navSlot = useSyncExternalStore(
    noopSubscribe,
    () => document.getElementById("nav-page-slot"),
    () => null,
  );

  const list = useMemo(
    () => (sort === "top" ? [...songs].sort((a, b) => b.votes - a.votes || b.number - a.number) : songs),
    [songs, sort],
  );
  const n = list.length;
  const count = useRef(n);
  useEffect(() => {
    count.current = n;
  }, [n]);

  const clampIdx = (v: number) => Math.max(0, Math.min(count.current - 1, v));
  const go = useCallback((idx: number) => {
    target.current = Math.max(0, Math.min(count.current - 1, Math.round(idx)));
  }, []);

  // Layout
  useLayoutEffect(() => {
    reduced.current = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const el = rootRef.current!;
    const measure = () => {
      const w = el.clientWidth;
      const h = el.clientHeight;
      const mobile = w < 768;
      const d = mobile ? Math.min(w * 0.72, h * 0.42) : Math.min(w * 0.36, h * 0.62, 520);
      size.current = { w, h, d, mobile };
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Render loop
  useEffect(() => {
    let raf = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min((now - last) / 16.667, 3);
      last = now;
      const k = reduced.current ? 1 : 1 - Math.pow(1 - EASE, dt);
      current.current += (target.current - current.current) * k;
      if (Math.abs(target.current - current.current) < 0.0005) current.current = target.current;

      const { w, h, d, mobile } = size.current;
      const table = mobile ? MOBILE : DESKTOP;
      const cx = w * (mobile ? 0.5 : 0.53);
      const cy = h * (mobile ? 0.6 : 0.47);
      discRefs.current.forEach((el, key) => {
        const idx = Number(key);
        const a = anchorAt(table, idx - current.current);
        el.style.width = `${d}px`;
        el.style.height = `${d}px`;
        el.style.transform = `translate3d(${(cx - d / 2 + a.x * w).toFixed(1)}px, ${(cy - d / 2 + a.y * h).toFixed(1)}px, 0) scale(${a.s.toFixed(4)})`;
        el.style.opacity = a.o.toFixed(3);
        el.style.zIndex = String(100 + Math.round((idx - current.current) * 10));
      });

      const nearest = clampIdx(Math.round(current.current));
      setActive((p) => (p === nearest ? p : nearest));
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  // When the front disc changes: redraw the scribble, close players (state adjusted during render)
  const activeSong = list[Math.min(active, n - 1)];
  const [shownId, setShownId] = useState(activeSong?.id);
  if (activeSong && shownId !== activeSong.id) {
    setShownId(activeSong.id);
    setScribble((v) => v + 1);
    setPlayingId(null);
    setSpotifyId(null);
  }
  useEffect(() => {
    audioRef.current?.pause();
  }, [activeSong?.id]);

  // Votes this device already cast
  useEffect(() => {
    if (initialDemo) return;
    fetch("/api/jukebox/votes")
      .then((r) => r.json())
      .then((j: { ids?: string[] }) => setVoted(new Set(j.ids ?? [])))
      .catch(() => {});
  }, [initialDemo]);

  // Live approvals + vote counts
  const songsRef = useRef(songs);
  useEffect(() => {
    songsRef.current = songs;
  }, [songs]);
  useJukeboxRealtime(
    useCallback(
      (s: Song) => {
        const known = !demo && songsRef.current.some((x) => x.id === s.id);
        if (known) {
          setSongs((prev) => prev.map((x) => (x.id === s.id ? { ...x, votes: s.votes } : x)));
          return;
        }
        setSongs((prev) => [s, ...(demo ? [] : prev)]);
        setDemo(false);
        setToast(`New disc #${padNumber(s.number)} · ${s.title}`);
      },
      [demo],
    ),
  );
  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 4000);
    return () => clearTimeout(t);
  }, [toast]);

  // Wheel: one disc per gesture
  useEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      const delta = Math.abs(e.deltaY) > Math.abs(e.deltaX) ? e.deltaY : e.deltaX;
      const now = performance.now();
      if (now - wheel.current.last > 260) wheel.current.acc = 0;
      wheel.current.acc += delta;
      if (Math.abs(wheel.current.acc) > 40 && now - wheel.current.last > 320) {
        go(target.current + Math.sign(wheel.current.acc));
        wheel.current = { acc: 0, last: now };
      }
    };
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => el.removeEventListener("wheel", onWheel);
  }, [go]);

  const flip = useCallback((id: string) => {
    setFlipped((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }, []);

  const play = useCallback(
    (song: Song) => {
      if (song.demo) {
        setToast("Demo disc — add a real song to play it");
        return;
      }
      if (song.source === "spotify" || !song.preview) {
        setSpotifyId((id) => (id === song.externalId ? null : song.externalId));
        return;
      }
      const audio = audioRef.current;
      if (!audio) return;
      if (playingId === song.id) {
        audio.pause();
        setPlayingId(null);
        return;
      }
      if (flipped.has(song.id)) flip(song.id);
      // A fresh element per play: Chromium can leave an <audio> stuck after the output device changes
      // (AUDIO_RENDERER_ERROR, e.g. headphones unplugged). If decoding/rendering fails once, retry once.
      const start = (retry: boolean) => {
        audio.pause();
        audio.removeAttribute("src");
        audio.load();
        audio.src = song.preview!;
        audio.onerror = () => {
          if (retry) start(false);
          else {
            setPlayingId(null);
            setToast("Couldn't play the preview. Check your sound output and try again");
          }
        };
        audio
          .play()
          .then(() => setPlayingId(song.id))
          .catch((e: DOMException) => {
            if (e.name === "AbortError") return;
            setToast(e.name === "NotAllowedError" ? "Tap Play again to allow sound" : "Couldn't play the preview");
          });
      };
      start(true);
    },
    [playingId, flipped, flip],
  );

  const vote = useCallback(
    async (song: Song) => {
      if (song.demo) {
        setToast("Demo disc — votes start with real songs");
        return;
      }
      const had = voted.has(song.id);
      setVoted((prev) => {
        const next = new Set(prev);
        if (had) next.delete(song.id);
        else next.add(song.id);
        return next;
      });
      setSongs((prev) => prev.map((s) => (s.id === song.id ? { ...s, votes: Math.max(0, s.votes + (had ? -1 : 1)) } : s)));
      const res = await fetch("/api/jukebox/vote", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ songId: song.id }),
      }).catch(() => null);
      const json = res ? ((await res.json().catch(() => ({}))) as { voted?: boolean; votes?: number; error?: string }) : {};
      if (!res?.ok) {
        setToast(json.error ?? "Vote failed");
        setVoted((prev) => {
          const next = new Set(prev);
          if (had) next.add(song.id);
          else next.delete(song.id);
          return next;
        });
        setSongs((prev) => prev.map((s) => (s.id === song.id ? { ...s, votes: Math.max(0, s.votes + (had ? 1 : -1)) } : s)));
        return;
      }
      setSongs((prev) => prev.map((s) => (s.id === song.id ? { ...s, votes: json.votes ?? s.votes } : s)));
    },
    [voted],
  );

  // Keyboard
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement;
      if (t instanceof HTMLInputElement || t instanceof HTMLTextAreaElement) return;
      if (e.key === "ArrowRight" || e.key === "ArrowDown") {
        e.preventDefault();
        go(target.current + 1);
      } else if (e.key === "ArrowLeft" || e.key === "ArrowUp") {
        e.preventDefault();
        go(target.current - 1);
      } else if (e.key === " " && activeSong) {
        e.preventDefault();
        flip(activeSong.id);
      } else if (e.key === "Enter" && activeSong && t === document.body) {
        e.preventDefault();
        play(activeSong);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [go, flip, play, activeSong]);

  // Drag along the diagonal
  const onPointerDown = (e: React.PointerEvent) => {
    if (e.button !== 0) return;
    drag.current = { active: true, id: e.pointerId, startX: e.clientX, startY: e.clientY, startTarget: target.current, moved: 0 };
  };
  const onPointerMove = (e: React.PointerEvent) => {
    const d = drag.current;
    if (!d.active || e.pointerId !== d.id) return;
    const dx = e.clientX - d.startX;
    const dy = e.clientY - d.startY;
    d.moved = Math.max(d.moved, Math.abs(dx) + Math.abs(dy));
    if (d.moved > 6 && !rootRef.current!.hasPointerCapture(e.pointerId)) rootRef.current!.setPointerCapture(e.pointerId);
    const along = (-dx + dy) / (size.current.mobile ? size.current.w * 0.55 : size.current.w * 0.32);
    target.current = clampIdx(d.startTarget + along);
  };
  const onPointerUp = (e: React.PointerEvent) => {
    const d = drag.current;
    if (!d.active || e.pointerId !== d.id) return;
    d.active = false;
    if (d.moved > 6) {
      go(target.current);
      return;
    }
    // A tap: front disc → play/open, other disc → bring it to the front
    const hit = (e.target as HTMLElement).closest<HTMLElement>("[data-disc-index]");
    if (!hit) return;
    const idx = Number(hit.dataset.discIndex);
    if (idx === active && activeSong) play(activeSong);
    else go(idx);
  };

  if (!n || !activeSong) return null;

  const mounted: number[] = [];
  for (let i = Math.max(0, active - 3); i <= Math.min(n - 1, active + 3); i++) mounted.push(i);
  const isPlaying = playingId === activeSong.id;
  // "Kesariya (From \"Brahmastra\")" → "Kesariya"; the full title stays in the details rows
  const displayTitle = activeSong.title.replace(/\s*[([](?:from|feat\.?|ft\.?|with)\b[^)\]]*[)\]]/gi, "").trim() || activeSong.title;
  const hasVoted = voted.has(activeSong.id);

  return (
    <>
      {navSlot &&
        createPortal(
          <Link href="/jukebox/add" className="pill pill--ink">
            + Add<span className="hidden sm:inline">&nbsp;song</span>
          </Link>,
          navSlot,
        )}

      {/* Sort switch, same slot as the Archive view switcher */}
      <nav aria-label="Sort discs" className="fixed inset-x-0 bottom-4 z-[300] mx-auto flex w-max items-center gap-1 rounded-full bg-paper p-1">
        <BracketButton active={sort === "new"} onClick={() => { setSort("new"); go(0); }}>Newest</BracketButton>
        <BracketButton active={sort === "top"} onClick={() => { setSort("top"); go(0); }}>Top voted</BracketButton>
      </nav>

      <div
        ref={rootRef}
        data-lenis-prevent
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        onDragStart={(e) => e.preventDefault()}
        role="region"
        aria-roledescription="carousel"
        aria-label={`Fest Jukebox. ${activeSong.title} by ${activeSong.artist}, ${active + 1} of ${n}. Use left and right arrow keys to browse, Enter to play, Space to flip the disc.`}
        className="fixed inset-0 cursor-grab touch-none overflow-hidden bg-blush select-none active:cursor-grabbing"
      >
        {mounted.map((i) => (
          <div
            key={list[i].id}
            data-disc-index={i}
            ref={(el) => {
              if (el) discRefs.current.set(String(i), el);
              else discRefs.current.delete(String(i));
            }}
            className="absolute top-0 left-0 will-change-transform"
            style={{ opacity: 0 }}
          >
            <Disc
              song={list[i]}
              flipped={flipped.has(list[i].id)}
              playing={playingId === list[i].id}
              active={i === active}
              scribbleKey={i === active ? scribble : 0}
            />
          </div>
        ))}
      </div>

      {/* Front-disc details (top-left, like the reference's credits block) */}
      <section
        key={activeSong.id}
        aria-live="polite"
        className="rise pointer-events-none fixed top-16 left-3 z-[200] w-[min(21rem,calc(100vw-1.5rem))] rounded-[var(--radius-tile)] bg-paper p-4 md:top-[4.75rem] md:left-5"
      >
        <h1
          className="font-display mb-2 break-words"
          style={{ fontSize: displayTitle.length > 18 ? "clamp(1.3rem, 2.6vw, 2.1rem)" : "clamp(1.6rem, 3.6vw, 3rem)" }}
        >
          {displayTitle}
        </h1>
        <dl className="mono-label">
          {[
            ...(displayTitle !== activeSong.title ? [["Title", activeSong.title]] : []),
            ["Artist", activeSong.artist],
            ["Added by", activeSong.addedBy],
            ...(activeSong.dedication ? [["For", activeSong.dedication]] : []),
            ["Disc", `#${padNumber(activeSong.number)}`],
          ].map(([k, v]) => (
            <div key={k} className="flex justify-between gap-4 border-t border-line py-1.5">
              <dt className="text-muted">{k}</dt>
              <dd className="text-right normal-case">{v}</dd>
            </div>
          ))}
        </dl>
      </section>

      {/* Controls under the disc (the reference's two quote columns) */}
      <div
        key={`c-${activeSong.id}`}
        className="rise fixed inset-x-0 bottom-20 z-[200] mx-auto flex w-max items-start gap-6 md:gap-10"
      >
        <div className="flex flex-col items-center gap-1 text-center">
          <button
            type="button"
            onClick={() => vote(activeSong)}
            aria-pressed={hasVoted}
            className={`pill h-12 cursor-pointer px-5 text-base ${hasVoted ? "!bg-pink !text-paper" : "pill--paper"}`}
          >
            {hasVoted ? "♥" : "♡"} {activeSong.votes}
          </button>
          <span className="mono-sm uppercase text-muted">{hasVoted ? "You voted" : "Vote to get it on the home page"}</span>
        </div>
        <div className="flex flex-col items-center gap-1 text-center">
          <button
            type="button"
            onClick={() => play(activeSong)}
            className="pill pill--ink h-12 cursor-pointer px-5 text-base"
          >
            {activeSong.demo
              ? "▶ Play 0:30"
              : activeSong.source === "spotify" || !activeSong.preview
              ? spotifyId === activeSong.externalId ? "× Close player" : "▶ Open in Spotify"
              : isPlaying ? `❚❚ 0:${String(remaining).padStart(2, "0")}` : "▶ Play 0:30"}
          </button>
          {activeSong.source === "itunes" && activeSong.externalUrl ? (
            <a
              href={activeSong.externalUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mono-sm uppercase text-muted underline underline-offset-2 hover:text-ink"
            >
              Preview via Apple Music ↗
            </a>
          ) : (
            <span className="mono-sm uppercase text-muted">{activeSong.demo ? "Demo disc" : "Plays on Spotify"}</span>
          )}
        </div>
      </div>

      <p className="mono-sm pointer-events-none fixed right-5 bottom-5 z-[200] hidden rounded-full bg-paper px-3 py-2 uppercase md:block">
        {String(active + 1).padStart(2, "0")} / {String(n).padStart(2, "0")}
      </p>
      <p className="mono-sm pointer-events-none fixed bottom-5 left-5 z-[200] hidden rounded-full bg-paper px-3 py-2 uppercase md:block">
        {demo ? "Demo discs · " : ""}← → browse · enter play · space flip
      </p>

      {spotifyId && (
        <div className="fixed right-4 bottom-28 z-[250] w-[min(22rem,calc(100vw-2rem))] md:right-8 md:bottom-16 lg:right-12">
          <iframe
            title="Spotify player"
            src={`https://open.spotify.com/embed/track/${spotifyId}?utm_source=techithon27`}
            width="100%"
            height="152"
            allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
            loading="lazy"
            className="block border-0"
          />
        </div>
      )}

      <audio
        ref={audioRef}
        preload="none"
        onTimeUpdate={(e) => setRemaining(Math.max(0, Math.ceil((e.currentTarget.duration || 30) - e.currentTarget.currentTime)))}
        onEnded={() => setPlayingId(null)}
        onPause={() => setPlayingId(null)}
      />

      {toast && (
        <div role="status" className="mono-label fixed top-14 right-4 z-[300] flex items-center gap-2 rounded-full bg-ink px-4 py-2 text-paper md:right-8 lg:right-12">
          <span className="live-dot" aria-hidden="true" />
          {toast}
        </div>
      )}
    </>
  );
}
