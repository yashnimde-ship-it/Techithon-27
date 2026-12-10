import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { StampCollect } from "@/components/stamps/StampCollect";
import { spotBySlug } from "@/lib/stamps/spots";

export const metadata: Metadata = { title: "Stamp collected", robots: { index: false } };

async function Collect({ params, searchParams }: { params: Promise<{ spot: string }>; searchParams: Promise<{ k?: string }> }) {
  const [{ spot }, { k }] = await Promise.all([params, searchParams]);
  if (!spotBySlug(spot)) notFound();
  return <StampCollect spot={spot} code={k ?? ""} />;
}

/** Landing page for a poster's QR: stamps this phone, then shows the passport (D-023). */
export default function StampPage({ params, searchParams }: PageProps<"/stamp/[spot]">) {
  return (
    <Suspense fallback={<main className="min-h-dvh bg-paper" />}>
      <Collect params={params as Promise<{ spot: string }>} searchParams={searchParams as Promise<{ k?: string }>} />
    </Suspense>
  );
}
