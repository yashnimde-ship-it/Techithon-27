import "server-only";
import { createHash, randomUUID } from "node:crypto";
import { cookies } from "next/headers";

/**
 * Anonymous per-device identity (D-011).
 *
 * Why not IP + user agent: on campus, hundreds of phones share one Wi-Fi IP, and modern Chrome
 * sends the same reduced user agent on most Android phones, so they'd all look like one person.
 * Instead each browser gets a random ID in an httpOnly cookie. We only ever store a salted
 * SHA-256 of it, so it can't be traced back to a person (no personal data, DPDPA-friendly).
 *
 * It's a fair-use limit, not security: clearing cookies or using incognito resets it.
 */
const COOKIE = "t27_device";
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;

export async function deviceHash(): Promise<string> {
  const store = await cookies();
  let id = store.get(COOKIE)?.value;
  if (!id || !UUID.test(id)) {
    id = randomUUID();
    store.set(COOKIE, id, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      maxAge: 60 * 60 * 24 * 365,
      path: "/",
    });
  }
  const salt = process.env.VOTE_SALT || "techithon27";
  return createHash("sha256").update(`${id}|${salt}`).digest("hex");
}

/**
 * Read-only variant for Server Components (they can't set cookies): the hash of this browser's
 * existing ID, or null if it has never uploaded, voted or scanned a stamp.
 */
export async function readDeviceHash(): Promise<string | null> {
  const id = (await cookies()).get(COOKIE)?.value;
  if (!id || !UUID.test(id)) return null;
  const salt = process.env.VOTE_SALT || "techithon27";
  return createHash("sha256").update(`${id}|${salt}`).digest("hex");
}

/** Network address, only for coarse abuse caps (shared on campus Wi-Fi, so keep these generous). */
export const clientIp = (request: Request) =>
  request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";

/** Per-person submission caps (pending + approved count; rejected don't). */
export const LIMITS = { photos: 3, songs: 2 } as const;
