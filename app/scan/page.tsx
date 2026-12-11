import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import { AdminLogin } from "@/components/admin/AdminLogin";
import { Scanner } from "@/components/scan/Scanner";
import { EVENTS } from "@/lib/events/catalog";
import { getScanner, signedInEmail } from "@/lib/scan/auth";
import { isSupabaseConfigured } from "@/lib/supabase/env";

export const metadata: Metadata = { title: "Pass scanner", robots: { index: false } };

async function Gate({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  await connection();
  const { error } = await searchParams;
  if (!isSupabaseConfigured() || !process.env.SUPABASE_SERVICE_ROLE_KEY) {
    return <p className="mono-label rounded-2xl bg-blush px-4 py-3">The scanner works once the site is live.</p>;
  }
  const scanner = await getScanner();
  if (scanner) return <Scanner email={scanner.email} role={scanner.role} events={EVENTS.map((e) => ({ slug: e.slug, name: e.name }))} />;

  const email = await signedInEmail();
  return (
    <div className="flex flex-col gap-6">
      <p className="leading-relaxed">Sign in with the Gmail an organiser approved. We&apos;ll email you a sign-in link.</p>
      <AdminLogin
        error={error}
        signedInAs={email}
        next="/scan"
        label="Volunteer email"
        notAllowed="isn't an approved volunteer yet. Ask an organiser, or sign out and use the right email."
      />
      <p className="text-sm text-muted">
        Not a volunteer yet?{" "}
        <Link href="/volunteer" className="underline underline-offset-4 hover:text-signal">
          Ask to volunteer
        </Link>
      </p>
    </div>
  );
}

export default function ScanPage({ searchParams }: PageProps<"/scan">) {
  return (
    <main className="mx-auto w-full max-w-md px-4 pt-20 pb-16">
      <h1 className="font-display mb-6 text-[length:var(--text-h2,2.5rem)]">Pass scanner</h1>
      <Suspense fallback={<p className="mono-label text-muted">Loading…</p>}>
        <Gate searchParams={searchParams as Promise<{ error?: string }>} />
      </Suspense>
    </main>
  );
}
