"use client";

import { useEffect, useRef } from "react";
import { createClient } from "@/lib/supabase/client";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { rowToSong, type Song, type SongRow } from "@/lib/jukebox/types";

/** New approvals and live vote counts both arrive as UPDATEs on approved songs. */
export function useJukeboxRealtime(onSong: (s: Song) => void) {
  const cb = useRef(onSong);
  useEffect(() => {
    cb.current = onSong;
  });
  useEffect(() => {
    if (!isSupabaseConfigured()) return;
    const supabase = createClient();
    const channel = supabase
      .channel("jukebox")
      .on(
        "postgres_changes",
        { event: "UPDATE", schema: "public", table: "songs", filter: "status=eq.approved" },
        (payload) => {
          const row = payload.new as SongRow;
          if (row?.status === "approved" && row.number) cb.current(rowToSong(row));
        },
      )
      .subscribe();
    return () => {
      supabase.removeChannel(channel);
    };
  }, []);
}
