export type Photo = {
  id: string;
  number: number;
  name: string;
  caption: string | null;
  eventSlug: string | null;
  width: number;
  height: number;
  full: string;
  thumb: string;
  createdAt: string;
};

/** Row shape of the `photos` table. */
export type PhotoRow = {
  id: string;
  number: number | null;
  uploader_name: string;
  caption: string | null;
  event_slug: string | null;
  width: number;
  height: number;
  path_full: string;
  path_thumb: string;
  status: "pending" | "approved" | "rejected";
  consent: boolean;
  created_at: string;
  approved_at: string | null;
};

export const padNumber = (n: number) => String(n).padStart(3, "0");
