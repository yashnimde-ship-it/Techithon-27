import type { Metadata } from "next";
import { Suspense } from "react";
import { WrappedApp } from "@/components/wrapped/WrappedApp";
import { readDeviceHash } from "@/lib/device";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { demoVisitor, demoWrapped } from "@/lib/wrapped/demo";
import { deviceWrapped } from "@/lib/wrapped/device";
import { festTotals } from "@/lib/wrapped/fest";

export const metadata: Metadata = {
  title: "Wrapped",
  description: "Your TECHITHON'27 as a story: your stamps, events, photos and your Jukebox disc. No sign-up needed.",
};

/**
 * /wrapped (D-023)
 * - ?demo=1        sample competitor story (autoplays, for judges)
 * - ?demo=visitor  sample walk-in story (stamps + Jukebox + Archive, no pass)
 * - otherwise      "Wrapped on this phone": built from this browser's own stamps, approved
 *                  photos, songs and votes, found by its secret device cookie. No login.
 */
async function Wrapped({ searchParams }: { searchParams: Promise<{ demo?: string }> }) {
  const [{ demo }, fest] = await Promise.all([searchParams, festTotals()]);
  if (demo === "1") return <WrappedApp data={demoWrapped(fest)} autoplay mode="sample" />;
  if (demo === "visitor") return <WrappedApp data={demoVisitor(fest)} autoplay mode="sample" />;

  const hash = isSupabaseConfigured() && process.env.SUPABASE_SERVICE_ROLE_KEY ? await readDeviceHash() : null;
  const mine = hash ? await deviceWrapped(hash, fest).catch(() => null) : null;
  return mine ? <WrappedApp data={mine} autoplay={false} mode="mine" /> : <WrappedApp data={demoVisitor(fest)} autoplay={false} mode="empty" />;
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
