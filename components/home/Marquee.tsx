import { LINEUP } from "@/lib/home/content";

/** Ink band of event names scrolling sideways (CSS only; stops for reduced motion). */
export function Marquee() {
  const items = [...LINEUP.map((e) => e.name), "Jukebox", "Archive"];
  const row = (hidden: boolean) => (
    <ul className="flex shrink-0 items-center gap-6 pr-6" aria-hidden={hidden || undefined}>
      {items.map((t) => (
        <li key={t} className="flex items-center gap-6">
          <span className="font-display text-3xl whitespace-nowrap md:text-5xl">{t}</span>
          <span className="text-sun text-3xl md:text-4xl">✦</span>
        </li>
      ))}
    </ul>
  );
  return (
    <div className="marquee mx-2 mt-2 flex overflow-hidden rounded-full bg-ink py-3 text-paper md:mx-4 md:py-4">
      <div className="marquee__track flex">
        {row(false)}
        {row(true)}
      </div>
    </div>
  );
}
