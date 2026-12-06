import "server-only";
import { createClient } from "@supabase/supabase-js";
import { SUPABASE_ANON_KEY, SUPABASE_URL, isSupabaseConfigured } from "@/lib/supabase/env";

import type { SeatMap } from "./catalog";

export { seatsLeft, type SeatMap } from "./catalog";

/** Server: seats taken per event via the public event_seats() function (numbers only). Empty before the migration. */
export async function fetchTaken(): Promise<{ taken: SeatMap; live: boolean }> {
  if (!isSupabaseConfigured()) return { taken: {}, live: false };
  const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, { auth: { persistSession: false } });
  const { data, error } = await supabase.rpc("event_seats");
  if (error || !data) return { taken: {}, live: false };
  return {
    taken: Object.fromEntries((data as { event_slug: string; taken: number }[]).map((r) => [r.event_slug, Number(r.taken)])),
    live: true,
  };
}
