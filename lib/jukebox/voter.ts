import "server-only";
import { createHash } from "node:crypto";

/**
 * Anonymous voter id: SHA-256 of IP + user agent + server salt.
 * Not reversible, stores no personal data (DPDPA). One vote per song per device/network.
 */
export function voterHash(request: Request) {
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  const ua = request.headers.get("user-agent") ?? "";
  const salt = process.env.VOTE_SALT || "techithon27-jukebox";
  return createHash("sha256").update(`${ip}|${ua}|${salt}`).digest("hex");
}

export const clientIp = (request: Request) =>
  request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
