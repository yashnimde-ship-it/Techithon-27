"use client";

import { createBrowserClient } from "@supabase/ssr";
import { SUPABASE_ANON_KEY, SUPABASE_URL } from "./env";

/** Browser client: realtime reads + admin magic-link login only. Never writes data. */
export const createClient = () => createBrowserClient(SUPABASE_URL, SUPABASE_ANON_KEY);
