"use client";

import { useEffect, useRef, type CSSProperties, type ReactNode } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { HandNote } from "./HandNote";
import { SplitLink } from "@/components/ui/Split";

/*
 * Pinned "fest kit" unboxing, rebuilt after a frame-by-frame look at the reference's box sequence
 * (D-029). A shallow mailer box arrives edge-on, spins to a 3/4 view, the lid (hinged at the back,
 * with a front tuck flap) swings open over a white, halftone-printed inside, the kit lifts in the
 * tray, then the camera pushes into the lid where the headline is printed. All CSS-3D, our own
 * print (flowing Fest Pop bands with ink outlines) and our own kit, no images or libraries.
 */

// Box size in px (wrapper scales it on small screens)
const W = 520; // width (x)
const D = 340; // depth (z)
const H = 112; // height (y)
const FLAP = 38; // lid's front tuck flap

/* ── Print: one big artwork; each face shows its own window of it, so the bands wrap the box ── */
const BANDS = [
  { d: "M-120 140 C 160 20, 360 260, 640 120 S 1100 40, 1720 200", c: "var(--pink)", w: 120 },
  { d: "M-120 300 C 200 200, 420 420, 760 300 S 1200 180, 1720 360", c: "var(--sky)", w: 90 },
  { d: "M-120 440 C 260 380, 520 560, 860 450 S 1300 330, 1720 520", c: "var(--grape)", w: 110 },
  { d: "M-120 600 C 220 520, 500 700, 820 600 S 1260 500, 1720 680", c: "var(--sun)", w: 95 },
  { d: "M-120 760 C 240 700, 560 860, 900 760 S 1320 660, 1720 840", c: "var(--mint)", w: 100 },
  { d: "M300 -60 C 380 180, 180 420, 420 640 S 520 900, 380 1000", c: "var(--tangerine)", w: 70 },
  { d: "M1180 -60 C 1080 200, 1320 380, 1160 620 S 1240 880, 1320 1000", c: "var(--lilac)", w: 80 },
];

function Print({ x, y, w, h }: { x: number; y: number; w: number; h: number }) {
  return (
    <svg viewBox={`${x} ${y} ${w} ${h}`} className="absolute inset-0 size-full" preserveAspectRatio="none" aria-hidden="true">
      <rect x="-200" y="-200" width="2200" height="1400" fill="var(--paper)" />
      {BANDS.map((b, i) => (
        <g key={i} fill="none" strokeLinecap="round">
          <path d={b.d} stroke="var(--ink)" strokeWidth={b.w + 8} />
          <path d={b.d} stroke={b.c} strokeWidth={b.w} />
        </g>
      ))}
    </svg>
  );
}

/** Inside print: white board with halftone (dotted) wavy bands, like a printed mailer */
function DotBands({ id, className = "" }: { id: string; className?: string }) {
  return (
    <svg viewBox="0 0 1000 640" preserveAspectRatio="xMidYMid slice" className={`absolute inset-0 size-full ${className}`} aria-hidden="true">
      <defs>
        <pattern id={id} width="9" height="9" patternUnits="userSpaceOnUse" patternTransform="rotate(30)">
          <circle cx="4.5" cy="4.5" r="2.3" fill="var(--ink)" />
        </pattern>
      </defs>
      <g fill="none" stroke={`url(#${id})`} strokeLinecap="round">
        <path d="M-80 120 C 160 -20, 300 260, 520 120 S 900 0, 1100 140" strokeWidth="90" />
        <path d="M-60 520 C 200 420, 360 660, 640 520 S 980 420, 1100 560" strokeWidth="80" />
        <path d="M760 -40 C 700 160, 900 300, 820 460" strokeWidth="60" />
      </g>
    </svg>
  );
}

/** One flat face of the 3D box. `shade` darkens it with a flat ink layer (no gradients). */
function Face({
  w,
  h,
  t,
  shade = 0,
  className = "",
  style,
  children,
}: {
  w: number;
  h: number;
  t: string;
  shade?: number;
  className?: string;
  style?: CSSProperties;
  children?: ReactNode;
}) {
  return (
    <div
      className={`face overflow-hidden border-2 border-ink ${className}`}
      style={{ width: w, height: h, left: -w / 2, top: -h / 2, transform: t, ...style }}
    >
      {children}
      {shade > 0 && <div className="absolute inset-0 bg-ink" style={{ opacity: shade }} />}
    </div>
  );
}

/* ── The kit: four sticker cards in the same style as the rest of the page
   (coloured mat, 3px ink outline, paper window, mono label strip, hand note) ── */
function MiniQr() {
  return (
    <span className="grid aspect-square w-full grid-cols-5 gap-[2px]">
      {Array.from({ length: 25 }, (_, i) => (
        <span key={i} className={`rounded-[1px] ${[0, 1, 2, 5, 7, 10, 11, 12, 4, 9, 14, 20, 21, 22, 15, 17, 24, 13, 18, 6].includes(i) ? "bg-ink" : ""}`} />
      ))}
    </span>
  );
}

/** Mono label strip at the top of each card: "PASS · 01" with a punched dot. */
function Strip({ label, n }: { label: string; n: number }) {
  return (
    <span className="flex items-center justify-between font-mono text-[9px] font-black tracking-wide uppercase">
      {label} · 0{n}
      <span className="size-2.5 rounded-full border-2 border-ink bg-paper" />
    </span>
  );
}

const card = "flex size-full flex-col gap-1.5 rounded-[1.1rem] border-[3px] border-ink p-2.5 text-ink";
const win = "rounded-[0.7rem] border-2 border-ink bg-paper";

const KIT = [
  {
    key: "pass",
    x: -148,
    z: 6,
    w: 136,
    h: 196,
    rot: -7,
    node: (
      <div className={`${card} bg-pink`}>
        <Strip label="Pass" n={1} />
        <span className={`${win} mx-auto w-[78%] bg-white p-1.5`}>
          <MiniQr />
        </span>
        <span className="font-display text-[1.1rem] leading-none whitespace-nowrap">TEC-0001</span>
        <span className="mt-auto flex items-center justify-between">
          <span className="rounded-full border-2 border-ink bg-mint px-1.5 py-px font-mono text-[8px] font-black uppercase">Paid ✓</span>
          <span className="hand -rotate-6 text-base leading-none text-ink">gate&apos;s open</span>
        </span>
      </div>
    ),
  },
  {
    key: "passport",
    x: 22,
    z: -34,
    w: 150,
    h: 150,
    rot: 5,
    node: (
      <div className={`${card} bg-sun`}>
        <Strip label="Passport" n={2} />
        <span className={`${win} grid flex-1 grid-cols-4 place-items-center gap-1 p-1.5`}>
          {["bg-pink", "bg-sky", "bg-mint", "", "bg-grape", "bg-tangerine", "", ""].map((c, i) => (
            <span
              key={i}
              className={`grid aspect-square w-full place-items-center rounded-full border-2 text-[9px] font-black ${c ? `${c} border-ink` : "border-dashed border-ink/35"}`}
            >
              {c ? "✓" : ""}
            </span>
          ))}
        </span>
        <span className="flex items-center justify-between rounded-full bg-ink px-2 py-0.5 font-mono text-[8px] font-bold text-paper uppercase">
          Stamped <span className="text-sun">5 / 8</span>
        </span>
      </div>
    ),
  },
  {
    key: "disc",
    x: 170,
    z: -62,
    w: 128,
    h: 128,
    rot: 0,
    node: (
      <div className="relative grid size-full place-items-center rounded-full border-[3px] border-ink bg-grape">
        {/* grooves: flat ink rings, no gradients */}
        <span className="absolute inset-[10%] rounded-full border-2 border-ink/45" />
        <span className="absolute inset-[19%] rounded-full border-2 border-ink/45" />
        <span className="relative grid size-[50%] place-items-center rounded-full border-[3px] border-ink bg-sun">
          <span className="font-display text-[0.95rem] leading-none">T&apos;27</span>
          <span className="font-mono text-[6px] font-black uppercase">Side A</span>
        </span>
        <span className="absolute -right-1 bottom-2 rotate-12 rounded-full border-2 border-ink bg-paper px-1.5 py-px font-mono text-[8px] font-black uppercase">
          Jukebox
        </span>
      </div>
    ),
  },
  {
    key: "stickers",
    x: 150,
    z: 96,
    w: 150,
    h: 104,
    rot: -6,
    node: (
      <div className={`${card} bg-sky`}>
        <Strip label="Stickers" n={4} />
        <span className={`${win} flex flex-1 flex-wrap content-center items-center justify-center gap-1 p-1`}>
          {[
            ["HACK", "bg-pink", "-rotate-6"],
            ["T'27", "bg-sun", "rotate-3"],
            ["WIN", "bg-mint", "rotate-12"],
            ["BUILD", "bg-lilac", "rotate-2"],
            ["GO!", "bg-tangerine", "-rotate-12"],
          ].map(([t, c, r]) => (
            <span key={t} className={`rounded-full border-2 border-ink px-1.5 py-px font-mono text-[8px] font-black ${c} ${r}`}>
              {t}
            </span>
          ))}
        </span>
      </div>
    ),
  },
];

export function FestKit() {
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    gsap.registerPlugin(ScrollTrigger);
    const lid = el.querySelector("[data-lid]");
    const box = el.querySelector("[data-box]");
    const items = el.querySelectorAll("[data-item]");
    const mm = gsap.matchMedia(el);
    // the box wrapper is scaled down on small screens (Tailwind `scale-*`); zoom maths needs it
    const inner = el.querySelector<HTMLElement>("[data-boxscale]");
    const boxScale = () => parseFloat(inner ? getComputedStyle(inner).scale : "1") || 1;
    // zoom around the centre of the open lid: box sits 50px low, lid centre is H/2 + D/2 above that
    const lidOrigin = () => `50% ${(50 - H / 2 - D / 2) * boxScale()}px`;

    mm.add("(prefers-reduced-motion: no-preference)", () => {
      // closed, edge-on (a thin sliver), like the reference's first frame
      gsap.set(box, { rotateX: -16, rotateY: 86 });
      gsap.set(lid, { rotateX: 0 });
      gsap.set(items, { y: 0, rotateX: 90 });
      const tl = gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: {
          trigger: el,
          start: "top top",
          end: "+=260%",
          scrub: 0.7,
          pin: true,
          pinSpacing: true,
          invalidateOnRefresh: true,
          onRefresh: () => gsap.set("[data-zoom]", { transformOrigin: lidOrigin() }),
        },
      });
      gsap.set("[data-zoom]", { transformOrigin: lidOrigin() });
      tl.to(box, { rotateY: -24, rotateX: -26, duration: 0.24, ease: "power2.out" }, 0) // spin into 3/4 view
      tl.to(el.querySelector("[data-kit-note]"), { autoAlpha: 0, y: -16, duration: 0.05, ease: "power1.in" }, 0.29)
        .to(lid, { rotateX: 112, duration: 0.22, ease: "power1.inOut" }, 0.22) // lid swings open
        // kit pops up out of the box and stands facing you
        .to(
          items,
          {
            rotateX: 0,
            y: (_i: number, t: Element) => -(H + Number((t as HTMLElement).dataset.h) / 2 + 6),
            duration: 0.16,
            stagger: 0.035,
            ease: "back.out(1.6)",
          },
          0.34,
        )
        // kit settles back into the tray so the lid is clear for the push-in
        .to(items, { rotateX: 90, y: 0, duration: 0.08, stagger: 0.015, ease: "power2.in" }, 0.5)
        // square up: lid upright, box facing the camera, like the reference's last frames
        .to(box, { rotateY: 0, rotateX: -6, duration: 0.18, ease: "power1.inOut" }, 0.5)
        .to(lid, { rotateX: 96, duration: 0.18, ease: "power1.inOut" }, 0.5)
        .to("[data-zoom]", { y: () => -(50 - H / 2 - D / 2) * boxScale() * 0.45, duration: 0.12, ease: "power1.inOut" }, 0.5)
        // push in on the centre of the lid until it fills the screen
        .to(
          "[data-zoom]",
          {
            scale: () => {
              const k = boxScale();
              return Math.max(window.innerWidth / (W * k), window.innerHeight / (D * k)) * 1.08;
            },
            // bring the lid's centre to the middle of the screen while zooming
            y: () => -(50 - H / 2 - D / 2) * boxScale(),
            duration: 0.24,
            ease: "power2.in",
          },
          0.62,
        )
        // the lid's inside opens into the headline page with the circle wipe from before
        .fromTo(
          "[data-reveal]",
          { autoAlpha: 1, clipPath: "circle(0% at 50% 50%)" },
          { autoAlpha: 1, clipPath: "circle(75% at 50% 50%)", duration: 0.16, ease: "power2.out" },
          0.76,
        )
        .from("[data-reveal-text]", { y: 40, opacity: 0, duration: 0.12 }, 0.86);
    });
    mm.add("(prefers-reduced-motion: reduce)", () => {
      gsap.set(box, { rotateX: -26, rotateY: -24 });
      gsap.set(lid, { rotateX: 112 });
      gsap.set("[data-reveal]", { autoAlpha: 1, clipPath: "none" }); // no scroll animation: show the headline directly
    });
    return () => mm.revert();
  }, []);

  return (
    <div ref={root} className="px-2 md:px-4">
      <section className="relative h-svh overflow-hidden rounded-[var(--radius-card)] bg-sky">
        {/* intro note: fades out before the kit pops up so it never sits on top of it */}
        <div data-kit-note className="absolute top-[10%] right-4 z-10 md:top-[7%] md:right-[6%]">
          <HandNote
            text="every pass comes with|QR entry, a stamp passport,|your photos, songs & a Wrapped"
            className="rotate-[5deg] text-right text-xl md:text-3xl"
          />
        </div>

        <div className="scene absolute inset-0 grid place-items-center" style={{ perspective: 1700 }}>
          <div data-zoom className="p3d">
            <div data-boxscale className="p3d scale-[0.5] sm:scale-[0.8] lg:scale-110">
              <div data-box className="p3d relative" style={{ width: 0, height: 0, top: 50 }}>
                {/* outside: each face a window onto the same flowing print, darker on the sides */}
                <Face w={W} h={H} t={`translateZ(${D / 2}px)`}>
                  <Print x={0} y={560} w={W} h={H} />
                </Face>
                <Face w={W} h={H} t={`rotateY(180deg) translateZ(${D / 2}px)`} shade={0.28}>
                  <Print x={860} y={520} w={W} h={H} />
                </Face>
                <Face w={D} h={H} t={`rotateY(90deg) translateZ(${W / 2}px)`} shade={0.18}>
                  <Print x={W} y={560} w={D} h={H} />
                </Face>
                <Face w={D} h={H} t={`rotateY(-90deg) translateZ(${W / 2}px)`} shade={0.12}>
                  <Print x={1240} y={560} w={D} h={H} />
                </Face>
                <Face w={W} h={D} t={`rotateX(-90deg) translateZ(${H / 2}px)`} shade={0.35}>
                  <Print x={300} y={100} w={W} h={D} />
                </Face>

                {/* inside: white board, the walls slightly darker than the floor */}
                <Face w={W} h={D} t={`rotateX(90deg) translateZ(-${H / 2 - 2}px)`} className="bg-paper">
                  <DotBands id="kit-floor" className="opacity-50" />
                </Face>
                <Face w={W} h={H} t={`translateZ(-${D / 2 - 2}px)`} className="bg-paper" shade={0.06} />
                <Face w={W} h={H} t={`rotateY(180deg) translateZ(-${D / 2 - 2}px)`} className="bg-paper" shade={0.12} />
                {/* side walls stop 4px short of the back: if their edge sits on the lid's hinge line,
                    Chrome's 3D sorting drops the bottom strip of the open lid */}
                <Face w={D - 8} h={H} t={`rotateY(90deg) translateZ(-${W / 2 - 2}px)`} className="bg-paper" shade={0.1} />
                <Face w={D - 8} h={H} t={`rotateY(-90deg) translateZ(-${W / 2 - 2}px)`} className="bg-paper" shade={0.08} />

                {/* the kit: lies flat in the tray, then pops up out of the box facing you */}
                {KIT.map((k) => (
                  <div key={k.key} className="p3d absolute" style={{ transform: `translate3d(${k.x}px, ${H / 2 - 8}px, ${k.z}px)` }}>
                    <div data-item data-h={k.h} className="p3d" style={{ transform: "rotateX(90deg)" }}>
                      <div
                        className="face"
                        style={{
                          width: k.w,
                          height: k.h,
                          left: -k.w / 2,
                          top: -k.h / 2,
                          transform: `rotateZ(${k.rot}deg)`,
                          backfaceVisibility: "visible",
                        }}
                      >
                        {k.node}
                      </div>
                    </div>
                  </div>
                ))}

                {/* lid: hinged on the back-top edge, with a rounded tuck flap at the front */}
                {/* hinge sits 6px behind the back wall: when the lid stands at 90° it would otherwise be in
                    exactly the same plane as the back wall, and Chrome drops a strip of it */}
                <div data-lid className="p3d absolute" style={{ transform: `translate3d(0, -${H / 2}px, -${D / 2 + 6}px)` }}>
                  <Face w={W} h={D} t={`translateZ(${D / 2}px) rotateX(90deg)`}>
                    <Print x={300} y={60} w={W} h={D} />
                    <span className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full border-[3px] border-ink bg-paper px-5 py-2 font-display text-3xl whitespace-nowrap text-ink">
                      T&apos;27 · fest kit
                    </span>
                  </Face>
                  <Face w={W} h={D} t={`translate3d(0, 1px, ${D / 2}px) rotateX(-90deg)`} className="bg-paper" shade={0.05}>
                    <DotBands id="kit-lid" />
                  </Face>
                  {/* tuck flap hangs over the front when closed */}
                  <Face w={W} h={FLAP} t={`translate3d(0, ${FLAP / 2}px, ${D + 2}px)`} className="rounded-b-[18px]">
                    <Print x={0} y={520} w={W} h={FLAP} />
                  </Face>
                  <Face w={W} h={FLAP} t={`translate3d(0, ${FLAP / 2}px, ${D + 1}px) rotateY(180deg)`} className="rounded-b-[18px] bg-paper" shade={0.1} />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* the inside of the lid, filling the screen: the headline is printed here */}
        <div data-reveal className="absolute inset-0 z-20 grid place-items-center bg-paper" style={{ opacity: 0, visibility: "hidden" }}>
          <DotBands id="reveal-dots" className="opacity-40" />
          <div data-reveal-text className="relative flex flex-col items-center gap-8 px-4 text-center">
            <h2 className="font-display text-[length:var(--text-h1)] leading-[0.95]">
              Your whole fest,
              <br />
              <span className="inline-block bg-ink px-3 text-paper">in one pass.</span>
            </h2>
            <div className="flex flex-wrap justify-center gap-3">
              <SplitLink href="/events" size="lg">
                Build your pass
              </SplitLink>
              <SplitLink href="/jukebox/add" tone="ink" size="lg">
                Add a song first
              </SplitLink>
            </div>
            <HandNote text="made in Atharva University,|for every builder" className="rotate-[-4deg] text-2xl md:text-3xl" />
          </div>
        </div>
      </section>
    </div>
  );
}
