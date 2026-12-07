"use client";

import { useSyncExternalStore } from "react";

/** Shown once, right after registering: confirms the pass email (or says why it didn't send). */
const read = () => {
  try {
    if (!new URLSearchParams(location.search).has("new")) return null;
    return sessionStorage.getItem("techithon27:emailed");
  } catch {
    return null;
  }
};

export function Welcome({ email }: { email: string }) {
  const status = useSyncExternalStore(() => () => {}, read, () => null);
  if (status === null) return null;
  const sent = status === "1";
  return (
    <div role="status" className={`mb-5 rounded-[1.5rem] p-4 ${sent ? "bg-mint" : "bg-butter"}`}>
      <p className="font-display text-2xl">You&apos;re registered!</p>
      <p className="mt-1 text-sm font-semibold">
        {sent
          ? `Your QR pass is on its way to ${email}. Check Spam if it isn't there in a minute.`
          : `Saved, but the email didn't go out: ${status === "0" ? "email isn't set up" : status} Keep this page: it is your pass.`}
      </p>
    </div>
  );
}
