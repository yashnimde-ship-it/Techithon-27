import { bySlug, slotLabel } from "@/lib/events/catalog";
import type { PassData } from "./types";

/** Sample pass for the test email and /pass/demo. Clearly marked as a sample everywhere it shows. */
export function demoPass(name = "Riya Patil", email = "riya@gmail.com"): PassData {
  const sprint = bySlug("code-sprint")!;
  const hack = bySlug("hack-24")!;
  return {
    code: "TEC-DEMO",
    token: "demo",
    status: "paid",
    name,
    email,
    college: "Atharva University",
    items: [
      { name: sprint.name, slot: slotLabel(sprint), mode: sprint.mode, venue: sprint.venue, players: 1, amount: sprint.options[0].price },
      { name: hack.name, slot: slotLabel(hack), mode: hack.mode, venue: hack.venue, team: "Null Pointers", players: 2, amount: hack.options[0].price },
    ],
    total: sprint.options[0].price + hack.options[0].price,
    paidVia: "UPI (test)",
    paidAt: new Date().toISOString(),
    demo: true,
    pin: "4821",
  };
}
