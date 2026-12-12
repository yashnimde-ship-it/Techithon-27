import { createAdminClient } from "@/lib/supabase/admin";
import { getAdminEmail } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/env";

type Action = "approve" | "reject" | "remove" | "delete";
const ACTIONS = new Set<Action>(["approve", "reject", "remove", "delete"]);
const fail = (status: number, error: string) => Response.json({ error }, { status });

export async function POST(request: Request) {
  if (!isSupabaseConfigured()) return fail(503, "Supabase not connected.");
  if (!(await getAdminEmail())) return fail(401, "Not signed in as an organiser.");

  const body = (await request.json().catch(() => null)) as { id?: string; action?: Action } | null;
  if (!body?.id || !body.action || !ACTIONS.has(body.action)) return fail(400, "Bad request.");

  const supabase = createAdminClient();
  const { data: row } = await supabase
    .from("songs")
    .select("id, status, title, artist")
    .eq("id", body.id)
    .maybeSingle<{ id: string; status: string; title: string; artist: string }>();
  if (!row) return fail(404, "Song not found.");

  if (body.action === "approve") {
    if (row.status !== "pending") return fail(409, "Already moderated.");
    const { data, error } = await supabase.rpc("approve_song", { p_id: row.id });
    if (error) return fail(500, "Could not approve.");
    return Response.json({ ok: true, photo: data });
  }
  if (body.action === "delete") {
    // permanent: the song and its votes (song_votes cascades)
    const { error } = await supabase.from("songs").delete().eq("id", row.id);
    if (error) return fail(500, "Could not delete.");
    await supabase.from("audit_log").insert({
      actor: (await getAdminEmail()) ?? "system",
      action: "song.delete",
      detail: { song_id: row.id, title: row.title, artist: row.artist },
    });
    return Response.json({ ok: true });
  }
  if (body.action === "reject" && row.status !== "pending") return fail(409, "Already moderated.");
  await supabase.from("songs").update({ status: "rejected" }).eq("id", row.id);
  return Response.json({ ok: true });
}
