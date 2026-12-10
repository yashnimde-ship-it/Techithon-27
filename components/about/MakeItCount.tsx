import { CharReveal } from "./CharReveal";
import { Peel } from "./Peel";
import { t, v } from "./u";
import { unsplashUrl } from "@/lib/home/wordPics";

/** Square photo + deep rounded card whose headline assembles; tape across the join (reference: "let's make it stick"). */
export function MakeItCount() {
  return (
    <section className="paper-tex relative z-10 bg-sun" style={{ height: v(974), borderBottomLeftRadius: "50% 12%", borderBottomRightRadius: "50% 12%" }}>
      <div className="absolute flex" style={{ left: v(122), top: v(128), width: v(1110), height: v(577) }}>
        <div className="relative shrink-0" style={{ width: v(576), height: v(576), marginLeft: v(-14) }}>
          <img
            src={unsplashUrl("1578269174936-2709b6aeb913", 720, 780)}
            alt="Gold trophy"
            loading="lazy"
            className="absolute left-0 object-cover"
            style={{ top: v(-55), width: v(579), height: v(631), borderRadius: v(166) }}
          />
        </div>
        <div
          className="flex flex-col items-center justify-center bg-grape text-center text-sun"
          style={{ width: v(546), height: v(577), marginLeft: v(2), borderRadius: v(166) }}
        >
          <CharReveal
            text="Let's make it count!"
            className="font-condensed"
            style={{ fontSize: v(137.5), lineHeight: 0.83, width: v(414) }}
          />
          <p className="font-bold" style={{ fontSize: t(16, 11), marginTop: v(100) }}>
            For everything you build.
          </p>
        </div>
      </div>
      <Peel style={{ left: v(519), top: v(380), width: v(304), height: v(96), rotate: "-12deg" }} />
    </section>
  );
}
