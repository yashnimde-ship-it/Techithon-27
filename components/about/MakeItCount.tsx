import { CharReveal } from "./CharReveal";
import { EventDisc } from "./EventDisc";
import { SplitLink } from "@/components/ui/Split";
import { FEST } from "@/lib/home/content";

/** Photo card + dark rounded card whose headline assembles itself (reference: "let's make it stick"). */
export function MakeItCount() {
  return (
    <section className="paper-tex overflow-x-clip bg-sun px-4 pt-10 pb-32 md:px-8">
      <div className="mx-auto grid max-w-7xl items-center gap-6 md:grid-cols-2 md:gap-0">
        <div className="relative z-10 md:-mr-10">
          <div className="overflow-hidden rounded-[3rem] bg-lilac md:rounded-[4.5rem]">
            { }
            <img src="/seed/013.svg" alt="" className="aspect-[5/4] w-full object-cover" />
          </div>
          <div className="absolute bottom-[8%] left-[10%] flex -space-x-8">
            {[
              { name: "Code Sprint", tag: "Coding", ring: "var(--sky)", face: "var(--paper)" },
              { name: "Design Duel", tag: "Design", ring: "var(--grape)", face: "var(--lilac)" },
              { name: "Tech Quiz", tag: "Quiz", ring: "var(--mint)", face: "var(--paper)" },
            ].map((d, i) => (
              <EventDisc key={d.name} id={`mic-${i}`} {...d} className={`w-24 md:w-32 ${i % 2 ? "rotate-12" : "-rotate-12"}`} />
            ))}
          </div>
          <div aria-hidden="true" className="tape absolute top-1/2 right-0 h-28 w-12 md:-right-6 -translate-y-1/2 rotate-3 md:h-44 md:w-16" />
        </div>
        <div className="flex min-h-[26rem] flex-col items-center justify-center gap-6 rounded-[3rem] bg-grape px-6 py-14 text-center md:min-h-[36rem] md:rounded-[4.5rem] md:pl-16">
          <CharReveal text="Let's make it count!" className="font-condensed text-[clamp(4rem,9vw,8.5rem)] text-sun" />
          <p className="max-w-sm text-lg font-bold text-sun">
            For everything you build at {FEST.host}. Registration opens soon.
          </p>
          <SplitLink href="/#register" tone="cta" size="lg">
            Register
          </SplitLink>
        </div>
      </div>
    </section>
  );
}
