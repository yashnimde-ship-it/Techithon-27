import { siteOrigin } from "@/lib/pass/load";
import { sendMail } from "@/lib/pass/mailer";
import { createAdminClient } from "@/lib/supabase/admin";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { getAdminEmail } from "@/lib/supabase/server";

type Action = "approve" | "reject" | "revoke" | "delete";
const ACTIONS = new Set<Action>(["approve", "reject", "revoke", "delete"]);
const fail = (status: number, error: string) => Response.json({ error }, { status });
const esc = (s: string) => s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

/** Organisers approve, reject, revoke or delete volunteer requests (D-031). */
export async function POST(request: Request) {
  if (!isSupabaseConfigured()) return fail(503, "Supabase not connected.");
  const admin = await getAdminEmail();
  if (!admin) return fail(401, "Not signed in as an organiser.");

  const body = (await request.json().catch(() => null)) as { id?: string; action?: Action } | null;
  if (!body?.id || !body.action || !ACTIONS.has(body.action)) return fail(400, "Bad request.");

  const supabase = createAdminClient();
  const { data: row } = await supabase.from("volunteers").select("*").eq("id", body.id).maybeSingle<{ id: string; name: string; email: string; status: string }>();
  if (!row) return fail(404, "Volunteer not found.");

  if (body.action === "delete") {
    const { error } = await supabase.from("volunteers").delete().eq("id", row.id);
    if (error) return fail(500, "Could not delete.");
    await supabase.from("audit_log").insert({
      actor: admin,
      action: "volunteer.delete",
      detail: { volunteer_id: row.id, name: row.name, email: row.email },
    });
    return Response.json({ ok: true });
  }

  const next = { approve: "approved", reject: "rejected", revoke: "revoked" }[body.action];
  const { error } = await supabase
    .from("volunteers")
    .update({ status: next, decided_by: admin, decided_at: new Date().toISOString() })
    .eq("id", row.id);
  if (error) return fail(500, "Could not update.");

  if (body.action !== "approve") return Response.json({ ok: true });

  // Tell them they're in. Sign-in itself is the normal email link on /scan (no codes to leak).
  const url = `${(await siteOrigin()).replace(/\/$/, "")}/scan`;
  const first = row.name.split(" ")[0];
  const mail = await sendMail({
    to: row.email,
    subject: "You're a TECHITHON'27 volunteer",
    text: `Hi ${first},\n\nYou're approved as a TECHITHON'27 volunteer.\n\nOpen ${url} on your phone, enter this email (${row.email}) and tap the sign-in link we send you. You can then scan participants' passes at the door.\n\nKeep this to yourself: only this email can sign in as you.\n\nTECHITHON'27, Atharva University`,
    html: `<div style="font-family:Arial,sans-serif;font-size:16px;line-height:1.5;color:#17131c">
<p>Hi ${esc(first)},</p>
<p>You're approved as a <b>TECHITHON'27 volunteer</b>.</p>
<p><a href="${esc(url)}" style="display:inline-block;background:#17131c;color:#fff;padding:12px 20px;border-radius:999px;text-decoration:none">Open the scanner</a></p>
<p>Enter this email (<b>${esc(row.email)}</b>) and tap the sign-in link we send you. You can then scan participants' passes at the door.</p>
<p style="color:#6b6470;font-size:14px">Only this email can sign in as you. TECHITHON'27, Atharva University</p>
</div>`,
  });
  return Response.json({ ok: true, emailed: mail.ok, emailError: mail.ok ? undefined : mail.error });
}
