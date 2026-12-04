import { getJukebox } from "@/lib/jukebox/data";
import { Badge } from "./Badge";
import { Slider } from "./Slider";
import { Starburst } from "./Starburst";
import { HeartEyes, Popper, Sparkle, StickerLayer, Trophy } from "./Stickers";
import { SplitLink } from "@/components/ui/Split";

/** Live: the most-voted Jukebox discs right now (reference: members' choice winners). */
export async function CrowdFavourites() {
  const { songs, demo } = await getJukebox();
  const top = [...songs].sort((a, b) => b.votes - a.votes || a.number - b.number).slice(0, 6);
  return (
    <section className="relative z-10 overflow-hidden rounded-[2.5rem] bg-sun pt-20 pb-16 md:rounded-[5rem] md:pt-28">
      <StickerLayer>
        <HeartEyes className="absolute top-[7%] left-[6%] w-20 -rotate-12 md:w-32" />
        <Trophy className="absolute top-[3%] left-[18%] hidden w-24 rotate-12 md:block" />
        <Popper className="absolute top-[4%] right-[6%] w-20 md:w-32" />
        <Sparkle className="absolute top-[28%] right-[20%] hidden w-12 md:block" />
      </StickerLayer>

      <div className="relative z-20 mx-auto flex max-w-2xl flex-col items-center gap-4 px-4 text-center">
        <Badge className="size-14" />
        <h2 className="font-display text-[length:var(--text-h1)]">Crowd favourites</h2>
        <p className="text-lg leading-snug font-medium">
          The most-voted discs on the Fest Jukebox right now. The top of this list plays at DJ night, so vote for yours.
        </p>
        <SplitLink href="/jukebox" tone="ink">
          Open the Jukebox
        </SplitLink>
      </div>

      <Slider label="Most-voted songs" controls="bottom" className="relative z-20 mt-4">
        {top.map((s, i) => (
          <article key={s.id} className={`relative w-[70vw] max-w-[17rem] shrink-0 snap-center pt-10 ${i % 2 ? "rotate-2" : "-rotate-2"}`}>
            <Starburst label={`#${i + 1}`} className="absolute top-0 right-[-6%] z-10 w-24 rotate-12" />
            <div className="rounded-[1.75rem] bg-butter p-3">
              { }
              <img src={s.cover} alt="" draggable={false} className="aspect-square w-full rounded-[1.25rem] object-cover" loading="lazy" />
              <div className="mt-3 flex items-center justify-between gap-2 px-1">
                <span className="rounded-full bg-pink px-3 py-1 text-sm font-bold text-paper">♥ {s.votes}</span>
                <span className="mono-sm">#{String(s.number).padStart(3, "0")}</span>
              </div>
              <h3 className="font-display mt-2 truncate px-1 text-2xl">{s.title}</h3>
              <p className="truncate px-1 pb-1 text-sm font-medium">{s.artist}</p>
            </div>
          </article>
        ))}
      </Slider>
      {demo && <p className="mono-sm relative z-20 mt-4 text-center uppercase">Demo discs · add the first real song</p>}
    </section>
  );
}

export function CrowdFavouritesFallback() {
  return <section className="h-[40rem] rounded-[2.5rem] bg-sun md:rounded-[5rem]" aria-busy="true" />;
}
