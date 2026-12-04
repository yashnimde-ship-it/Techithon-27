import type { Metadata } from "next";
import { Loader } from "@/components/home/Loader";
import { PullTab } from "@/components/about/PullTab";
import { AboutHero } from "@/components/about/Hero";
import { Collage } from "@/components/about/Collage";
import { WaveBand } from "@/components/about/WaveBand";
import { Arenas } from "@/components/about/Arenas";
import { WhyWeExist } from "@/components/about/WhyWeExist";
import { MakeItCount } from "@/components/about/MakeItCount";
import { AboutFooter } from "@/components/about/AboutFooter";

export const metadata: Metadata = {
  title: "About — TECHITHON'27",
  description: "What TECHITHON'27 is, the arenas, and why Atharva University students built it.",
};

/**
 * About (D-014). Interaction patterns follow the second reference site
 * (pull tab, paper texture, travelling 3D object, collage, wave ribbon, product switcher,
 * pinned sideways sentence, assembling letters, falling pile); all art and copy are our own.
 */
export default function AboutPage() {
  return (
    <>
      <Loader />
      <PullTab />
      <main>
        <AboutHero />
        <Collage />
        <WaveBand />
        <Arenas />
        <WhyWeExist />
        <MakeItCount />
      </main>
      <AboutFooter />
    </>
  );
}
