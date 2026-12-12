import type { Metadata } from "next";
import { connection } from "next/server";
import { Suspense } from "react";
import { AdminLogin } from "@/components/admin/AdminLogin";
import { AdminTabs } from "@/components/admin/AdminTabs";
import { ModerationQueue, type QueueItem } from "@/components/admin/ModerationQueue";
import { createAdminClient } from "@/lib/supabase/admin";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { createClient, getAdminEmail } from "@/lib/supabase/server";
import type { SongRow } from "@/lib/jukebox/types";

export const metadata: Metadata = { title: "Moderate songs", robots: { index: false } };

async function Admin({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  await connection(); // per-request only: auth cookies, timestamps, live queue
  const { error } = await searchParams;
  if (!isSupabaseConfigured() || !process.env.SUPABASE_SERVICE_ROLE_KEY) {
    return <p className="mono-label max-w-md rounded-2xl bg-blush px-4 py-3">Demo mode: connect Supabase to moderate songs.</p>;
  }
  const email = await getAdminEmail();
  if (!email) {
    const { data } = await (await createClient()).auth.getUser();
    return <AdminLogin error={error} signedInAs={data.user?.email ?? null} next="/admin/jukebox" />;
  }

  const supabase = createAdminClient();
  const [{ data: pendingRows }, { data: approvedRows }, ...countResults] = await Promise.all([
    supabase.from("songs").select("*").eq("status", "pending").order("created_at", { ascending: true }).limit(100),
    supabase.from("songs").select("*").eq("status", "approved").order("number", { ascending: false }).limit(100),
    ...(["pending", "approved", "rejected"] as const).map((s) =>
      supabase.from("songs").select("id", { count: "exact", head: true }).eq("status", s),
    ),
  ]);

  const toItem = (r: SongRow): QueueItem => ({
    id: r.id,
    number: r.number,
    name: r.added_by,
    caption: `${r.title} — ${r.artist}${r.dedication ? ` · “${r.dedication}”` : ""} · ${r.source === "itunes" ? "Apple Music" : "Spotify"} · ${r.votes} votes`,
    eventSlug: null,
    thumb: r.cover_url,
    createdAt: r.created_at,
    link: r.external_url,
  });

  return (
    <ModerationQueue
      email={email}
      endpoint="/api/jukebox/moderate"
      noun="the jukebox"
      pending={((pendingRows ?? []) as SongRow[]).map(toItem)}
      approved={((approvedRows ?? []) as SongRow[]).map(toItem)}
      counts={{
        pending: countResults[0].count ?? 0,
        approved: countResults[1].count ?? 0,
        rejected: countResults[2].count ?? 0,
      }}
    />
  );
}

export default function AdminJukeboxPage({ searchParams }: PageProps<"/admin/jukebox">) {
  return (
    <main className="px-4 pt-20 pb-16 md:px-8 lg:px-12">
      <h1 className="font-display mb-4 text-[length:var(--text-h1)]">Moderate</h1>
      <AdminTabs current="songs" />
      <Suspense fallback={<p className="mono-label text-muted">Loading queue…</p>}>
        <Admin searchParams={searchParams as Promise<{ error?: string }>} />
      </Suspense>
    </main>
  );
}
