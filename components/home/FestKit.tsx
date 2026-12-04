"use client";

import { useEffect, useRef, type ReactNode } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Blob, blobPath } from "./Blob";
import { HandNote } from "./HandNote";
import { SplitLink } from "@/components/ui/Split";

// Box size (px, scaled down on phones by a wrapper)
const W = 440;
const H = 150;
const D = 320;

function Face({
  w,
  h,
  t,
  className = "",
  children,
}: {
  w: number;
  h: number;
  t: string;
  className?: string;
  children?: ReactNode;
}) {
  return (
    <div
      className={`face overflow-hidden ${className}`}
      style={{ width: w, height: h, left: -w / 2, top: -h / 2, transform: t }}
    >
      {children}
    </div>
  );
}

/** Flat wavy art for the outside of the box. */
function WavyArt({
  seed,
  bg,
  a,
  b,
}: {
  seed: number;
  bg: string;
  a: string;
  b: string;
}) {
  return (
    <div className={`relative size-full ${bg}`}>
      <Blob
        seed={seed}
        points={7}
        wobble={0.6}
        className={`absolute -top-1/3 -left-1/4 h-[140%] w-[80%] ${a}`}
      />
      <Blob
        seed={seed + 9}
        points={6}
        wobble={0.6}
        className={`absolute -right-1/4 -bottom-1/2 h-[140%] w-[70%] ${b}`}
      />
    </div>
  );
}

/** Halftone (dotted) waves for the inside of the lid. */
function DotWaves({ id }: { id: string }) {
  return (
    <svg
      viewBox="0 0 400 300"
      preserveAspectRatio="none"
      className="absolute inset-0 size-full"
      aria-hidden="true"
    >
      <defs>
        <pattern id={id} width="7" height="7" patternUnits="userSpaceOnUse">
          <circle cx="3.5" cy="3.5" r="1.9" fill="var(--ink)" />
        </pattern>
      </defs>
      <path
        d={blobPath(61, 8, 0.6)}
        transform="translate(-70 -90) scale(1.6 1.1)"
        fill={`url(#${id})`}
      />
      <path
        d={blobPath(73, 7, 0.6)}
        transform="translate(200 120) scale(1.3 1.2)"
        fill={`url(#${id})`}
      />
    </svg>
  );
}

const ITEMS = [
  {
    x: -120,
    z: -40,
    w: 120,
    h: 170,
    cls: "bg-grape text-paper",
    label: "Pass",
  },
  { x: 10, z: 10, w: 110, h: 150, cls: "bg-sun", label: "QR" },
  { x: 125, z: -60, w: 100, h: 140, cls: "bg-mint", label: "Wrap" },
];

/**
 * Pinned sky section: a CSS-3D "fest kit" box opens as you scroll, things pop out,
 * then we dive into the lid where the headline lives (reference: box-opening image sequence).
 */
export function FestKit() {
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    gsap.registerPlugin(ScrollTrigger);
    const lid = el.querySelector("[data-lid]");
    const box = el.querySelector("[data-box]");
    const items = el.querySelectorAll("[data-item]");
    gsap.set(lid, { y: -H / 2, z: -D / 2, rotateX: 0 });
    gsap.set(box, { rotateX: -26, rotateY: -34 });
    gsap.set(items, { y: H * 0.15 });

    const mm = gsap.matchMedia(el);
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const tl = gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: {
          trigger: el,
          start: "top top",
          end: "+=240%",
          scrub: 0.7,
          pin: true,
          pinSpacing: true,
        },
      });
      tl.to(lid, { rotateX: 118, duration: 0.4, ease: "power1.inOut" }, 0)
        .to(box, { rotateY: -14, rotateX: -34, duration: 0.6 }, 0)
        .to(
          items,
          {
            y: -H * 1.15,
            duration: 0.25,
            stagger: 0.06,
            ease: "back.out(1.4)",
          },
          0.28,
        )
        .to(
          "[data-zoom]",
          { scale: 3.4, yPercent: 30, duration: 0.35, ease: "power2.in" },
          0.62,
        )
        .fromTo(
          "[data-reveal]",
          { clipPath: "circle(0% at 50% 50%)" },
          {
            clipPath: "circle(75% at 50% 50%)",
            duration: 0.3,
            ease: "power2.out",
          },
          0.7,
        )
        .from(
          "[data-reveal-text]",
          { y: 40, opacity: 0, duration: 0.15 },
          0.85,
        );
    });
    mm.add("(prefers-reduced-motion: reduce)", () => {
      gsap.set("[data-reveal]", { clipPath: "none" });
    });
    return () => mm.revert();
  }, []);

  return (
    <div ref={root} className="px-2 md:px-4">
      <section className="relative h-svh overflow-hidden rounded-[var(--radius-card)] bg-sky">
        <HandNote
          text="every pass gets you|QR entry, your photos,|your songs & a Wrapped"
          className="absolute top-[14%] right-4 z-10 rotate-[5deg] text-right text-2xl md:top-[38%] md:right-[9%] md:text-3xl"
        />

        <div
          className="scene absolute inset-0 grid place-items-center"
          style={{ perspective: 1600 }}
        >
          <div data-zoom className="p3d">
            <div className="p3d scale-[0.5] sm:scale-90 lg:scale-110">
              <div
                data-box
                className="p3d relative"
                style={{ width: 0, height: 0, top: 40 }}
              >
                {/* Outside */}
                <Face w={W} h={H} t={`translateZ(${D / 2}px)`}>
                  <WavyArt seed={3} bg="bg-pink" a="text-sun" b="text-grape" />
                </Face>
                <Face w={W} h={H} t={`rotateY(180deg) translateZ(${D / 2}px)`}>
                  <WavyArt seed={8} bg="bg-pink" a="text-lilac" b="text-sun" />
                </Face>
                <Face w={D} h={H} t={`rotateY(-90deg) translateZ(${W / 2}px)`}>
                  <WavyArt seed={12} bg="bg-grape" a="text-pink" b="text-sky" />
                </Face>
                <Face w={D} h={H} t={`rotateY(90deg) translateZ(${W / 2}px)`}>
                  <WavyArt seed={16} bg="bg-grape" a="text-sun" b="text-pink" />
                </Face>
                <Face
                  w={W}
                  h={D}
                  t={`rotateX(-90deg) translateZ(${H / 2}px)`}
                  className="bg-grape"
                />
                {/* Inside */}
                <Face
                  w={W}
                  h={D}
                  t={`rotateX(90deg) translateZ(-${H / 2 - 1}px)`}
                  className="bg-paper-dark"
                />
                <Face
                  w={W}
                  h={H}
                  t={`translateZ(-${D / 2 - 1}px)`}
                  className="bg-paper"
                />
                <Face
                  w={W}
                  h={H}
                  t={`rotateY(180deg) translateZ(-${D / 2 - 1}px)`}
                  className="bg-paper"
                />
                <Face
                  w={D}
                  h={H}
                  t={`rotateY(90deg) translateZ(-${W / 2 - 1}px)`}
                  className="bg-paper-dark"
                />
                <Face
                  w={D}
                  h={H}
                  t={`rotateY(-90deg) translateZ(-${W / 2 - 1}px)`}
                  className="bg-paper-dark"
                />

                {/* Things inside */}
                {ITEMS.map((it) => (
                  <div
                    key={it.label}
                    className="p3d absolute"
                    style={{
                      transform: `translate3d(${it.x}px, 0, ${it.z}px)`,
                    }}
                  >
                    <div
                      data-item
                      className={`face grid place-items-center rounded-2xl ${it.cls}`}
                      style={{
                        width: it.w,
                        height: it.h,
                        left: -it.w / 2,
                        top: -it.h / 2,
                        backfaceVisibility: "visible",
                      }}
                    >
                      <span className="font-display text-3xl">{it.label}</span>
                    </div>
                  </div>
                ))}

                {/* Lid, hinged on the back-top edge */}
                <div
                  data-lid
                  className="p3d absolute"
                  style={{
                    transform: `translate3d(0, -${H / 2}px, -${D / 2}px)`,
                  }}
                >
                  <Face w={W} h={D} t={`translateZ(${D / 2}px) rotateX(90deg)`}>
                    <div className="relative size-full">
                      <WavyArt
                        seed={21}
                        bg="bg-pink"
                        a="text-sun"
                        b="text-grape"
                      />
                      <span className="font-display absolute inset-0 grid place-items-center text-5xl text-paper">
                        T&apos;27 kit
                      </span>
                    </div>
                  </Face>
                  <Face
                    w={W}
                    h={D}
                    t={`translate3d(0, 1px, ${D / 2}px) rotateX(-90deg)`}
                    className="bg-paper"
                  >
                    <DotWaves id="lid-dots" />
                  </Face>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Inside the lid: the headline */}
        <div
          data-reveal
          className="absolute inset-0 z-20 grid place-items-center bg-paper"
          style={{ clipPath: "circle(0% at 50% 50%)" }}
        >
          <DotWaves id="reveal-dots" />
          <div
            data-reveal-text
            className="relative flex flex-col items-center gap-8 px-4 text-center"
          >
            <h2 className="font-display text-[length:var(--text-h1)] leading-[0.95]">
              Your whole fest,
              <br />
              <span className="inline-block bg-ink px-3 text-paper">
                in one pass.
              </span>
            </h2>
            <div className="flex flex-wrap justify-center gap-3">
              <SplitLink href="#register" size="lg">
                Register
              </SplitLink>
              <SplitLink href="/jukebox/add" tone="ink" size="lg">
                Add a song first
              </SplitLink>
            </div>
            <HandNote
              text="made by students,|for students"
              className="rotate-[-4deg] text-2xl md:text-3xl"
            />
          </div>
        </div>
      </section>
    </div>
  );
}
