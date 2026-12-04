import { connection } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { deviceHash } from "@/lib/device";

/** Which songs this device has voted for (so hearts render filled). */
export async function GET() {
  await connection(); // always per-request (never prerendered)
  if (!isSupabaseConfigured() || !process.env.SUPABASE_SERVICE_ROLE_KEY) return Response.json({ ids: [] });
  const { data } = await createAdminClient()
    .from("song_votes")
    .select("song_id")
    .eq("voter_hash", await deviceHash())
    .limit(500);
  return Response.json({ ids: (data ?? []).map((r) => r.song_id) });
}
