/** Everything a QR pass shows. Built from a registration row (or the demo sample). */
export type PassItem = {
  name: string;
  slot: string; // "Day 1 · 11 am–1 pm"
  mode: "Offline" | "Online";
  venue: string;
  team?: string;
  players: number;
  amount: number; // rupees
  refunded?: boolean;
};

export type PassStatus = "paid" | "pending" | "refunded" | "partially_refunded" | "refund_processing" | "failed" | "expired";

export type PassData = {
  code: string; // TEC-0142
  token: string; // unguessable id in the QR + link
  status: PassStatus;
  name: string;
  email: string;
  college: string;
  items: PassItem[];
  total: number;
  paidVia?: string; // "UPI", "Card", "Desk (cash)"
  paidAt?: string; // ISO
  demo?: boolean;
  pin?: string; // 4-digit door PIN, only needed when the QR won't scan (D-038)
  teammateOf?: string; // captain's name when this is a teammate pass: valid only at their team events (D-042)
};

export const isValidPass = (p: PassData) => p.status === "paid" || p.status === "partially_refunded";
