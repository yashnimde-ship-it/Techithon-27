"use client";

import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { ARCHIVE_EVENTS, eventName } from "@/lib/archive/events";
import { padNumber, type Photo } from "@/lib/archive/types";
import { BracketButton } from "@/components/ui/BracketLink";
import { GridCanvas } from "./GridCanvas";
import { ListView } from "./ListView";
import { GalleryView } from "./GalleryView";
import { useArchiveRealtime } from "./useArchiveRealtime";

const VIEWS = ["grid", "list", "gallery"] as const;
type View = (typeof VIEWS)[number];
const isView = (v: string | null): v is View => !!v && (VIEWS as readonly string[]).includes(v);

const noopSubscribe = () => () => {};

type Props = { initialPhotos: Photo[]; demo: boolean };

export function ArchiveBrowser({ initialPhotos, demo: initialDemo }: Props) {
  const params = useSearchParams();
  const urlView = params.get("view");
  const view: View = isView(urlView) ? urlView : "grid";

  const [photos, setPhotos] = useState(initialPhotos);
  const [demo, setDemo] = useState(initialDemo);
  const [event, setEvent] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [toast, setToast] = useState<Photo | null>(null);
  const [freshId, setFreshId] = useState<string | null>(null);
  const searchRef = useRef<HTMLInputElement>(null);
  const navSlot = useSyncExternalStore(
    noopSubscribe,
    () => document.getElementById("nav-page-slot"),
    () => null,
  );

  const setView = (v: View) => {
    const url = new URL(window.location.href);
    url.searchParams.set("view", v);
    window.history.replaceState(null, "", url);
    window.scrollTo(0, 0);
  };

  useArchiveRealtime(
    useCallback(
      (p: Photo) => {
        setPhotos((prev) => {
          const base = demo ? [] : prev;
          return [p, ...base.filter((x) => x.id !== p.id)];
        });
        setDemo(false);
        setToast(p);
        setFreshId(p.id);
      },
      [demo],
    ),
  );

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 4000);
    return () => clearTimeout(t);
  }, [toast]);

  useEffect(() => {
    if (searchOpen) searchRef.current?.focus();
  }, [searchOpen]);

  // Search lives in the global nav, next to [ UPLOAD ] (rendered into the nav's slot via a portal)
  const searchUI = searchOpen ? (
    <input
      ref={searchRef}
      value={query}
      onChange={(e) => setQuery(e.target.value)}
      onKeyDown={(e) => {
        if (e.key === "Escape") {
          setQuery("");
          setSearchOpen(false);
        }
      }}
      onBlur={() => !query && setSearchOpen(false)}
      placeholder="NAME, #, EVENT"
      aria-label="Search the archive"
      className="mono-label h-10 w-32 rounded-full bg-paper px-4 outline-none placeholder:text-muted focus:ring-2 focus:ring-ink sm:w-44 md:w-56"
      style={{ fontSize: 16 }}
    />
  ) : (
    <BracketButton onClick={() => setSearchOpen(true)} active={!!query}>
      Search
    </BracketButton>
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return photos.filter((p) => {
      if (event && p.eventSlug !== event) return false;
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        (p.caption ?? "").toLowerCase().includes(q) ||
        padNumber(p.number).includes(q) ||
        (eventName(p.eventSlug) ?? "").toLowerCase().includes(q)
      );
    });
  }, [photos, event, query]);

  return (
    <>
      {/* View switcher: floating dock, bottom centre (thumb reach on phones) */}
      <nav
        aria-label="Archive views"
        className="fixed inset-x-0 bottom-4 z-50 mx-auto flex w-max items-center gap-1 rounded-full bg-paper p-1"
      >
        {VIEWS.map((v) => (
          <BracketButton key={v} active={view === v} onClick={() => setView(v)} className="capitalize">
            {v}
          </BracketButton>
        ))}
      </nav>

      {navSlot && createPortal(searchUI, navSlot)}

      {/* Toolbar */}
      <div className="pointer-events-none fixed inset-x-0 top-16 z-40 flex items-start justify-between gap-4 px-3 md:top-[4.5rem] md:px-5">
        <div className="pointer-events-auto flex flex-col items-start gap-1">
          <button
            type="button"
            onClick={() => setFiltersOpen((o) => !o)}
            aria-expanded={filtersOpen}
            className="pill pill--paper cursor-pointer"
          >
            Filters {filtersOpen ? "−" : "+"}
            {event && <span className="text-pink">· {eventName(event)}</span>}
          </button>
          {filtersOpen && (
            <ul className="flex flex-col rounded-[var(--radius-tile)] bg-paper p-3">
              <li>
                <button
                  type="button"
                  onClick={() => setEvent(null)}
                  className={`mono-label min-h-9 cursor-pointer text-left hover:text-pink ${event === null ? "underline underline-offset-4" : "text-muted"}`}
                >
                  All entries ({photos.length})
                </button>
              </li>
              {ARCHIVE_EVENTS.map((e) => {
                const count = photos.filter((p) => p.eventSlug === e.slug).length;
                return (
                  <li key={e.slug}>
                    <button
                      type="button"
                      onClick={() => setEvent(e.slug)}
                      disabled={count === 0}
                      className={`mono-label min-h-9 cursor-pointer text-left hover:text-pink disabled:cursor-default disabled:opacity-40 disabled:hover:text-inherit ${event === e.slug ? "underline underline-offset-4" : "text-muted"}`}
                    >
                      {e.name} ({count})
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

      </div>

      {demo && view !== "gallery" && (
        <p className="mono-sm pointer-events-none fixed bottom-20 left-3 z-40 rounded-full bg-paper px-3 py-2 uppercase md:bottom-5 md:left-5">
          Demo posters · <Link href="/archive/upload" className="pointer-events-auto underline underline-offset-4 hover:text-pink">be the first to upload</Link>
        </p>
      )}

      {filtered.length === 0 ? (
        <div className="flex min-h-svh flex-col items-center justify-center gap-4 px-4 text-center">
          <p className="mono-label">No entries match</p>
          <BracketButton
            onClick={() => {
              setEvent(null);
              setQuery("");
            }}
          >
            Clear filters
          </BracketButton>
        </div>
      ) : view === "grid" ? (
        <GridCanvas photos={filtered} />
      ) : view === "list" ? (
        <ListView photos={filtered} freshId={freshId} />
      ) : (
        <GalleryView key={`${event ?? "all"}|${query}`} photos={filtered} />
      )}

      {toast && (
        <div
          role="status"
          className="mono-label fixed right-3 bottom-20 z-50 flex items-center gap-2 rounded-full bg-ink px-4 py-2 text-paper md:right-8 md:bottom-6"
        >
          <span className="live-dot" aria-hidden="true" />
          New entry #{padNumber(toast.number)} · {toast.name}
        </div>
      )}
    </>
  );
}
