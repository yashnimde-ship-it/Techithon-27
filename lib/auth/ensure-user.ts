import "server-only";
import { createAdminClient } from "@/lib/supabase/admin";

/**
 * Public sign-ups are switched off in Supabase (D-041), so nobody can create an account by calling
 * Supabase directly with the public key. Server code creates the account itself, and only for
 * people we have already allowed: emails on ADMIN_EMAILS and approved volunteers.
 * Returns true when the account exists (created now or already there).
 */
export async function ensureAuthUser(email: string): Promise<boolean> {
  const { error } = await createAdminClient().auth.admin.createUser({ email, email_confirm: true });
  if (!error) return true;
  const code = (error as { code?: string }).code;
  if (code === "email_exists" || error.status === 422 || /already/i.test(error.message)) return true;
  console.error("[auth] ensureAuthUser", error.message);
  return false;
}
