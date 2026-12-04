import { Blob } from "./Blob";

const TEXT = ["Registration opens soon", "Techithon'27", "Atharva University", "Build · Break · Play"];

function Row({ reverse }: { reverse?: boolean }) {
  const items = (hidden: boolean) => (
    <ul className="flex shrink-0 items-center gap-8 pr-8" aria-hidden={hidden || undefined}>
      {TEXT.map((t) => (
        <li key={t} className="flex items-center gap-8">
          <span className="font-display text-[clamp(2.2rem,5vw,4.5rem)] whitespace-nowrap">{t}</span>
          <span className="text-3xl">✦</span>
        </li>
      ))}
    </ul>
  );
  return (
    <div className={`${reverse ? "marquee__track--reverse" : "marquee__track"} flex`}>
      {items(false)}
      {items(true)}
    </div>
  );
}

/** Two crossing diagonal ribbons running opposite ways (reference: promo badge strips). */
export function Ribbons() {
  return (
    <section aria-label="Announcements" className="relative h-[15rem] overflow-hidden bg-paper md:h-[20rem]">
      <div className="absolute top-[18%] left-[-5%] flex w-[110%] -rotate-2 overflow-hidden bg-pink py-3 text-ink">
        <Blob seed={81} points={6} wobble={0.6} className="absolute top-[-60%] left-[20%] h-[260%] w-[22%] text-blush" />
        <Blob seed={83} points={6} wobble={0.6} className="absolute top-[-80%] left-[65%] h-[260%] w-[18%] text-blush" />
        <div className="relative flex">
          <Row />
        </div>
      </div>
      <div className="absolute top-[46%] left-[-5%] flex w-[110%] rotate-[4deg] overflow-hidden bg-sky py-3 text-ink">
        <Blob seed={91} points={6} wobble={0.6} className="absolute top-[-60%] left-[8%] h-[260%] w-[20%] text-paper/60" />
        <Blob seed={93} points={6} wobble={0.6} className="absolute top-[-70%] left-[52%] h-[260%] w-[24%] text-paper/60" />
        <div className="relative flex">
          <Row reverse />
        </div>
      </div>
    </section>
  );
}
