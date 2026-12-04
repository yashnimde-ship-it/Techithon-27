import type { Metadata } from "next";
import { connection } from "next/server";
import { Suspense } from "react";
import { AdminLogin } from "@/components/admin/AdminLogin";
import { AdminTabs } from "@/components/admin/AdminTabs";
import { ModerationQueue, type QueueItem } from "@/components/admin/ModerationQueue";
import { createAdminClient } from "@/lib/supabase/admin";
import { BUCKET_PENDING, isSupabaseConfigured, publicUrl } from "@/lib/supabase/env";
import { createClient, getAdminEmail } from "@/lib/supabase/server";
import type { PhotoRow } from "@/lib/archive/types";

export const metadata: Metadata = { title: "Moderate the Archive", robots: { index: false } };

async function Admin({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  await connection(); // per-request only: auth cookies, timestamps, live queue
  const { error } = await searchParams;

  if (!isSupabaseConfigured() || !process.env.SUPABASE_SERVICE_ROLE_KEY) {
    return (
      <p className="mono-label max-w-md rounded-2xl bg-blush px-4 py-3">
        Demo mode: connect Supabase (see .env.example and docs/01-ARCHITECTURE.md) to moderate uploads.
      </p>
    );
  }

  const email = await getAdminEmail();
  if (!email) {
    const { data } = await (await createClient()).auth.getUser();
    return <AdminLogin error={error} signedInAs={data.user?.email ?? null} />;
  }

  const supabase = createAdminClient();
  const [{ data: pendingRows }, { data: approvedRows }, ...countResults] = await Promise.all([
    supabase.from("photos").select("*").eq("status", "pending").order("created_at", { ascending: true }).limit(100),
    supabase.from("photos").select("*").eq("status", "approved").order("number", { ascending: false }).limit(100),
    ...(["pending", "approved", "rejected"] as const).map((s) =>
      supabase.from("photos").select("id", { count: "exact", head: true }).eq("status", s),
    ),
  ]);

  const pending = (pendingRows ?? []) as PhotoRow[];
  const signed = pending.length
    ? (await supabase.storage.from(BUCKET_PENDING).createSignedUrls(pending.map((r) => r.path_thumb), 60 * 30)).data ?? []
    : [];

  const toItem = (r: PhotoRow, thumb: string): QueueItem => ({
    id: r.id,
    number: r.number,
    name: r.uploader_name,
    caption: r.caption,
    eventSlug: r.event_slug,
    thumb,
    createdAt: r.created_at,
  });

  return (
    <ModerationQueue
      email={email}
      pending={pending.map((r, i) => toItem(r, signed[i]?.signedUrl ?? ""))}
      approved={((approvedRows ?? []) as PhotoRow[]).map((r) => toItem(r, publicUrl(r.path_thumb)))}
      counts={{
        pending: countResults[0].count ?? 0,
        approved: countResults[1].count ?? 0,
        rejected: countResults[2].count ?? 0,
      }}
    />
  );
}

export default function AdminArchivePage({ searchParams }: PageProps<"/admin/archive">) {
  return (
    <main className="px-4 pt-20 pb-16 md:px-8 lg:px-12">
      <h1 className="font-display mb-4 text-[length:var(--text-h1)]">Moderate</h1>
      <AdminTabs current="photos" />
      <Suspense fallback={<p className="mono-label text-muted">Loading queue…</p>}>
        <Admin searchParams={searchParams as Promise<{ error?: string }>} />
      </Suspense>
    </main>
  );
}
