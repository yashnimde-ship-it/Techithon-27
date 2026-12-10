import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";

/**
 * Each poster's QR carries ?k=<code>, an HMAC of the spot. Typing /stamp/food-court from home
 * without the code does nothing. (A photo of the poster still works: it's a fest game, not a lock.)
 */
const secret = () => process.env.STAMP_SECRET || process.env.VOTE_SALT || "techithon27-stamps";

export const stampCode = (slug: string) => createHmac("sha256", secret()).update(`stamp:${slug}`).digest("hex").slice(0, 12);

export function checkStampCode(slug: string, code: string): boolean {
  if (!/^[0-9a-f]{12}$/.test(code)) return false;
  return timingSafeEqual(Buffer.from(stampCode(slug)), Buffer.from(code));
}
