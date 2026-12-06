"use client";

import { useState } from "react";

/** On /pass/demo only: email this sample pass to an organiser address to check Gmail delivery. */
export function TestEmail() {
  const [to, setTo] = useState("");
  const [state, setState] = useState<{ busy?: boolean; ok?: boolean; msg?: string }>({});
  return (
    <form
      className="mt-6 rounded-[2rem] bg-paper-dark p-5"
      onSubmit={async (e) => {
        e.preventDefault();
        setState({ busy: true });
        const r = await fetch("/api/pass/test-email", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ to }),
        }).catch(() => null);
        const d = r ? await r.json().catch(() => ({})) : {};
        setState(r?.ok ? { ok: true, msg: `Sent to ${to}. Check your inbox (and Spam) in a minute.` } : { ok: false, msg: d.error ?? "No connection. Try again." });
      }}
    >
      <p className="font-bold">Test the pass email</p>
      <p className="mt-1 text-sm text-muted">Sends this sample pass from the fest Gmail. Organiser addresses only.</p>
      <div className="mt-3 flex flex-col gap-2 sm:flex-row">
        <label className="flex-1">
          <span className="sr-only">Your organiser email</span>
          <input type="email" required value={to} onChange={(e) => setTo(e.target.value)} placeholder="you@gmail.com" className="field" />
        </label>
        <button type="submit" disabled={state.busy} className="split split--ink">
          <span>{state.busy ? "Sending…" : "Email me this pass"}</span>
          <span aria-hidden="true">→</span>
        </button>
      </div>
      {state.msg && (
        <p role={state.ok ? "status" : "alert"} className={`mt-3 rounded-[1.25rem] p-3 text-sm font-semibold ${state.ok ? "bg-mint" : "bg-blush text-cherry"}`}>
          {state.msg}
        </p>
      )}
    </form>
  );
}
