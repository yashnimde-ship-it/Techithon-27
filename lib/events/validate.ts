/**
 * Registration rules shared by the browser (instant messages) and the server (the real check).
 * The server never trusts the browser's copy: it re-runs these and re-reads prices from the catalogue.
 */
import { bySlug, clashes, optionOf, type FestEvent, type FeeOption } from "./catalog";
import type { CartLine } from "./cart";

export type Member = { name: string; email: string; phone?: string }; // phone: 10 digits, without +91 (D-042)
export type Draft = {
  name: string;
  email: string;
  phone: string; // 10 digits, without +91
  college: string;
  year: string;
  teams: Record<string, { team: string; members: Member[] }>; // keyed by event slug; members exclude the captain
  agreed: boolean;
};

export const EMPTY_DRAFT: Draft = { name: "", email: "", phone: "", college: "", year: "", teams: {}, agreed: false };

export const YEARS = ["1st year", "2nd year", "3rd year", "4th year", "Postgraduate", "Other"];

const EMAIL = /^[^@\s]+@[^@\s]+\.[^@\s]{2,}$/;
export const cleanPhone = (p: string) => p.replace(/\D/g, "").replace(/^(91|0)(?=\d{10}$)/, "");

export type Errors = Record<string, string>;

export function checkDetails(d: Draft): Errors {
  const e: Errors = {};
  const name = d.name.trim();
  if (name.length < 2) e.name = "Enter your full name";
  else if (name.length > 80) e.name = "Keep your name under 80 characters";
  if (!EMAIL.test(d.email.trim())) e.email = "Enter an email like name@gmail.com";
  if (!/^[6-9]\d{9}$/.test(cleanPhone(d.phone))) e.phone = "Enter a 10-digit Indian mobile number";
  if (d.college.trim().length < 2) e.college = "Enter your college";
  if (!d.year) e.year = "Pick your year";
  return e;
}

/** Events in the pass that need a team, with the entry option the student chose. */
export const teamLines = (lines: CartLine[]) =>
  lines
    .map((l) => ({ event: bySlug(l.slug)!, option: optionOf(bySlug(l.slug)!, l.option)! }))
    .filter((t) => t.option.players.max > 1);

export function checkTeams(d: Draft, lines: CartLine[]): Errors {
  const e: Errors = {};
  const captain = d.email.trim().toLowerCase();
  // the same teammate on two of your teams must be the same person (one pass each, D-042)
  const phoneByEmail = new Map<string, string>();
  for (const { event, option } of teamLines(lines)) {
    const t = d.teams[event.slug] ?? { team: "", members: [] };
    const key = event.slug;
    if (t.team.trim().length < 2) e[`${key}.team`] = "Give your team a name";
    else if (t.team.trim().length > 60) e[`${key}.team`] = "Keep the team name under 60 characters";
    const filled = t.members.filter((m) => m.name.trim() || m.email.trim() || (m.phone ?? "").trim());
    const need = option.players.min - 1;
    if (filled.length < need) e[`${key}.members`] = `Add at least ${need} ${need === 1 ? "teammate" : "teammates"}`;
    if (filled.length > option.players.max - 1) e[`${key}.members`] = `Max ${option.players.max} players including you`;
    const seen = new Set([captain]);
    t.members.forEach((m, i) => {
      if (!m.name.trim() && !m.email.trim() && !(m.phone ?? "").trim()) return;
      if (m.name.trim().length < 2) e[`${key}.${i}.name`] = "Enter their name";
      const em = m.email.trim().toLowerCase();
      if (!EMAIL.test(em)) e[`${key}.${i}.email`] = "Enter their email";
      else if (seen.has(em)) e[`${key}.${i}.email`] = "Each player needs a different email";
      seen.add(em);
      const ph = cleanPhone(m.phone ?? "");
      if (!/^[6-9]\d{9}$/.test(ph)) e[`${key}.${i}.phone`] = "Enter their 10-digit mobile number";
      else if (EMAIL.test(em)) {
        const before = phoneByEmail.get(em);
        if (before && before !== ph) e[`${key}.${i}.phone`] = "Same email as on another team, so use the same phone";
        else phoneByEmail.set(em, ph);
      }
    });
  }
  return e;
}

export type PricedLine = { event: FestEvent; option: FeeOption };

/** Server-side: rebuild the pass from slugs only, refuse unknown events and clashes. */
export function pricePass(lines: CartLine[]): { ok: true; items: PricedLine[]; total: number } | { ok: false; error: string } {
  if (!Array.isArray(lines) || lines.length === 0) return { ok: false, error: "Your pass is empty." };
  if (lines.length > 20) return { ok: false, error: "Too many events in one pass." };
  const items: PricedLine[] = [];
  for (const l of lines) {
    const event = bySlug(String(l?.slug));
    const option = event && optionOf(event, String(l?.option));
    if (!event || !option) return { ok: false, error: "One of your events no longer exists. Refresh and try again." };
    if (items.some((i) => i.event.slug === event.slug)) return { ok: false, error: `${event.name} is in your pass twice.` };
    const clash = items.find((i) => clashes(i.event, event));
    if (clash) return { ok: false, error: `${event.name} clashes with ${clash.event.name}. Keep only one.` };
    items.push({ event, option });
  }
  return { ok: true, items, total: items.reduce((s, i) => s + i.option.price, 0) };
}
