import type { Metadata } from "next";
import { connection } from "next/server";
import { Suspense } from "react";
import { PassCard } from "@/components/pass/PassCard";
import { TestEmail } from "@/components/pass/TestEmail";
import { Welcome } from "@/components/pass/Welcome";
import { loadPass, siteOrigin } from "@/lib/pass/load";
import { passUrl, qrSvg } from "@/lib/pass/qr";

export const metadata: Metadata = { title: "Your pass", robots: { index: false, follow: false } };

async function Pass({ params }: { params: Promise<{ token: string }> }) {
  await connection();
  const { token } = await params;
  const pass = await loadPass(token);
  if (!pass) {
    return (
      <div className="rounded-[2rem] border-2 border-dashed border-ink/30 p-10 text-center">
        <p className="font-display text-4xl">Pass not found</p>
        <p className="mx-auto mt-2 max-w-sm text-muted">Check the link in your email, or ask at the registration desk.</p>
      </div>
    );
  }
  const svg = await qrSvg(passUrl(await siteOrigin(), pass.token));
  return (
    <>
      {!pass.demo && <Welcome email={pass.email} />}
      <PassCard pass={pass} qr={svg} />
      {pass.demo && <TestEmail />}
    </>
  );
}

export default function PassPage({ params }: { params: Promise<{ token: string }> }) {
  return (
    <main className="mx-auto max-w-xl px-4 pb-24 pt-24 sm:pt-28">
      <Suspense fallback={<p className="mono-label text-muted">Loading your pass…</p>}>
        <Pass params={params} />
      </Suspense>
    </main>
  );
}
