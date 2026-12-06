import { connection } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { SUPABASE_ANON_KEY, SUPABASE_URL, isSupabaseConfigured } from "@/lib/supabase/env";

/** Seats taken per event. Public numbers only (the SQL function never returns names or emails). */
export async function GET() {
  await connection(); // always live: seat counts change every minute
  if (!isSupabaseConfigured()) return Response.json({ taken: {}, live: false });
  const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, { auth: { persistSession: false } });
  const { data, error } = await supabase.rpc("event_seats");
  // Before the registration migration is run the function doesn't exist yet: show full capacity
  if (error || !data) return Response.json({ taken: {}, live: false });
  const taken = Object.fromEntries((data as { event_slug: string; taken: number }[]).map((r) => [r.event_slug, Number(r.taken)]));
  return Response.json({ taken, live: true }, { headers: { "cache-control": "no-store" } });
}
