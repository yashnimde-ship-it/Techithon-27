import type { Metadata } from "next";
import { Suspense } from "react";
import { WrappedApp } from "@/components/wrapped/WrappedApp";
import { demoWrapped } from "@/lib/wrapped/demo";
import { festTotals } from "@/lib/wrapped/fest";

export const metadata: Metadata = {
  title: "Wrapped",
  description: "Your TECHITHON'27 as a story: events, time, photos, your Jukebox disc and your fest twin.",
};

/**
 * /wrapped — sample story now (?demo=1 autoplays it for judges). Personal stories need check-ins
 * (docs/07-WRAPPED-SPEC.md); the "whole fest" slide already uses live numbers.
 */
async function Wrapped({ searchParams }: { searchParams: Promise<{ demo?: string }> }) {
  const [{ demo }, fest] = await Promise.all([searchParams, festTotals()]);
  return <WrappedApp data={demoWrapped(fest)} autoplay={demo === "1"} />;
}

export default function WrappedPage({ searchParams }: { searchParams: Promise<{ demo?: string }> }) {
  return (
    <>
      <style>{`#site-nav{display:none} body:has(.wrapped-story) [data-pulltab]{display:none}`}</style>
      <Suspense fallback={<main className="min-h-dvh bg-grape" />}>
        <Wrapped searchParams={searchParams} />
      </Suspense>
    </>
  );
}
