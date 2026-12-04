"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Blob } from "./Blob";
import { FEST } from "@/lib/home/content";

/** Little fest objects that pop in, then fly off as you scroll (data-fly = speed). */
function Ticket({ no, tone }: { no: string; tone: string }) {
  return (
    <div className={`flex h-24 w-52 overflow-hidden rounded-2xl ${tone} md:h-28 md:w-64`}>
      <div className="flex flex-1 flex-col justify-between p-3">
        <span className="mono-sm uppercase">Admit one</span>
        <span className="font-display text-2xl md:text-3xl">T&apos;27</span>
      </div>
      <div className="flex w-14 flex-col items-center justify-center border-l-2 border-dashed border-ink/30">
        <span className="mono-sm [writing-mode:vertical-rl]">No. {no}</span>
      </div>
    </div>
  );
}

function MiniDisc() {
  return (
    <div className="relative size-32 rounded-full bg-grape md:size-40">
      <div className="absolute inset-[18%] rounded-full border-[6px] border-pink" />
      <div className="absolute inset-[42%] rounded-full bg-sun" />
    </div>
  );
}

function Polaroid({ src }: { src: string }) {
  return (
    <div className="w-32 rounded-2xl bg-paper p-2 pb-7 md:w-44">
      { }
      <img src={src} alt="" className="aspect-[4/5] w-full rounded-xl object-cover" />
    </div>
  );
}

function QrCard() {
  // Decorative, not a real QR code
  const cells = Array.from({ length: 49 }, (_, i) => ((i * 37) % 11) % 3 !== 0 || [0, 6, 42, 48, 24].includes(i));
  return (
    <div className="grid size-24 grid-cols-7 gap-0.5 rounded-2xl bg-paper p-2.5 md:size-28">
      {cells.map((on, i) => (
        <span key={i} className={`rounded-[2px] ${on ? "bg-ink" : ""}`} />
      ))}
    </div>
  );
}

export function Hero() {
  const root = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    gsap.registerPlugin(ScrollTrigger);
    const mm = gsap.matchMedia(el);
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      gsap.from("[data-line]", { yPercent: 110, duration: 1.1, ease: "expo.out", stagger: 0.09, delay: 0.1 });
      gsap.from("[data-pop]", {
        scale: 0,
        rotate: () => gsap.utils.random(-50, 50),
        duration: 0.9,
        ease: "back.out(1.7)",
        stagger: 0.08,
        delay: 0.35,
      });
      gsap.utils.toArray<HTMLElement>("[data-fly]", el).forEach((item, i) => {
        const speed = Number(item.dataset.fly);
        gsap.to(item, {
          y: -speed * 320,
          x: (i % 2 ? 1 : -1) * speed * 40,
          rotate: (i % 2 ? 1 : -1) * speed * 22,
          ease: "none",
          scrollTrigger: { trigger: el, start: "top top", end: "bottom top", scrub: 0.4 },
        });
      });
      gsap.to("[data-blob]", {
        yPercent: (i) => (i ? -18 : -8),
        rotate: (i) => (i ? 12 : -6),
        ease: "none",
        scrollTrigger: { trigger: el, start: "top top", end: "bottom top", scrub: true },
      });
    });
    return () => mm.revert();
  }, []);

  return (
    <section
      ref={root}
      className="relative mx-2 mt-2 overflow-hidden rounded-[var(--radius-card)] bg-sun md:mx-4 md:mt-4"
    >
      {/* Blob layers */}
      <div data-blob className="absolute -bottom-[30%] -left-[25%] h-[85%] w-[90%]">
        <Blob seed={3} className="size-full text-butter" />
      </div>
      <div data-blob className="absolute -top-[20%] -right-[20%] h-[80%] w-[65%]">
        <Blob seed={11} className="size-full text-pink" />
      </div>

      {/* Flying objects */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-10">
        <div data-fly="1.2" className="absolute top-[14%] left-[6%] md:top-[18%] md:left-[52%]">
          <div data-pop className="-rotate-12">
            <Ticket no="0027" tone="bg-paper" />
          </div>
        </div>
        <div data-fly="0.7" className="absolute top-[30%] right-[-6%] md:top-[12%] md:right-[6%]">
          <div data-pop className="rotate-6">
            <MiniDisc />
          </div>
        </div>
        <div data-fly="1.6" className="absolute top-[34%] left-[30%] hidden md:top-[44%] md:left-[60%] md:block">
          <div data-pop className="rotate-[8deg]">
            <Polaroid src="/seed/004.svg" />
          </div>
        </div>
        <div data-fly="1" className="absolute top-[8%] right-[18%] md:top-[46%] md:right-[3%]">
          <div data-pop className="-rotate-6">
            <Polaroid src="/seed/002.svg" />
          </div>
        </div>
        <div data-fly="0.9" className="absolute hidden md:top-[30%] md:left-[78%] md:block">
          <div data-pop className="rotate-12">
            <QrCard />
          </div>
        </div>
        <div data-fly="1.4" className="absolute top-[24%] left-[44%] md:top-[64%] md:left-[86%]">
          <div data-pop className="-rotate-[14deg]">
            <span className="pill pill--ink h-12 px-5 text-base">Live now: Jukebox ♫</span>
          </div>
        </div>
      </div>

      <div className="relative z-20 flex min-h-[100svh] flex-col justify-end gap-6 px-5 pt-[52svh] pb-8 md:px-10 md:pt-40 md:pb-12">
        <p className="mono-label flex flex-wrap gap-x-3">
          <span>{FEST.name}</span>
          <span aria-hidden="true">·</span>
          <span>
            {FEST.host}, {FEST.city}
          </span>
          <span aria-hidden="true">·</span>
          <span className="rounded-full bg-paper px-2">{FEST.dates}</span>
        </p>
        <h1 className="font-display max-w-[11ch] text-[length:var(--text-hero)]">
          {["Build it.", "Break it.", "Play it."].map((l) => (
            <span key={l} className="block overflow-hidden pb-[0.06em]">
              <span data-line className="block">
                {l}
              </span>
            </span>
          ))}
        </h1>
        <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
          <p className="max-w-md text-lg leading-snug font-medium">
            The tech fest of {FEST.host}. Coding, robots, quizzes, games, and a website that keeps your photos and songs.
          </p>
          <div className="flex flex-wrap items-center gap-2">
            <Link href="#register" className="pill pill--cta h-12 px-6 text-base">
              Register <span aria-hidden="true">→</span>
            </Link>
            <Link href="#events" className="pill pill--paper h-12 px-6 text-base">
              See the line-up
            </Link>
          </div>
        </div>
        <p className="hand absolute right-6 bottom-36 hidden rotate-[-5deg] text-3xl md:block lg:right-14 lg:bottom-40">
          psst… scroll, things fly ↓
        </p>
      </div>
    </section>
  );
}
