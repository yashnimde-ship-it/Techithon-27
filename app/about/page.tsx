import type { Metadata } from "next";
import { existsSync } from "node:fs";
import path from "node:path";
import { Loader } from "@/components/home/Loader";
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
// Approved photo supplied by the organisers (never taken from the web); monogram until it exists.
const CHANCELLOR_PHOTO = existsSync(path.join(process.cwd(), "public/atharva/sunil-rane.jpg")) ? "/atharva/sunil-rane.jpg" : null;

export default function AboutPage() {
  return (
    <>
      <style>{`#site-nav{display:none}`}</style>
      <Loader />
      <main className="overflow-x-clip">
        <AboutHero chancellorPhoto={CHANCELLOR_PHOTO} />
        <WaveBand />
        <Arenas />
        <Giant />
        <MakeItCount />
      </main>
      <AboutFooter />
    </>
  );
}
