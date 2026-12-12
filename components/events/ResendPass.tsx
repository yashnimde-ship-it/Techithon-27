"use client";

import { useState } from "react";

/**
 * "Already registered? Resend my pass" (D-040). Sends the pass again to the registered email only;
 * the page never shows a pass, and the reply is the same whether or not the email is registered.
 */
export function ResendPass() {
  const [email, setEmail] = useState("");
  const [state, setState] = useState<"idle" | "sending" | "done" | "error">("idle");
  const [message, setMessage] = useState("");

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setState("sending");
    const res = await fetch("/api/pass/resend", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ email }),
    }).catch(() => null);
    const j = ((await res?.json().catch(() => null)) ?? {}) as { message?: string; error?: string };
    if (res?.ok) {
      setState("done");
      setMessage(j.message ?? "Sent.");
    } else {
      setState("error");
      setMessage(j.error ?? "Couldn't send right now. Try again in a minute.");
    }
  };

  return (
    <section id="resend" className="mt-16 max-w-xl scroll-mt-28 rounded-[1.4rem] border-2 border-ink bg-paper p-5 sm:p-6">
      <h2 className="font-display text-2xl">Already registered?</h2>
      <p className="mt-1 text-sm text-muted">Lost your pass email? We&apos;ll send it again to the address you registered with.</p>
      <form onSubmit={submit} className="mt-4 flex flex-col gap-2 sm:flex-row">
        <label htmlFor="resend-email" className="sr-only">
          Your registered email
        </label>
        <input
          id="resend-email"
          type="email"
          required
          autoComplete="email"
          inputMode="email"
          placeholder="you@gmail.com"
          value={email}
          onChange={(e) => {
            setEmail(e.target.value);
            if (state !== "sending") setState("idle");
          }}
          className="min-w-0 flex-1 rounded-full border-2 border-ink bg-paper px-4 py-3 text-base"
        />
        <button type="submit" disabled={state === "sending"} className="pill pill--ink h-12 cursor-pointer px-5 disabled:opacity-50">
          {state === "sending" ? "Sending…" : "Resend my pass"}
        </button>
      </form>
      {(state === "done" || state === "error") && (
        <p role="status" className={`mt-3 rounded-2xl px-4 py-3 text-sm ${state === "error" ? "bg-blush" : "bg-mint"}`}>
          {message}
        </p>
      )}
    </section>
  );
}
