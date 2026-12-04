import { publicUrl } from "@/lib/supabase/env";
import type { Photo, PhotoRow } from "./types";

export const rowToPhoto = (r: PhotoRow): Photo => ({
  id: r.id,
  number: r.number ?? 0,
  name: r.uploader_name,
  caption: r.caption,
  eventSlug: r.event_slug,
  width: r.width,
  height: r.height,
  full: publicUrl(r.path_full),
  thumb: publicUrl(r.path_thumb),
  createdAt: r.approved_at ?? r.created_at,
});
