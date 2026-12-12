/**
 * Typed pass codes need a second factor (D-038). A QR scan proves the attendee holds the pass
 * (its 32-hex token is unguessable); a typed TEC code is short and sequential, so it proves
 * nothing on its own. The attendee must also give their pass PIN (shown under the QR) or the
 * last 4 digits of the phone they registered with. Pure functions: no I/O, easy to test.
 */

/** Typed lookups per scanner per window. Volunteers type rarely; organisers handle the desk. */
export const TYPED_LIMIT = { volunteer: 10, admin: 30, windowMs: 10 * 60_000 } as const;
/** Attempts per pass code per window, whoever types it. Stops guessing one person's PIN. */
export const CODE_ATTEMPTS = { max: 5, windowMs: 15 * 60_000 } as const;

/** One answer for "no such code", "wrong PIN" and anything else that fails the check. */
export const MISMATCH = "Code and PIN don't match. Check the code, or ask for the PIN under their QR.";
export const NEED_PIN = "Ask for the 4-digit PIN under their QR, or the last 4 digits of their phone.";
export const LOCKED = "Too many tries for this code. Scan their QR, or ask an organiser.";

export const cleanPin = (v: unknown) => String(v ?? "").replace(/\D/g, "");
export const isPin = (p: string) => /^\d{4}$/.test(p);

/** True when the PIN equals the pass PIN or the last 4 digits of the registered phone. */
export function pinMatches(reg: { pass_pin?: string | null; phone?: string | null }, pin: string): boolean {
  if (!isPin(pin)) return false;
  if (reg.pass_pin && reg.pass_pin === pin) return true;
  const digits = (reg.phone ?? "").replace(/\D/g, "");
  return digits.length >= 4 && digits.slice(-4) === pin;
}

export type Via = "qr" | "code" | "code-admin";

/** How a scan is treated: QR, typed + PIN, or an organiser's typed override (no PIN). */
export function scanMode(typed: boolean, isAdmin: boolean, pin: string): { via: Via; needPin: boolean } {
  if (!typed) return { via: "qr", needPin: false };
  if (!pin) return isAdmin ? { via: "code-admin", needPin: false } : { via: "code", needPin: true };
  return { via: "code", needPin: false };
}
