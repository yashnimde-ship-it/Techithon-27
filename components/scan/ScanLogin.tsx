"use client";

import Link from "next/link";
import { useState } from "react";
import { createClient } from "@/lib/supabase/client";

const field = "w-full rounded-2xl border-2 border-transparent bg-paper-dark px-4 py-3 text-base outline-none focus:border-ink";

/**
 * Scanner sign-in (D-032): name + email are checked on the server against the approved list
 * before any sign-in email goes out. Mismatches go to the organisers for approval.
 */
export function ScanLogin({ error, signedInAs }: { error?: string; signedInAs?: string | null }) {
  const [state, setState] = useState<"idle" | "sending" | "sent" | "pending">("idle");
  const [msg, setMsg] = useState<string | null>(null);

  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    setState("sending");
    setMsg(null);
    const res = await fetch("/api/scan/login", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ name: f.get("name"), email: f.get("email") }),
    }).catch(() => null);
    const j = (await res?.json().catch(() => null)) as { status?: "sent" | "pending"; error?: string } | null;
    if (res?.ok && j?.status) return setState(j.status);
    setMsg(j?.error ?? "Couldn't reach the server. Try again.");
    setState("idle");
  };

  const signOut = async () => {
    await createClient().auth.signOut();
    window.location.reload();
  };

  if (state === "sent")
    return (
      <div role="status" className="rounded-[1.4rem] border-[3px] border-ink bg-mint p-6">
        <p className="font-display text-2xl">Check your email ✓</p>
        <p className="mt-2 leading-relaxed">Open the sign-in link on this phone to start scanning.</p>
      </div>
    );
  if (state === "pending")
    return (
      <div role="status" className="rounded-[1.4rem] border-[3px] border-ink bg-sun p-6">
        <p className="font-display text-2xl">Waiting for approval</p>
        <p className="mt-2 leading-relaxed">
          We couldn&apos;t match these details to an approved volunteer, so they&apos;ve gone to the organisers. Once approved,
          you&apos;ll get an email. Make sure your name and email are exactly what you gave when you asked to volunteer.
        </p>
      </div>
    );

  return (
    <div className="flex flex-col gap-5">
      {signedInAs && (
        <p className="mono-label rounded-2xl bg-blush px-4 py-3">
          {signedInAs} isn&apos;t an approved volunteer.{" "}
          <button type="button" onClick={signOut} className="cursor-pointer underline underline-offset-4">
            Sign out
          </button>
        </p>
      )}
      {error && <p className="mono-label rounded-2xl bg-blush px-4 py-3">That sign-in link expired or was already used. Ask for a new one.</p>}
      <form onSubmit={submit} className="flex flex-col gap-4">
        <label className="flex flex-col gap-2">
          <span className="mono-label">Full name (as approved)</span>
          <input name="name" required minLength={2} maxLength={80} autoComplete="name" className={field} />
        </label>
        <label className="flex flex-col gap-2">
          <span className="mono-label">Volunteer email</span>
          <input name="email" type="email" required maxLength={120} autoComplete="email" inputMode="email" className={field} />
        </label>
        {msg && (
          <p role="alert" className="mono-label rounded-2xl bg-blush px-4 py-3">
            {msg}
          </p>
        )}
        <button type="submit" disabled={state === "sending"} className="pill pill--ink h-12 cursor-pointer px-6 disabled:opacity-50">
          {state === "sending" ? "Checking…" : "Email me a sign-in link"}
        </button>
      </form>
      <p className="text-sm text-muted">
        Not a volunteer yet?{" "}
        <Link href="/volunteer" className="underline underline-offset-4 hover:text-signal">
          Ask to volunteer
        </Link>
      </p>
    </div>
  );
}
