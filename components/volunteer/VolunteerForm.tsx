"use client";

import { useState } from "react";

const field = "w-full rounded-2xl border-2 border-transparent bg-paper-dark px-4 py-3 text-base outline-none focus:border-ink";

export function VolunteerForm() {
  const [state, setState] = useState<"idle" | "sending" | "sent">("idle");
  const [error, setError] = useState<string | null>(null);

  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    setState("sending");
    setError(null);
    const res = await fetch("/api/volunteer/apply", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ name: f.get("name"), email: f.get("email"), phone: f.get("phone") }),
    }).catch(() => null);
    if (res?.ok) return setState("sent");
    const j = (await res?.json().catch(() => null)) as { error?: string } | null;
    setError(j?.error ?? "Could not send. Check your connection and try again.");
    setState("idle");
  };

  if (state === "sent") {
    return (
      <div role="status" className="rounded-[1.4rem] border-[3px] border-ink bg-mint p-6">
        <p className="font-display text-2xl">Request sent ✓</p>
        <p className="mt-2 leading-relaxed">
          An organiser will review it. Once you&apos;re approved we&apos;ll email you a link to the scanner.
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="flex flex-col gap-5">
      <label className="flex flex-col gap-2">
        <span className="mono-label">Full name *</span>
        <input name="name" required minLength={2} maxLength={80} autoComplete="name" className={field} />
      </label>
      <label className="flex flex-col gap-2">
        <span className="mono-label">Gmail *</span>
        <input name="email" type="email" required maxLength={120} autoComplete="email" inputMode="email" className={field} />
        <span className="text-sm text-muted">You&apos;ll sign in to the scanner with this email.</span>
      </label>
      <label className="flex flex-col gap-2">
        <span className="mono-label">Mobile (optional)</span>
        <input name="phone" type="tel" inputMode="numeric" maxLength={14} autoComplete="tel" placeholder="98765 43210" className={field} />
      </label>
      {error && (
        <p role="alert" className="mono-label rounded-2xl bg-blush px-4 py-3">
          {error}
        </p>
      )}
      <button type="submit" disabled={state === "sending"} className="pill pill--ink h-12 cursor-pointer self-start px-6 disabled:opacity-50">
        {state === "sending" ? "Sending…" : "Ask to volunteer"}
      </button>
    </form>
  );
}
