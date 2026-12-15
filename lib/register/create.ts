import "server-only";
import { createAdminClient } from "@/lib/supabase/admin";
import { slotLabel } from "@/lib/events/catalog";
import { cleanPhone, type Draft, type PricedLine } from "@/lib/events/validate";
import type { PassData } from "@/lib/pass/types";
import { collectTeammates, teammateCode } from "./teammates";

export type Created = {
  id: string;
  code: string;
  token: string;
  pin?: string;
  /** One pass per teammate (D-042): emailed to each of them after the captain's. */
  teammates?: { email: string; code: string; token: string }[];
};

/** Postgres/PostgREST codes meaning "the registration tables don't exist yet". */
const MISSING_TABLE = new Set(["42P01", "PGRST205", "PGRST202"]);
export const MIGRATION_HINT =
  "The registration tables aren't in Supabase yet. Run the files in supabase/migrations/ in Supabase → SQL Editor, then try again.";

/**
 * Saves a registration with its events and teammates. Used by:
 *  - test mode (status 'paid', method 'test') — no money involved
 *  - Razorpay checkout (status 'pending' until the payment webhook) — Day 5a
 * Prices always come from the server-priced lines, never from the browser.
 */
export async function createRegistration(
  draft: Draft,
  items: PricedLine[],
  opts: { status: "paid" | "pending"; method?: string; markedBy?: string; deviceHash?: string },
): Promise<{ ok: true; reg: Created } | { ok: false; error: string; status?: number }> {
  const db = createAdminClient();
  const total = items.reduce((s, i) => s + i.option.price, 0);

  const { data: reg, error } = await db
    .from("registrations")
    .insert({
      name: draft.name.trim(),
      email: draft.email.trim().toLowerCase(),
      phone: `+91${cleanPhone(draft.phone)}`,
      college: draft.college.trim(),
      year: draft.year,
      status: opts.status,
      channel: opts.method === "test" ? "desk" : "online",
      method: opts.method ?? null,
      marked_by: opts.markedBy ?? null,
      amount_paise: total * 100,
      paid_at: opts.status === "paid" ? new Date().toISOString() : null,
    })
    .select("id, code, pass_token, pass_pin")
    .single();
  if (error || !reg) {
    if (error && MISSING_TABLE.has(error.code)) return { ok: false, error: MIGRATION_HINT };
    return { ok: false, error: "Couldn't save the registration. Try again." };
  }

  // Link the pass to the phone it was bought on (D-023). Separate update so a project that hasn't
  // run the stamps migration yet (no device_hash column) still registers fine.
  if (opts.deviceHash) await db.from("registrations").update({ device_hash: opts.deviceHash }).eq("id", reg.id);

  const rollback = async () => {
    await db.from("registrations").delete().eq("id", reg.id); // cascades to items + members
  };

  // D-049: claim_seats locks each event, recounts and inserts in one transaction, so a seat is never sold twice
  const { data: rows, error: itemErr } = await db.rpc("claim_seats", {
    p_registration: reg.id,
    p_items: items.map(({ event, option }) => ({
      event_slug: event.slug,
      option_id: option.id,
      amount_paise: option.price * 100,
      team_name: option.players.max > 1 ? draft.teams[event.slug]?.team.trim() || "" : "",
      seats: event.seats,
    })),
  });
  if (itemErr || !rows) {
    await rollback();
    const full = /sold_out:([a-z0-9-]+)/.exec(itemErr?.message ?? "")?.[1];
    if (full) return { ok: false, status: 409, error: `${items.find((i) => i.event.slug === full)?.event.name ?? "An event"} just sold out. Remove it or join its waitlist.` };
    if (itemErr && MISSING_TABLE.has(itemErr.code)) return { ok: false, error: MIGRATION_HINT };
    return { ok: false, error: "Couldn't save your events. Try again." };
  }

  // D-042: one pass per teammate (deduped by email across the captain's teams)
  const people = collectTeammates(
    draft,
    (rows as { id: string; event_slug: string }[]).map((r) => r.event_slug),
  );
  const passByEmail = new Map<string, { id: string; code: string; token: string }>();
  if (people.length) {
    const { data: passes, error: passErr } = await db
      .from("member_passes")
      .insert(people.map((p, i) => ({ registration_id: reg.id, code: teammateCode(reg.code, i), name: p.name, email: p.email, phone: p.phone || null })))
      .select("id, email, code, pass_token");
    if (passErr || !passes) {
      await rollback();
      return { ok: false, error: "Couldn't create your teammates' passes. Try again." };
    }
    for (const p of passes as { id: string; email: string; code: string; pass_token: string }[])
      passByEmail.set(p.email, { id: p.id, code: p.code, token: p.pass_token });
  }

  const members = (rows as { id: string; event_slug: string }[]).flatMap((r) =>
    (draft.teams[r.event_slug]?.members ?? [])
      .filter((m) => m.name.trim() && m.email.trim())
      .map((m) => {
        const email = m.email.trim().toLowerCase();
        const person = people.find((p) => p.email === email);
        return { item_id: r.id, name: m.name.trim(), email, phone: person?.phone || null, member_pass_id: passByEmail.get(email)?.id ?? null };
      }),
  );
  if (members.length) {
    const { error: memErr } = await db.from("team_members").insert(members);
    if (memErr) {
      await rollback();
      return { ok: false, error: "Couldn't save your teammates. Try again." };
    }
  }

  await db.from("audit_log").insert({
    actor: opts.markedBy ?? "system",
    action: opts.method === "test" ? "test_registration" : "registration_created",
    registration_id: reg.id,
    detail: { total, events: items.map((i) => i.event.slug) },
  });

  return {
    ok: true,
    reg: {
      id: reg.id,
      code: reg.code,
      token: reg.pass_token,
      pin: reg.pass_pin,
      teammates: [...passByEmail.entries()].map(([email, p]) => ({ email, code: p.code, token: p.token })),
    },
  };
}

/** PassData straight from what we just saved (avoids a second DB read before emailing). */
export function passFromDraft(draft: Draft, items: PricedLine[], reg: Created, paidVia: string): PassData {
  return {
    code: reg.code,
    token: reg.token,
    pin: reg.pin,
    status: "paid",
    name: draft.name.trim(),
    email: draft.email.trim().toLowerCase(),
    college: draft.college.trim(),
    total: items.reduce((s, i) => s + i.option.price, 0),
    paidVia,
    paidAt: new Date().toISOString(),
    items: items.map(({ event, option }) => {
      const t = option.players.max > 1 ? draft.teams[event.slug] : undefined;
      return {
        name: event.name,
        slot: slotLabel(event),
        mode: event.mode,
        venue: event.venue,
        team: t?.team.trim() || undefined,
        players: 1 + (t?.members.filter((m) => m.name.trim()).length ?? 0),
        amount: option.price,
      };
    }),
  };
}
