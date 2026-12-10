import { Suspense } from "react";
import { Loader } from "@/components/home/Loader";
import { StickyBadge } from "@/components/home/StickyBadge";
import { Hero } from "@/components/home/Hero";
import { Lineup } from "@/components/home/Lineup";
import { HowItWorks } from "@/components/home/HowItWorks";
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
export default function Home() {
  return (
    <>
      <Loader />
      <main className="flex flex-col">
        <Hero />
        <Lineup />
        <HowItWorks />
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
