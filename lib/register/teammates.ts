import { cleanPhone, type Draft } from "@/lib/events/validate";

/** A teammate as stored: one per person per registration (D-042). */
export type Teammate = { name: string; email: string; phone: string };

/**
 * Everyone on the captain's teams, once each (matched by email, first entry wins), in the order
 * they first appear. A person on two of the captain's teams gets ONE pass covering both events.
 * Only rows with a name and an email count (checkTeams has already validated them).
 */
export function collectTeammates(draft: Draft, eventSlugs: string[]): Teammate[] {
  const people = new Map<string, Teammate>();
  for (const slug of eventSlugs) {
    for (const m of draft.teams[slug]?.members ?? []) {
      const email = m.email.trim().toLowerCase();
      if (!m.name.trim() || !email || people.has(email)) continue;
      const digits = cleanPhone(m.phone ?? "");
      people.set(email, { name: m.name.trim(), email, phone: /^[6-9]\d{9}$/.test(digits) ? `+91${digits}` : "" });
    }
  }
  return [...people.values()];
}

/** Teammate pass codes hang off the registration's code: TEC-0042 → TEC-0042-2, -3, … */
export const teammateCode = (registrationCode: string, index: number) => `${registrationCode}-${index + 2}`;
