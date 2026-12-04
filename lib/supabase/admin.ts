import "server-only";
import { createClient } from "@supabase/supabase-js";
import { SUPABASE_URL } from "./env";

/**
 * Service-role client. Bypasses RLS: use ONLY inside app/api/** route handlers
 * and server-side admin code. Never import from a client component.
 */
/** Secret keys start with sb_secret_; legacy service_role keys are JWTs (eyJ…). */
export const isServiceKey = (k: string) => k.startsWith("sb_secret_") || k.startsWith("eyJ");

export function createAdminClient() {
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!SUPABASE_URL || !key) throw new Error("Supabase service role is not configured");
  if (!isServiceKey(key)) {
    throw new Error(
      "SUPABASE_SERVICE_ROLE_KEY is not a secret key. Use the sb_secret_… key (or the legacy service_role eyJ… key) from Supabase → Project Settings → API Keys, then restart the dev server.",
    );
  }
  return createClient(SUPABASE_URL, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}
