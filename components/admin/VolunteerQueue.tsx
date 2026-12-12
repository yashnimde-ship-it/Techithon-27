"use client";

import Link from "next/link";
import { useState } from "react";

export type VolunteerRow = {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  status: "pending" | "approved" | "rejected" | "revoked";
  decided_by: string | null;
  created_at: string;
};
type Action = "approve" | "reject" | "revoke" | "delete";
/** Per-scanner check-ins by how they were made, plus failed typed-PIN attempts (D-038). */
export type ScanActivity = { qr: number; typed: number; override: number; failed: number };

/** Typed lookups should be rare; lots of them, or repeated wrong PINs, deserve a look. */
const suspicious = (a: ScanActivity) => a.failed >= 3 || (a.typed >= 5 && a.typed > a.qr);

const when = (iso: string) =>
  new Date(iso).toLocaleString("en-IN", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit", timeZone: "Asia/Kolkata" });

const TONE: Record<VolunteerRow["status"], string> = {
  pending: "bg-sun",
  approved: "bg-mint",
  rejected: "bg-blush",
  revoked: "bg-blush",
};

export function VolunteerQueue({
  rows: initial,
  stats,
  activity = {},
}: {
  rows: VolunteerRow[];
  stats: { gate: number; total: number };
  activity?: Record<string, ScanActivity>;
}) {
  const [rows, setRows] = useState(initial);
  const [busy, setBusy] = useState<string | null>(null);
  const [note, setNote] = useState<string | null>(null);

  const act = async (v: VolunteerRow, action: Action) => {
    if (action === "revoke" && !window.confirm(`Remove ${v.name}'s scanner access now?`)) return;
    if (action === "delete" && !window.confirm(`Delete ${v.name}'s request permanently? This can't be undone.`)) return;
    setBusy(v.id);
    setNote(null);
    const res = await fetch("/api/admin/volunteers", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ id: v.id, action }),
    }).catch(() => null);
    const j = (await res?.json().catch(() => null)) as { error?: string; emailed?: boolean; emailError?: string } | null;
    setBusy(null);
    if (!res?.ok) return setNote(j?.error ?? "Could not update. Try again.");
    if (action === "delete") setRows((l) => l.filter((x) => x.id !== v.id));
    else {
      const status = ({ approve: "approved", reject: "rejected", revoke: "revoked" } as const)[action];
      setRows((l) => l.map((x) => (x.id === v.id ? { ...x, status } : x)));
    }
    if (action === "approve")
      setNote(j?.emailed ? `Approved. ${v.name} has been emailed the scanner link.` : `Approved, but the email failed: ${j?.emailError ?? "unknown error"}. Send them the /scan link yourself.`);
  };

  const pending = rows.filter((r) => r.status === "pending");
  const approved = rows.filter((r) => r.status === "approved");
  const other = rows.filter((r) => r.status === "rejected" || r.status === "revoked");

  const card = (v: VolunteerRow) => (
    <li key={v.id} className="flex flex-col gap-3 rounded-[1.4rem] border-2 border-ink bg-paper p-4 sm:flex-row sm:items-center sm:justify-between">
      <div className="min-w-0">
        <p className="font-bold">
          {v.name}{" "}
          <span className={`mono-sm ml-1 rounded-full px-2 py-0.5 uppercase ${TONE[v.status]}`}>{v.status}</span>
        </p>
        <p className="truncate text-sm">{v.email}</p>
        <p className="mono-sm text-muted">
          {v.phone ?? "no phone"} · asked {when(v.created_at)}
          {v.decided_by ? ` · by ${v.decided_by}` : ""}
        </p>
        {(() => {
          const a = activity[v.email.toLowerCase()];
          if (!a) return null;
          return (
            <p className="mono-sm mt-1 flex flex-wrap items-center gap-2">
              <span>
                Scans: {a.qr} QR · {a.typed} typed · {a.failed} wrong PIN
              </span>
              {suspicious(a) && <span className="rounded-full bg-blush px-2 py-0.5 font-bold">Check typed lookups</span>}
            </p>
          );
        })()}
      </div>
      <div className="flex flex-wrap gap-2">
        {v.status !== "approved" && (
          <button type="button" disabled={busy === v.id} onClick={() => act(v, "approve")} className="pill pill--ink cursor-pointer disabled:opacity-50">
            Approve
          </button>
        )}
        {v.status === "pending" && (
          <button type="button" disabled={busy === v.id} onClick={() => act(v, "reject")} className="pill pill--paper cursor-pointer border border-line disabled:opacity-50">
            Reject
          </button>
        )}
        {v.status === "approved" && (
          <button type="button" disabled={busy === v.id} onClick={() => act(v, "revoke")} className="pill pill--paper cursor-pointer border border-line disabled:opacity-50">
            Revoke access
          </button>
        )}
        <button type="button" disabled={busy === v.id} onClick={() => act(v, "delete")} className="pill cursor-pointer bg-signal text-paper disabled:opacity-50">
          Delete
        </button>
      </div>
    </li>
  );

  const section = (title: string, list: VolunteerRow[], empty: string) => (
    <section key={title} className="flex flex-col gap-3">
      <h2 className="mono-label">
        {title} · {list.length}
      </h2>
      {list.length ? (
        <ul className="flex flex-col gap-3">
          {list.map(card)}
        </ul>
      ) : (
        <p className="text-sm text-muted">{empty}</p>
      )}
    </section>
  );

  return (
    <div className="flex max-w-3xl flex-col gap-10">
      <div className="flex flex-wrap items-center gap-3">
        <span className="pill pill--paper border border-line">Checked in at the gate: {stats.gate}</span>
        <span className="pill pill--paper border border-line">All check-ins: {stats.total}</span>
        <Link href="/scan" className="pill pill--ink">Open scanner →</Link>
        <Link href="/volunteer" className="mono-label underline underline-offset-4">Volunteer sign-up page</Link>
      </div>
      {note && (
        <p role="status" className="mono-label rounded-2xl bg-sun px-4 py-3">
          {note}
        </p>
      )}
      {section("Waiting for approval", pending, "No requests yet. Share /volunteer with your team.")}
      {section("Approved: can scan", approved, "Nobody approved yet.")}
      {other.length > 0 && section("Rejected or revoked", other, "")}
    </div>
  );
}
