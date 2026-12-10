"use client";

import { useEffect, useRef, type CSSProperties } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Badge } from "@/components/home/Badge";
import { CharReveal } from "./CharReveal";
import { EventDisc } from "./EventDisc";
import { HandNote } from "@/components/home/HandNote";
import { Peel } from "./Peel";
import { t, v } from "./u";

/** Big headline whose letters bend toward the pointer (reference: warped hero title). */
function WarpLine({ text }: { text: string }) {
  return (
    <span className="block" style={{ height: v(203) }}>
      {[...text].map((c, i) => (
        <span
          key={i}
          data-warp
          className="ch origin-bottom will-change-transform"
        >
          {c === " " ? " " : c}
        </span>
      ))}
    </span>
  );
}

/** A disc with thickness (stacked rims) so it reads as a 3D roll. */
function Roll() {
  return (
    <div className="scene" style={{ width: v(305), height: v(305) }}>
      <div
        data-roll-tilt
        className="p3d relative size-full"
        style={{ transform: "rotateY(-38deg) rotateX(8deg)" }}
      >
        {Array.from({ length: 14 }, (_, i) => (
          <div
            key={i}
            className="absolute inset-0 rounded-full"
            style={{
              transform: `translateZ(${-i * 4}px)`,
              background: i === 13 ? "var(--paper-dark)" : "var(--tangerine)",
            }}
          />
        ))}
        <div
          className="absolute inset-0"
          style={{ transform: "translateZ(2px)" }}
        >
          <div data-roll-spin className="size-full">
            <EventDisc
              id="hero-roll"
              name="Hack 24"
              tag="Hackathon"
              ring="var(--sun)"
              face="var(--butter)"
              className="size-full"
            />
          </div>
        </div>
      </div>
    </div>
  );
}

function Clip({ style }: { style: CSSProperties }) {
  return (
    <svg
      viewBox="0 0 112 124"
      className="absolute z-20"
      style={style}
      aria-hidden="true"
    >
      <path
        d="M26 10 C26 -2 46 -2 46 10 L46 52"
        stroke="var(--paper-dark)"
        strokeWidth="6"
        fill="none"
      />
      <path
        d="M66 10 C66 -2 86 -2 86 10 L86 52"
        stroke="var(--paper-dark)"
        strokeWidth="6"
        fill="none"
      />
      <path
        d="M8 48 H104 L94 118 H18Z"
        fill="var(--ink)"
        transform="rotate(-14 56 80)"
      />
    </svg>
  );
}

/**
 * Hero + scrapbook, one section, laid out on the reference's 1354 px grid (all sizes in vw).
 * Sun top with a curved foot, purple below; a roll travels down a tall column, its tape strip growing behind it.
 */
/*
 * Copy approved by Yash (10 Dec 2026): T'27 only, no past-edition numbers. Format (3 days, hackathon,
 * project expo, talks) and the "from thought to innovation" idea follow the fest's usual shape; no
 * dates, counts or prizes until they are announced.
 */
/**
 * Polaroid of the Founder & Chancellor. We never pull his picture from the web: the photo appears only
 * once the organisers drop an approved file at public/atharva/sunil-rane.jpg (the page checks for it).
 * Until then the frame shows a monogram.
 */
function ChancellorPolaroid({ photo }: { photo: string | null }) {
  return (
    <figure
      className="absolute z-30 -rotate-[5deg] bg-paper"
      style={{ left: v(60), top: v(1300), width: v(440), padding: `${v(22)} ${v(22)} ${v(18)}`, border: `${v(3)} solid var(--ink)` }}
    >
      <div className="relative aspect-[3/4] w-full overflow-hidden bg-grape">
        {photo ? (
          <img src={photo} alt="Shri Sunil Rane, Founder & Chancellor, Atharva University, Mumbai" className="size-full object-cover object-top" />
        ) : (
          <span aria-hidden="true" className="font-condensed absolute inset-0 grid place-items-center text-sun" style={{ fontSize: v(150) }}>
            SR
          </span>
        )}
      </div>
      <figcaption className="text-center text-ink" style={{ paddingTop: v(16) }}>
        <span className="hand block leading-none" style={{ fontSize: t(40, 18) }}>
          Shri Sunil Rane Sir
        </span>
        <span className="block font-mono font-bold uppercase" style={{ fontSize: t(13, 8), marginTop: v(8), lineHeight: 1.3 }}>
          (Founder &amp; Chancellor, Atharva University, Mumbai)
        </span>
      </figcaption>
      <Peel style={{ left: "32%", top: v(-26), width: v(140), height: v(48), rotate: "4deg" }} />
    </figure>
  );
}

export function AboutHero({ chancellorPhoto = null }: { chancellorPhoto?: string | null }) {
  const root = useRef<HTMLElement>(null);
  const col = useRef<HTMLDivElement>(null);
  const roll = useRef<HTMLDivElement>(null);
  const strip = useRef<HTMLDivElement>(null);

  // Roll is sticky inside its column; the strip follows it and the label spins with distance travelled.
  useEffect(() => {
    const c = col.current;
    const r = roll.current;
    const s = strip.current;
    if (!c || !r || !s) return;
    const reduce = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    let raf = 0;
    const tick = () => {
      const top = r.offsetTop;
      s.style.height = `${top + r.offsetHeight / 2}px`;
      if (!reduce) {
        const spin = r.querySelector<HTMLElement>("[data-roll-spin]");
        if (spin)
          spin.style.transform = `rotate(${(top / (r.offsetWidth * Math.PI)) * 360}deg)`;
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  // Pointer warp + intro + gift parallax
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    gsap.registerPlugin(ScrollTrigger);
    const mm = gsap.matchMedia(el);
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const letters = gsap.utils.toArray<HTMLElement>("[data-warp]", el);
      gsap.from(letters, {
        yPercent: 110,
        duration: 0.9,
        ease: "power4.out",
        stagger: { each: 0.03, from: "random" },
        delay: 1,
      });
      // Roll rolls off once it reaches the end of its column (the torn strip stays)
      gsap.to("[data-roll-wrap]", {
        opacity: 0,
        scale: 0.6,
        ease: "none",
        scrollTrigger: {
          trigger: "[data-roll-col]",
          start: "bottom 75%",
          end: "bottom 45%",
          scrub: true,
        },
      });
      gsap.from("[data-gift]", {
        y: () => (window.innerWidth / 1354) * 215,
        ease: "none",
        scrollTrigger: {
          trigger: "[data-gift]",
          start: "top bottom",
          end: "bottom bottom",
          scrub: true,
        },
      });

      const onMove = (e: PointerEvent) => {
        letters.forEach((l) => {
          const b = l.getBoundingClientRect();
          const dx = e.clientX - (b.left + b.width / 2);
          const dy = e.clientY - (b.top + b.height / 2);
          const d = Math.hypot(dx, dy);
          const pull = Math.max(0, 1 - d / 420);
          gsap.to(l, {
            rotate: (dx / 420) * 14 * pull,
            scaleY: 1 + pull * 0.12,
            duration: 0.5,
            ease: "power3.out",
            overwrite: "auto",
          });
        });
      };
      const hero = el.querySelector<HTMLElement>("[data-top]");
      hero?.addEventListener("pointermove", onMove);
      const onLeave = () =>
        gsap.to(letters, {
          rotate: 0,
          scaleY: 1,
          duration: 0.7,
          ease: "elastic.out(1,0.5)",
        });
      hero?.addEventListener("pointerleave", onLeave);
      return () => {
        hero?.removeEventListener("pointermove", onMove);
        hero?.removeEventListener("pointerleave", onLeave);
      };
    });
    return () => mm.revert();
  }, []);

  return (
    <section
      ref={root}
      className="paper-tex relative overflow-x-clip bg-grape"
      style={{ height: v(2433) }}
    >
      {/* Top: sun field with a curved foot */}
      <div data-top className="relative" style={{ height: v(711) }}>
        <div
          aria-hidden="true"
          className="absolute inset-x-0 top-0 bg-sun"
          style={{
            height: v(711),
            borderBottomLeftRadius: "50% 30%",
            borderBottomRightRadius: "50% 30%",
          }}
        />
        {/* Host logo (same official file as the homepage), straight on the yellow: transparent PNG, no card */}
        <div className="absolute z-10" style={{ left: v(9), top: v(12), width: `max(78px, ${v(230)})` }}>
          { }
          <img
            src="/atharva/atharva-university-logo.png"
            alt="Atharva University, Mumbai, Sunil Rane, Founder & Chancellor"
            width={1024}
            height={369}
            className="block w-full"
          />
        </div>
        <div className="relative flex flex-col items-center text-grape">
          <p
            className="font-condensed flex items-center justify-between"
            style={{
              marginTop: v(69),
              width: v(720),
              fontSize: v(32),
              height: v(23),
            }}
          >
            <span>Atharva University&apos;s</span>
            <Badge className="size-[5.4vw] -translate-y-[0.4vw] -rotate-6 self-end" />
            <span>National tech fest</span>
          </p>
          <h1
            aria-label="Techithon '27"
            className="font-condensed text-center"
            style={{ fontSize: v(278), lineHeight: 0.73, marginTop: v(5) }}
          >
            <WarpLine text="Techithon" />
            <WarpLine text="'27" />
          </h1>
        </div>
      </div>

      {/* Roll column: roll is sticky, tape strip grows behind it */}
      <div
        ref={col}
        data-roll-col
        aria-hidden="true"
        className="absolute z-10"
        style={{ left: v(525), top: v(560), width: v(305), height: v(1500) }}
      >
        <div
          ref={strip}
          className="absolute top-0 left-1/2 -translate-x-1/2 bg-paper/35"
          style={{
            width: v(150),
            clipPath:
              "polygon(0 0,100% 0,100% 100%,88% 99%,74% 100%,60% 98.8%,46% 100%,30% 99%,14% 100%,0 99%)",
          }}
        />
        <div ref={roll} className="sticky" style={{ top: "28vh" }}>
          <div data-roll-wrap>
            <Roll />
          </div>
        </div>
      </div>

      {/* Scrapbook (positions from the reference grid) */}
      <div
        className="absolute"
        style={{ left: v(52), top: v(864), width: v(429), height: v(406) }}
      >
        <div
          className="size-full -rotate-2 bg-sun text-ink"
          style={{ padding: `${v(56)} ${v(40)}` }}
        >
          <p className="font-condensed" style={{ fontSize: v(54) }}>
            What&apos;s inside
          </p>
          <ul
            className="hand !text-ink"
            style={{ fontSize: t(24, 12), marginTop: v(10) }}
          >
            {[
              "3 days, one campus",
              "a national hackathon",
              "project expo + tech talks",
              "robots, games, quizzes",
            ].map((x) => (
              <li
                key={x}
                className="flex items-center border-b border-dashed border-ink/30"
                style={{ gap: v(10), paddingBlock: v(3) }}
              >
                <span
                  className="rounded-full border-2 border-ink"
                  style={{ width: v(13), height: v(13) }}
                />
                {x}
              </li>
            ))}
          </ul>
        </div>
      </div>
      <Peel
        style={{
          left: v(195),
          top: v(850),
          width: v(150),
          height: v(44),
          rotate: "-3deg",
        }}
      />
      <Clip
        style={{ left: v(68), top: v(1120), width: v(112), height: v(124) }}
      />
      <ChancellorPolaroid photo={chancellorPhoto} />

      <div
        className="absolute z-[5]"
        style={{ left: v(652), top: v(1018), width: v(702), height: v(894) }}
      >
        <div className="size-full bg-butter" />
        <CharReveal
          text="An initiative of Shri Sunil Rane Sir, Founder & Chancellor of Atharva University: three days of building, breaking and showing off what students can make."
          mark="Shri Sunil Rane Sir"
          className="font-condensed absolute -rotate-1 text-grape"
          start="top 85%"
          end="top 35%"
          style={{
            left: v(200),
            top: v(110),
            width: v(460),
            fontSize: v(62),
            lineHeight: 0.84,
          }}
        />
      </div>
      <Peel
        style={{
          left: v(847),
          top: v(929),
          width: v(575),
          height: v(119),
          rotate: "-2deg",
        }}
      />

      <div
        className="absolute"
        style={{ left: v(0), top: v(1449), width: v(621), height: v(657) }}
      >
        <div
          className="grid size-full origin-top-left rotate-[-14deg] grid-cols-4 place-items-center bg-paper"
          style={{ padding: v(40) }}
        >
          {Array.from({ length: 16 }, (_, i) => (
            <span
              key={i}
              className={`block rounded-full ${["bg-pink", "bg-sky", "bg-sun", "bg-mint"][i % 4]}`}
              style={{
                width: v(78),
                height: v(78),
                border: `${v(10)} solid var(--grape)`,
              }}
            />
          ))}
        </div>
      </div>
      <Peel
        style={{
          left: v(334),
          top: v(1381),
          width: v(193),
          height: v(64),
          rotate: "-24deg",
        }}
      />

      <div
        data-gift
        className="absolute"
        style={{ left: v(606), top: v(1662), width: v(762), height: v(936) }}
      >
        <div className="relative size-full rotate-[-8deg] overflow-hidden rounded-md bg-pink">
          <div
            className="absolute inset-y-0 left-[38%] bg-paper"
            style={{ width: v(70) }}
          />
          <div
            className="absolute inset-x-0 top-[34%] bg-paper"
            style={{ height: v(70) }}
          />
          <div className="absolute inset-0 grid grid-cols-6 opacity-60">
            {Array.from({ length: 6 }, (_, i) => (
              <span key={i} className={i % 2 ? "bg-blush" : ""} />
            ))}
          </div>
        </div>
      </div>

      <div
        className="absolute"
        style={{ left: v(70), top: v(2010), width: v(246), height: v(169) }}
      >
        <svg
          viewBox="0 0 246 169"
          className="absolute inset-0 size-full"
          aria-hidden="true"
        >
          <path
            d="M40 20 L40 150 M20 40 L236 26"
            stroke="var(--sun)"
            strokeWidth="2"
            fill="none"
            strokeLinecap="round"
          />
        </svg>
        <HandNote
          text="from thought|to innovation"
          className="absolute top-[28%] left-[22%] text-[max(13px,1.4vw)] leading-tight !text-grape"
        />
      </div>
    </section>
  );
}
