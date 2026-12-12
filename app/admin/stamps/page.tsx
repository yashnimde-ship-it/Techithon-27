import type { Metadata } from "next";
import { connection } from "next/server";
import { Suspense } from "react";
import { AdminLogin } from "@/components/admin/AdminLogin";
import { AdminTabs } from "@/components/admin/AdminTabs";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { createClient, getAdminEmail } from "@/lib/supabase/server";
import { siteOrigin } from "@/lib/pass/load";
import { qrSvg } from "@/lib/pass/qr";
import { stampCode } from "@/lib/stamps/code";
import { SPOTS, SPOTS_ARE_SAMPLE } from "@/lib/stamps/spots";

export const metadata: Metadata = { title: "Stamp posters", robots: { index: false } };

/** Printable A4 posters, one per spot, each with its signed QR (organisers only). */
async function Posters({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  await connection();
  const { error } = await searchParams;
  if (!isSupabaseConfigured()) return <p className="mono-label max-w-md rounded-2xl bg-blush px-4 py-3">Demo mode: connect Supabase to sign in as an organiser.</p>;
  const email = await getAdminEmail();
  if (!email) {
    const { data } = await (await createClient()).auth.getUser();
    return <AdminLogin error={error} signedInAs={data.user?.email ?? null} next="/admin/stamps" />;
  }
  const origin = await siteOrigin();
  const local = /localhost|127\.0\.0\.1/.test(origin);
  const posters = await Promise.all(
    SPOTS.map(async (s) => ({ ...s, url: `${origin}/stamp/${s.slug}?k=${stampCode(s.slug)}`, svg: await qrSvg(`${origin}/stamp/${s.slug}?k=${stampCode(s.slug)}`, { crest: false }) })),
  );
  return (
    <>
      <div className="no-print mb-6 flex flex-col gap-2">
        {local && (
          <p role="alert" className="max-w-xl rounded-2xl bg-blush px-4 py-3 text-sm">
            These QR codes point to <b>{origin}</b>, which phones can&apos;t open. Set <code>NEXT_PUBLIC_SITE_URL</code> to the live site before printing.
          </p>
        )}
        {SPOTS_ARE_SAMPLE && <p className="text-sm">Spot names are samples: rename them in <code>lib/stamps/spots.ts</code> first.</p>}
        <p className="text-sm">Print with your browser (Ctrl + P). One poster per page.</p>
      </div>
      <div className="grid gap-6 md:grid-cols-2">
        {posters.map((p) => (
          <section key={p.slug} className="stamp-poster flex flex-col items-center rounded-[2rem] border-4 border-ink p-8 text-center" style={{ background: p.ring }}>
            <p className="mono-label uppercase">TECHITHON&apos;27 · Stamp spot</p>
            <h2 className="font-display mt-2 text-5xl leading-none">{p.name}</h2>
            <p className="mt-2 text-lg">{p.hint}</p>
            <div className="mt-6 w-64 rounded-2xl bg-white p-3" dangerouslySetInnerHTML={{ __html: p.svg }} />
            <p className="mt-6 text-xl font-bold">Scan with your camera to collect this stamp</p>
            <p className="mt-1">Collect all {SPOTS.length}. Your stamps build your fest Wrapped.</p>
            <p className="mono-sm mt-4 break-all opacity-70">{p.url.replace(/\?k=.*/, "")}</p>
          </section>
        ))}
      </div>
    </>
  );
}

export default function AdminStampsPage({ searchParams }: PageProps<"/admin/stamps">) {
  return (
    <main className="px-4 pt-20 pb-16 md:px-8 lg:px-12">
      <h1 className="no-print font-display mb-4 text-[length:var(--text-h1)]">Stamp posters</h1>
      <div className="no-print">
        <AdminTabs current="stamps" />
      </div>
      <Suspense fallback={<p className="mono-label text-muted">Loading posters…</p>}>
        <Posters searchParams={searchParams as Promise<{ error?: string }>} />
      </Suspense>
    </main>
  );
}
