"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";

export function AdminLogin({ error, signedInAs }: { error?: string; signedInAs?: string | null }) {
  const [email, setEmail] = useState("");
  const [state, setState] = useState<"idle" | "sending" | "sent" | "error">("idle");

  const send = async (e: React.FormEvent) => {
    e.preventDefault();
    setState("sending");
    const supabase = createClient();
    const { error: err } = await supabase.auth.signInWithOtp({
      email: email.trim(),
      options: {
        emailRedirectTo: `${window.location.origin}/auth/callback?next=/admin/archive`,
        shouldCreateUser: true,
      },
    });
    setState(err ? "error" : "sent");
  };

  const signOut = async () => {
    await createClient().auth.signOut();
    window.location.reload();
  };

  return (
    <div className="flex max-w-md flex-col gap-6">
      {signedInAs && (
        <p className="mono-label border-l-2 border-signal pl-2">
          {signedInAs} is not on the organiser list.{" "}
          <button type="button" onClick={signOut} className="cursor-pointer underline underline-offset-4">
            Sign out
          </button>
        </p>
      )}
      {error && <p className="mono-label border-l-2 border-signal pl-2">That sign-in link expired or was already used.</p>}
      {state === "sent" ? (
        <p className="leading-relaxed">Check your inbox for the sign-in link. You can close this tab.</p>
      ) : (
        <form onSubmit={send} className="flex flex-col gap-4">
          <label className="flex flex-col gap-2">
            <span className="mono-label">Organiser email</span>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoComplete="email"
              className="w-full border border-line bg-paper-dark px-3 py-3 outline-none focus:border-ink"
            />
          </label>
          <button
            type="submit"
            disabled={state === "sending"}
            className="mono-label inline-flex min-h-11 cursor-pointer items-center justify-center border border-ink bg-ink px-5 text-paper transition-colors hover:border-signal hover:bg-signal disabled:opacity-50"
          >
            {state === "sending" ? "Sending…" : "Email me a sign-in link"}
          </button>
          {state === "error" && <p className="mono-label border-l-2 border-signal pl-2">Could not send the link. Try again.</p>}
        </form>
      )}
    </div>
  );
}
