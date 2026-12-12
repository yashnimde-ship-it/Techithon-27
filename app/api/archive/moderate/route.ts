import { createAdminClient } from "@/lib/supabase/admin";
import { getAdminEmail } from "@/lib/supabase/server";
import { BUCKET_PENDING, BUCKET_PUBLIC, isSupabaseConfigured } from "@/lib/supabase/env";
import type { PhotoRow } from "@/lib/archive/types";

type Action = "approve" | "reject" | "remove" | "delete";
const ACTIONS = new Set<Action>(["approve", "reject", "remove", "delete"]);

const fail = (status: number, error: string) => Response.json({ error }, { status });

export async function POST(request: Request) {
  if (!isSupabaseConfigured()) return fail(503, "Supabase not connected.");
  const admin = await getAdminEmail();
  if (!admin) return fail(401, "Not signed in as an organiser.");

  const body = (await request.json().catch(() => null)) as { id?: string; action?: Action } | null;
  if (!body?.id || !body.action || !ACTIONS.has(body.action)) return fail(400, "Bad request.");

  const supabase = createAdminClient();
  const { data: row, error } = await supabase.from("photos").select("*").eq("id", body.id).single<PhotoRow>();
  if (error || !row) return fail(404, "Photo not found.");
  const paths = [row.path_full, row.path_thumb];

  if (body.action === "approve") {
    if (row.status !== "pending") return fail(409, "Already moderated.");
    // Copy pending → public (download + upload works across buckets on every plan)
    for (const path of paths) {
      const { data: blob, error: dlErr } = await supabase.storage.from(BUCKET_PENDING).download(path);
      if (dlErr || !blob) return fail(500, "Could not read the pending file.");
      const { error: upErr } = await supabase.storage
        .from(BUCKET_PUBLIC)
        .upload(path, blob, { contentType: blob.type || "image/webp", upsert: true });
      if (upErr) return fail(500, "Could not publish the file.");
    }
    const { data: approved, error: rpcErr } = await supabase.rpc("approve_photo", { p_id: row.id });
    if (rpcErr) {
      await supabase.storage.from(BUCKET_PUBLIC).remove(paths);
      return fail(500, "Could not approve.");
    }
    await supabase.storage.from(BUCKET_PENDING).remove(paths);
    return Response.json({ ok: true, photo: approved });
  }

  if (body.action === "reject") {
    if (row.status !== "pending") return fail(409, "Already moderated.");
    await supabase.from("photos").update({ status: "rejected" }).eq("id", row.id);
    await supabase.storage.from(BUCKET_PENDING).remove(paths);
    return Response.json({ ok: true });
  }

  if (body.action === "delete") {
    // permanent: both copies of the files (whichever bucket they are in) and the row itself
    await supabase.storage.from(BUCKET_PENDING).remove(paths);
    await supabase.storage.from(BUCKET_PUBLIC).remove(paths);
    const { error: delErr } = await supabase.from("photos").delete().eq("id", row.id);
    if (delErr) return fail(500, "Could not delete.");
    await supabase.from("audit_log").insert({
      actor: admin,
      action: "photo.delete",
      detail: { photo_id: row.id, uploader_name: row.uploader_name, event_slug: row.event_slug },
    });
    return Response.json({ ok: true });
  }

  // remove: take an approved photo down (DPDPA takedown request)
  await supabase.from("photos").update({ status: "rejected" }).eq("id", row.id);
  await supabase.storage.from(BUCKET_PUBLIC).remove(paths);
  return Response.json({ ok: true });
}
