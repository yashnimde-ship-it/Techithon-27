import { Suspense } from "react";
import { Loader } from "@/components/home/Loader";
import { StickyBadge } from "@/components/home/StickyBadge";
import { Hero } from "@/components/home/Hero";
import { Lineup } from "@/components/home/Lineup";
import { HowItWorks } from "@/components/home/HowItWorks";
import { qrSvg } from "@/lib/pass/qr";
import { FestKit } from "@/components/home/FestKit";
import { WordListFallback, WordListLive } from "@/components/home/WordListLive";
import { FallingPills } from "@/components/home/FallingPills";
import { Arcade } from "@/components/home/Squad";
import { Ribbons } from "@/components/home/Ribbons";
import { CrowdFavourites, CrowdFavouritesFallback } from "@/components/home/CrowdFavourites";
import { ArchiveSpotlight, ArchiveSpotlightFallback } from "@/components/home/ArchiveSpotlight";
import { Atharva, Faq, Footer, RegisterCta } from "@/components/home/Closing";

/**
 * Homepage (D-012 "Fest Pop"). Section order and interaction patterns follow the reference site
 * (loader → hero → monthly row → how it works → box → genres → benefits → FAQ → gift → badge → winners → exclusive → footer);
 * all content, art and code are our own.
 */
/** Step 2's QR opens the sample pass (set NEXT_PUBLIC_SITE_URL on deploy so phones can scan it) */
const SITE = (process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000").replace(/\/$/, "");

export default async function Home() {
  const howQr = await qrSvg(`${SITE}/pass/demo`);
  return (
    <>
      <Loader />
      <main className="flex flex-col">
        <Hero />
        <Lineup />
        <HowItWorks qr={howQr} />
        <div className="h-2 md:h-4" />
        <FestKit />
        <Suspense fallback={<WordListFallback />}>
          <WordListLive />
        </Suspense>
        <FallingPills />
        <Faq />
        <Arcade />
        <Ribbons />
        <Suspense fallback={<CrowdFavouritesFallback />}>
          <CrowdFavourites />
        </Suspense>
        <Suspense fallback={<ArchiveSpotlightFallback />}>
          <ArchiveSpotlight />
        </Suspense>
        <Atharva />
        <div className="h-2 md:h-4" />
        <RegisterCta />
      </main>
      <Footer />
      <StickyBadge />
    </>
  );
}
