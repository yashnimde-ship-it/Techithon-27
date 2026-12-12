/**
 * Whether a found pass may be checked in (D-031, D-039). Pure: no I/O, easy to test.
 * Returns null when the pass may go in, or the rejection to show the scanner. The route only
 * writes a check-in when this returns null, so a rejected pass is never checked in.
 */
export type Rejection = { result: "unpaid" | "test_pass" | "not_registered"; message: string };

export type DecidableReg = {
  status: string;
  method: string | null;
  registration_items: { event_slug: string; status: string }[];
};

const PAID = new Set(["paid", "partially_refunded"]);

export function decide(reg: DecidableReg, event: string, eventName: string | undefined, acceptTestPasses: boolean): Rejection | null {
  if (!PAID.has(reg.status))
    return {
      result: "unpaid",
      message: reg.status === "pending" ? "Payment not completed. Don't let them in." : `Pass is ${reg.status.replace(/_/g, " ")}. Don't let them in.`,
    };
  // Test-mode passes are marked paid but nobody paid: never valid for entry unless rehearsals are on
  if (reg.method === "test" && !acceptTestPasses)
    return { result: "test_pass", message: "Test registration, no payment taken. Not valid for entry. Don't let them in." };
  if (event !== "gate" && !reg.registration_items.some((i) => i.event_slug === event && i.status === "active"))
    return { result: "not_registered", message: `Not registered for ${eventName ?? event}. Don't let them in.` };
  return null;
}

/** Shown when the same pass is scanned again for the same event. */
export const DUPLICATE = "Already checked in. You're scanning this pass again. Don't let them in twice.";
