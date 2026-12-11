import type { Metadata } from "next";
import { connection } from "next/server";
import { Suspense } from "react";
import { AdminLogin } from "@/components/admin/AdminLogin";
import { AdminTabs } from "@/components/admin/AdminTabs";
import { VolunteerQueue, type VolunteerRow } from "@/components/admin/VolunteerQueue";
import { createAdminClient } from "@/lib/supabase/admin";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { createClient, getAdminEmail } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Volunteers", robots: { index: false } };

async function Admin({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  await connection();
  const { error } = await searchParams;
  if (!isSupabaseConfigured() || !process.env.SUPABASE_SERVICE_ROLE_KEY) {
    return <p className="mono-label max-w-md rounded-2xl bg-blush px-4 py-3">Demo mode: connect Supabase to manage volunteers.</p>;
  }
  const email = await getAdminEmail();
  if (!email) {
    const { data } = await (await createClient()).auth.getUser();
    return <AdminLogin error={error} signedInAs={data.user?.email ?? null} next="/admin/volunteers" />;
  }

  const supabase = createAdminClient();
  const [{ data: rows }, { count: gate }, { count: total }] = await Promise.all([
    supabase.from("volunteers").select("id,name,email,phone,status,decided_by,created_at").order("created_at", { ascending: false }).limit(300),
    supabase.from("check_ins").select("id", { count: "exact", head: true }).eq("event_slug", "gate"),
    supabase.from("check_ins").select("id", { count: "exact", head: true }),
  ]);

  return <VolunteerQueue rows={(rows ?? []) as VolunteerRow[]} stats={{ gate: gate ?? 0, total: total ?? 0 }} />;
}

export default function AdminVolunteersPage({ searchParams }: PageProps<"/admin/volunteers">) {
  return (
    <main className="px-4 pt-20 pb-16 md:px-8 lg:px-12">
      <h1 className="font-display mb-4 text-[length:var(--text-h1)]">Moderate</h1>
      <AdminTabs current="volunteers" />
      <Suspense fallback={<p className="mono-label text-muted">Loading volunteers…</p>}>
        <Admin searchParams={searchParams as Promise<{ error?: string }>} />
      </Suspense>
    </main>
  );
}
