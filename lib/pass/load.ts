import "server-only";
import { headers } from "next/headers";
import { bySlug, slotLabel } from "@/lib/events/catalog";
import { createAdminClient } from "@/lib/supabase/admin";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { demoPass } from "./demo";
import type { PassData, PassStatus } from "./types";

/**
 * Site origin for links/QRs (D-037). Production never trusts request headers for this: emails and
 * magic-link redirects built from a spoofable Host/X-Forwarded-Host could point at another site.
 * Order: NEXT_PUBLIC_SITE_URL → Vercel's own production domain → (dev only) the request's host.
 */
export async function siteOrigin() {
  if (process.env.NEXT_PUBLIC_SITE_URL) return process.env.NEXT_PUBLIC_SITE_URL;
  if (process.env.VERCEL_PROJECT_PRODUCTION_URL) return `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`;
  if (process.env.NODE_ENV === "production") {
    throw new Error("Set NEXT_PUBLIC_SITE_URL: links and emails can't be built from request headers in production.");
  }
  const h = await headers();
  const host = h.get("x-forwarded-host") ?? h.get("host") ?? "localhost:3000";
  const proto = h.get("x-forwarded-proto") ?? (host.startsWith("localhost") || host.startsWith("127.") ? "http" : "https");
  return `${proto}://${host}`;
}

type Row = {
  code: string; pass_token: string; pass_pin: string | null; status: PassStatus; name: string; email: string; college: string;
  amount_paise: number; method: string | null; channel: "online" | "desk"; paid_at: string | null;
  registration_items: { event_slug: string; amount_paise: number; team_name: string | null; status: string; team_members: { id: string }[] }[];
};

/**
 * Look up one pass by its unguessable token (D-017). Returns only that registration.
 * The token is the secret; there is no listing or search here.
 */
export async function loadPass(token: string): Promise<PassData | null> {
  if (token === "demo") return demoPass();
  if (!/^[a-f0-9]{32}$/.test(token) || !isSupabaseConfigured() || !process.env.SUPABASE_SERVICE_ROLE_KEY) return null;
  const { data } = await createAdminClient()
    .from("registrations")
    .select("code, pass_token, pass_pin, status, name, email, college, amount_paise, method, channel, paid_at, registration_items(event_slug, amount_paise, team_name, status, team_members(id))")
    .eq("pass_token", token)
    .maybeSingle<Row>();
  if (!data) return loadTeammatePass(token);
  return {
    code: data.code,
    token: data.pass_token,
    pin: data.pass_pin ?? undefined,
    status: data.status,
    name: data.name,
    email: data.email,
    college: data.college,
    total: data.amount_paise / 100,
    paidVia: data.method === "test" ? "TEST (no payment)" : data.channel === "desk" ? "Desk" : (data.method ?? undefined)?.toUpperCase(),
    paidAt: data.paid_at ?? undefined,
    items: data.registration_items.map((i) => {
      const e = bySlug(i.event_slug);
      return {
        name: e?.name ?? i.event_slug,
        slot: e ? slotLabel(e) : "",
        mode: e?.mode ?? "Offline",
        venue: e?.venue ?? "TBA",
        team: i.team_name ?? undefined,
        players: 1 + i.team_members.length,
        amount: i.amount_paise / 100,
        refunded: i.status !== "active",
      };
    }),
  };
}

type TeammateRow = {
  code: string; pass_token: string; pass_pin: string | null; name: string; email: string;
  registrations: { status: PassStatus; name: string; method: string | null; channel: "online" | "desk"; paid_at: string | null } | null;
  team_members: { registration_items: { event_slug: string; team_name: string | null; status: string; team_members: { id: string }[] } | null }[];
};

/** A teammate's own pass (D-042): only their team events, paid by the captain, no prices. */
async function loadTeammatePass(token: string): Promise<PassData | null> {
  const { data } = await createAdminClient()
    .from("member_passes")
    .select("code, pass_token, pass_pin, name, email, registrations(status, name, method, channel, paid_at), team_members(registration_items(event_slug, team_name, status, team_members(id)))")
    .eq("pass_token", token)
    .maybeSingle<TeammateRow>();
  if (!data || !data.registrations) return null;
  const reg = data.registrations;
  const seen = new Set<string>();
  const items = data.team_members
    .map((t) => t.registration_items)
    .filter((i): i is NonNullable<typeof i> => !!i && !seen.has(i.event_slug) && !!seen.add(i.event_slug))
    .map((i) => {
      const e = bySlug(i.event_slug);
      return {
        name: e?.name ?? i.event_slug,
        slot: e ? slotLabel(e) : "",
        mode: e?.mode ?? ("Offline" as const),
        venue: e?.venue ?? "TBA",
        team: i.team_name ?? undefined,
        players: 1 + i.team_members.length,
        amount: 0,
        refunded: i.status !== "active",
      };
    });
  return {
    code: data.code,
    token: data.pass_token,
    pin: data.pass_pin ?? undefined,
    status: reg.status,
    name: data.name,
    email: data.email,
    college: "",
    teammateOf: reg.name,
    total: 0,
    paidVia: reg.method === "test" ? "TEST (no payment)" : reg.channel === "desk" ? "Desk" : (reg.method ?? undefined)?.toUpperCase(),
    paidAt: reg.paid_at ?? undefined,
    items,
  };
}
