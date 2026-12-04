import type { Metadata } from "next";
import { Loader } from "@/components/home/Loader";
import { PullTab } from "@/components/about/PullTab";
import { AboutHero } from "@/components/about/AboutHero";
import { WaveBand } from "@/components/about/WaveBand";
import { Arenas } from "@/components/about/Arenas";
import { Giant } from "@/components/about/Giant";
import { MakeItCount } from "@/components/about/MakeItCount";
import { AboutFooter } from "@/components/about/AboutFooter";

export const metadata: Metadata = {
  title: "About",
  description: "What TECHITHON'27 is, the arenas, and why Atharva University students built it.",
};

/**
 * About (D-014). Layout, positions and motion follow the second reference page measured on its 1354 px
 * grid (see components/about/u.ts); our own copy, colours and drawn art. Like the reference, the only
 * navigation here is the PULL ME tag, so the site nav is hidden on this page.
 */
export default function AboutPage() {
  return (
    <>
      <style>{`#site-nav{display:none}`}</style>
      <Loader />
      <PullTab />
      <main className="overflow-x-clip">
        <AboutHero />
        <WaveBand />
        <Arenas />
        <Giant />
        <MakeItCount />
      </main>
      <AboutFooter />
    </>
  );
}
