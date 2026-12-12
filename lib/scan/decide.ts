/**
 * Whether a found pass may be checked in (D-031, D-039). Pure: no I/O, easy to test.
 * Returns null when the pass may go in, or the rejection to show the scanner. The route only
 * writes a check-in when this returns null, so a rejected pass is never checked in.
 */
export type Rejection = { result: "unpaid" | "test_pass" | "not_registered"; message: string };

export type DecidableReg = {
  status: string;
  method: string | null;
  /** For a teammate pass: only that teammate's team events (D-042). */
  registration_items: { event_slug: string; status: string }[];
  /** Set for a teammate pass: valid only at their team event(s), never at the main gate. */
  teammateEventNames?: string[];
};

const PAID = new Set(["paid", "partially_refunded"]);

export function decide(reg: DecidableReg, event: string, eventName: string | undefined, acceptTestPasses: boolean): Rejection | null {
  if (!PAID.has(reg.status))
    return {
      result: "unpaid",
      message: reg.status === "pending" ? "Payment not completed. Unauthorized pass." : `Pass is ${reg.status.replace(/_/g, " ")}. Unauthorized pass.`,
    };
  // Test-mode passes are marked paid but nobody paid: never valid for entry unless rehearsals are on
  if (reg.method === "test" && !acceptTestPasses)
    return { result: "test_pass", message: "Test registration, no payment taken. Unauthorized pass." };
  // D-042: a teammate pass checks in only at its team event's venue
  if (reg.teammateEventNames && event === "gate")
    return {
      result: "not_registered",
      message: `Teammate pass: valid only at ${reg.teammateEventNames.join(" and ") || "their team event"}. Check in at that venue. Unauthorized pass here.`,
    };
  if (event !== "gate" && !reg.registration_items.some((i) => i.event_slug === event && i.status === "active"))
    return { result: "not_registered", message: `Not registered for ${eventName ?? event}. Unauthorized pass.` };
  return null;
}

/** Shown when the same pass is scanned again for the same event: who checked it in first, and when. */
export function duplicateMessage(by: { name?: string | null; email?: string | null; organiser: boolean } | null, atIso?: string | null): string {
  const who = by ? `${by.organiser ? "organiser" : "volunteer"} ${by.name || by.email || ""}`.trim() : "";
  const at = atIso
    ? new Date(atIso).toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit", timeZone: "Asia/Kolkata" })
    : "";
  return `Already checked in${who ? ` by ${who}` : ""}${at ? ` at ${at}` : ""}. Unauthorized pass.`;
}
