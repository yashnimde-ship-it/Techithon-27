import "server-only";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient, getAdminEmail } from "@/lib/supabase/server";

export type Scanner = { email: string; role: "admin" | "volunteer" };

/**
 * Who may check passes in (D-031): organisers on ADMIN_EMAILS, or a volunteer whose row is
 * 'approved'. Identity always comes from the Supabase session cookie, never from the request body.
 * Service role is used only to read that one volunteer row by the session's own email.
 */
export async function getScanner(): Promise<Scanner | null> {
  const admin = await getAdminEmail();
  if (admin) return { email: admin, role: "admin" };
  const { data } = await (await createClient()).auth.getUser();
  const email = data.user?.email?.toLowerCase();
  if (!email) return null;
  const { data: row } = await createAdminClient()
    .from("volunteers")
    .select("status")
    .eq("email", email)
    .maybeSingle<{ status: string }>();
  return row?.status === "approved" ? { email, role: "volunteer" } : null;
}

/** The signed-in email (any user), for "signed in but not approved" messages. */
export async function signedInEmail(): Promise<string | null> {
  const { data } = await (await createClient()).auth.getUser();
  return data.user?.email?.toLowerCase() ?? null;
}
