"use client";

import { useEffect, useRef } from "react";
import { createClient } from "@/lib/supabase/client";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { rowToPhoto } from "@/lib/archive/map";
import type { Photo, PhotoRow } from "@/lib/archive/types";

/** Calls `onApproved` whenever a photo is approved while the page is open. */
export function useArchiveRealtime(onApproved: (p: Photo) => void) {
  const cb = useRef(onApproved);
  useEffect(() => {
    cb.current = onApproved;
  });

  useEffect(() => {
    if (!isSupabaseConfigured()) return;
    const supabase = createClient();
    const channel = supabase
      .channel("archive-approved")
      .on(
        "postgres_changes",
        { event: "UPDATE", schema: "public", table: "photos", filter: "status=eq.approved" },
        (payload) => {
          const row = payload.new as PhotoRow;
          if (row?.status === "approved" && row.number) cb.current(rowToPhoto(row));
        },
      )
      .subscribe();
    return () => {
      supabase.removeChannel(channel);
    };
  }, []);
}
