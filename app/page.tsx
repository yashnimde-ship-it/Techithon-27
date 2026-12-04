import { Hero } from "@/components/home/Hero";
import { Marquee } from "@/components/home/Marquee";
import { Lineup } from "@/components/home/Lineup";
import { HowItWorks } from "@/components/home/HowItWorks";
import { PlayZone } from "@/components/home/PlayZone";
import { WordList } from "@/components/home/WordList";
import { FallingPills } from "@/components/home/FallingPills";
import { Atharva, Faq, Footer, RegisterCta } from "@/components/home/Closing";

/** Homepage (D-012 "Fest Pop"). Layout/motion patterns inspired by the reference site; all content and art our own. */
export default function Home() {
  return (
    <>
      <main className="flex flex-col gap-2 md:gap-4">
        <div>
          <Hero />
          <Marquee />
        </div>
        <Lineup />
        <HowItWorks />
        <PlayZone />
        <WordList />
        <FallingPills />
        <Atharva />
        <RegisterCta />
        <Faq />
      </main>
      <Footer />
    </>
  );
}
