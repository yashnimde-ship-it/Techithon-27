"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { eventName } from "@/lib/archive/events";
import { padNumber } from "@/lib/archive/types";
import { BracketButton } from "@/components/ui/BracketLink";

export type QueueItem = {
  id: string;
  number: number | null;
  name: string;
  caption: string | null;
  eventSlug: string | null;
  thumb: string;
  createdAt: string;
  /** Optional external link (e.g. the song on Apple Music / Spotify) to check before approving. */
  link?: string;
};

type Props = {
  pending: QueueItem[];
  approved: QueueItem[];
  counts: { pending: number; approved: number; rejected: number };
  email: string;
  /** Moderation API for this queue (photos by default). */
  endpoint?: string;
  noun?: string;
};

export function ModerationQueue({ pending: p0, approved: a0, counts: c0, email, endpoint = "/api/archive/moderate", noun = "the archive" }: Props) {
  const [tab, setTab] = useState<"pending" | "approved">("pending");
  const [pending, setPending] = useState(p0);
  const [approved, setApproved] = useState(a0);
  const [counts, setCounts] = useState(c0);
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const act = useCallback(
    async (item: QueueItem, action: "approve" | "reject" | "remove" | "delete") => {
      if (busy) return;
      if (action === "remove" && !window.confirm(`Hide #${padNumber(item.number ?? 0)} from ${noun}? (it can't be put back from here)`)) return;
      if (
        action === "delete" &&
        !window.confirm(`Delete ${item.number ? `#${padNumber(item.number)}` : "this item"} by ${item.name} permanently? This can't be undone.`)
      )
        return;
      setBusy(item.id);
      setError(null);
      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: item.id, action }),
      });
      const json = (await res.json().catch(() => ({}))) as { error?: string; photo?: { number: number } };
      setBusy(null);
      if (!res.ok) {
        setError(json.error ?? "Action failed.");
        return;
      }
      if (action === "approve") {
        setPending((l) => l.filter((x) => x.id !== item.id));
        setApproved((l) => [{ ...item, number: json.photo?.number ?? null }, ...l]);
        setCounts((c) => ({ ...c, pending: c.pending - 1, approved: c.approved + 1 }));
      } else if (action === "reject") {
        setPending((l) => l.filter((x) => x.id !== item.id));
        setCounts((c) => ({ ...c, pending: c.pending - 1, rejected: c.rejected + 1 }));
      } else if (action === "delete") {
        const wasPending = pending.some((x) => x.id === item.id);
        setPending((l) => l.filter((x) => x.id !== item.id));
        setApproved((l) => l.filter((x) => x.id !== item.id));
        setCounts((c) => (wasPending ? { ...c, pending: c.pending - 1 } : { ...c, approved: c.approved - 1 }));
      } else {
        setApproved((l) => l.filter((x) => x.id !== item.id));
        setCounts((c) => ({ ...c, approved: c.approved - 1, rejected: c.rejected + 1 }));
      }
    },
    [busy, endpoint, noun, pending],
  );

  const items = tab === "pending" ? pending : approved;
  const first = useMemo(() => pending[0], [pending]);

  // Keyboard: A = approve, R = reject the first pending item
  useEffect(() => {
    if (tab !== "pending") return;
    const onKey = (e: KeyboardEvent) => {
      if (!first || e.target instanceof HTMLInputElement) return;
      if (e.key === "a" || e.key === "A") act(first, "approve");
      if (e.key === "r" || e.key === "R") act(first, "reject");
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [tab, first, act]);

  return (
    <div className="flex flex-col gap-6">
      <div className="mono-label flex flex-wrap items-center gap-x-6 gap-y-2">
        <span>
          Pending <b className="text-signal">{counts.pending}</b>
        </span>
        <span>Approved {counts.approved}</span>
        <span>Rejected {counts.rejected}</span>
        <span className="text-muted">Signed in · {email}</span>
      </div>

      <div className="flex gap-4">
        <BracketButton active={tab === "pending"} onClick={() => setTab("pending")}>
          Pending
        </BracketButton>
        <BracketButton active={tab === "approved"} onClick={() => setTab("approved")}>
          Approved
        </BracketButton>
      </div>

      {tab === "pending" && pending.length > 0 && (
        <p className="mono-sm uppercase text-muted">Keyboard: A approve · R reject (top item)</p>
      )}
      {error && (
        <p role="alert" className="mono-label rounded-2xl bg-blush px-4 py-3">
          {error}
        </p>
      )}

      {items.length === 0 ? (
        <p className="mono-label py-12 text-muted">{tab === "pending" ? "Queue is empty." : "Nothing approved yet."}</p>
      ) : (
        <ul className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((item) => (
            <li key={item.id} className="flex flex-col gap-3 border border-line p-3">
              <img
                src={item.thumb}
                alt={`Upload by ${item.name}`}
                className="aspect-[4/3] w-full bg-paper-dark object-contain"
                loading="lazy"
              />
              <div className="mono-label flex flex-col gap-1">
                <span>
                  {item.number ? `#${padNumber(item.number)} · ` : ""}
                  {item.name}
                </span>
                {item.eventSlug && <span className="text-muted">{eventName(item.eventSlug)}</span>}
                {item.caption && <span className="normal-case text-muted">{item.caption}</span>}
                <span className="text-muted">{new Date(item.createdAt).toLocaleString("en-IN")}</span>
                {item.link && (
                  <a href={item.link} target="_blank" rel="noopener noreferrer" className="underline underline-offset-2 hover:opacity-60">
                    Listen to check ↗
                  </a>
                )}
              </div>
              <div className="flex gap-2">
                {tab === "pending" ? (
                  <>
                    <button
                      type="button"
                      disabled={busy === item.id}
                      onClick={() => act(item, "approve")}
                      className="pill pill--ink flex-1 cursor-pointer disabled:opacity-50"
                    >
                      Approve
                    </button>
                    <button
                      type="button"
                      disabled={busy === item.id}
                      onClick={() => act(item, "reject")}
                      className="pill pill--paper cursor-pointer border border-line disabled:opacity-50"
                    >
                      Reject
                    </button>
                  </>
                ) : (
                  <button
                    type="button"
                    disabled={busy === item.id}
                    onClick={() => act(item, "remove")}
                    className="pill pill--paper flex-1 cursor-pointer border border-line disabled:opacity-50"
                  >
                    Hide
                  </button>
                )}
                <button
                  type="button"
                  disabled={busy === item.id}
                  onClick={() => act(item, "delete")}
                  aria-label={`Delete ${item.name}'s ${noun === "the jukebox" ? "song" : "photo"} permanently`}
                  className="pill cursor-pointer bg-signal text-paper disabled:opacity-50"
                >
                  Delete
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
