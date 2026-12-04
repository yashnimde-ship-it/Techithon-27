"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Blob } from "./Blob";
import { HandNote } from "./HandNote";
import { SplitLink } from "@/components/ui/Split";
import { FEST } from "@/lib/home/content";

export function Hero() {
  const root = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    gsap.registerPlugin(ScrollTrigger);
    const mm = gsap.matchMedia(el);
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      gsap.from("[data-line]", { yPercent: 110, duration: 1.1, ease: "expo.out", stagger: 0.09, delay: 1.1 });
      gsap.from("[data-rise]", { y: 24, opacity: 0, duration: 0.8, ease: "expo.out", delay: 1.45 });
      gsap.from("[data-logo]", { scale: 0.6, opacity: 0, rotate: -6, duration: 1.2, ease: "back.out(1.6)", delay: 1.2 });
      gsap.to("[data-logo]", {
        yPercent: -35,
        rotate: 4,
        ease: "none",
        scrollTrigger: { trigger: el, start: "top top", end: "bottom top", scrub: 0.5 },
      });
      gsap.to("[data-wave]", {
        yPercent: (i: number) => [-6, -12, -20, -9][i] ?? -10,
        ease: "none",
        scrollTrigger: { trigger: el, start: "top top", end: "bottom top", scrub: true },
      });
    });
    return () => mm.revert();
  }, []);

  return (
    <section
      ref={root}
      className="relative z-20 min-h-[112svh] overflow-hidden rounded-b-[2.5rem] bg-sun md:min-h-[140vh] md:rounded-b-[5rem]"
    >
      {/* Layered wave blobs */}
      <div aria-hidden="true" className="absolute inset-0">
        <div data-wave className="absolute top-[8%] left-[-30%] h-[90%] w-[120%] md:left-[2%] md:w-[85%]">
          <Blob seed={5} points={9} wobble={0.5} className="size-full text-butter" />
        </div>
        <div data-wave className="absolute top-[42%] left-[10%] h-[70%] w-[95%] md:left-[30%] md:w-[60%]">
          <Blob seed={14} points={8} wobble={0.55} className="size-full text-marigold" />
        </div>
        <div data-wave className="absolute top-[64%] left-[-10%] h-[60%] w-[70%] md:left-[-6%] md:w-[45%]">
          <Blob seed={27} points={8} wobble={0.5} className="size-full text-butter" />
        </div>
        <div data-wave className="absolute top-[72%] right-[-20%] h-[55%] w-[70%] md:w-[42%]">
          <Blob seed={41} points={7} wobble={0.45} className="size-full text-tangerine" />
        </div>
      </div>

      {/* Host logo (official file from the university site, background removed) */}
      <div className="pointer-events-none absolute inset-x-0 bottom-[6%] z-10 flex justify-center md:inset-x-auto md:top-[16%] md:right-[4%] md:bottom-auto md:w-[44%]">
        <div data-logo className="relative w-[86%] max-w-[38rem] md:w-full">
          {/* Soft paper blob so the gold wreath stays readable on yellow (logo itself untouched) */}
          <Blob seed={19} points={9} wobble={0.42} className="absolute -inset-[14%] size-[128%] text-paper" />
          { }
          <img
            src="/atharva/atharva-university-logo.png"
            alt="Atharva University, Mumbai, Sunil Rane, Founder & Chancellor"
            width={1024}
            height={369}
            className="relative w-full"
          />
        </div>
      </div>

      <div className="relative z-20 px-4 pt-24 md:px-6 md:pt-28">
        <h1 className="font-display max-w-[12ch] text-[length:var(--text-hero)] whitespace-pre-line">
          {["Build it.", "Break it.", "Play it."].map((l) => (
            <span key={l} className="block overflow-hidden pb-[0.05em]">
              <span data-line className="block">
                {l}
              </span>
            </span>
          ))}
        </h1>
        <div data-rise className="mt-6 flex max-w-sm flex-col items-start gap-5">
          <p className="text-base leading-snug font-medium md:text-lg">
            {FEST.name} is the tech fest of {FEST.host}. Code, robots, quizzes and games, plus a website that keeps
            your photos and songs.
          </p>
          <SplitLink href="#register" size="lg">
            Register now
          </SplitLink>
        </div>
      </div>

      <HandNote
        text={`${FEST.dates} ·|see you on campus`}
        className="absolute top-[64%] right-[10%] z-30 hidden rotate-[6deg] text-right text-3xl md:block"
      />
    </section>
  );
}
