"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";

export function AdminLogin({
  error,
  signedInAs,
  next = "/admin/archive",
  label = "Organiser email",
  notAllowed = "is not on the organiser list.",
}: {
  error?: string;
  signedInAs?: string | null;
  /** where the email link lands after sign-in */
  next?: string;
  label?: string;
  notAllowed?: string;
}) {
  const [email, setEmail] = useState("");
  const [state, setState] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [problem, setProblem] = useState("Could not send the link. Try again.");

  // D-041: the server decides who gets a link (only ADMIN_EMAILS) and replies the same to everyone
  const send = async (e: React.FormEvent) => {
    e.preventDefault();
    setState("sending");
    const res = await fetch("/api/admin/login", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ email: email.trim(), next }),
    }).catch(() => null);
    if (res?.ok) return setState("sent");
    const j = ((await res?.json().catch(() => null)) ?? {}) as { error?: string };
    setProblem(j.error ?? "Could not send the link. Try again.");
    setState("error");
  };

  const signOut = async () => {
    await createClient().auth.signOut();
    window.location.reload();
  };

  return (
    <div className="flex max-w-md flex-col gap-6">
      {signedInAs && (
        <p className="mono-label rounded-2xl bg-blush px-4 py-3">
          {signedInAs} {notAllowed}{" "}
          <button type="button" onClick={signOut} className="cursor-pointer underline underline-offset-4">
            Sign out
          </button>
        </p>
      )}
      {error && <p className="mono-label rounded-2xl bg-blush px-4 py-3">That sign-in link expired or was already used.</p>}
      {state === "sent" ? (
        <p className="leading-relaxed">
          If that email is on the organiser list, a sign-in link is on its way. Check your inbox and spam. You can close this tab.
        </p>
      ) : (
        <form onSubmit={send} className="flex flex-col gap-4">
          <label className="flex flex-col gap-2">
            <span className="mono-label">{label}</span>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoComplete="email"
              className="w-full rounded-2xl border-2 border-transparent bg-paper-dark px-4 py-3 text-base outline-none focus:border-ink"
            />
          </label>
          <button
            type="submit"
            disabled={state === "sending"}
            className="pill pill--ink h-12 cursor-pointer px-6 disabled:opacity-50"
          >
            {state === "sending" ? "Sending…" : "Email me a sign-in link"}
          </button>
          {state === "error" && <p className="mono-label rounded-2xl bg-blush px-4 py-3">{problem}</p>}
        </form>
      )}
    </div>
  );
}
