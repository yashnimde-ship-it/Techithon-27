"use client";

import { useEffect, useRef, type CSSProperties } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { STEPS } from "@/lib/home/content";
import { Blob } from "./Blob";
import { Badge } from "./Badge";
import { HandNote } from "./HandNote";
import { SplitLink } from "@/components/ui/Split";

/** Each step shows the real thing from the site, drawn small (outlined like every other sticker) */
function StepArt({ art, qr }: { art: (typeof STEPS)[number]["art"]; qr: string }) {
  const win = "w-full rounded-[1.1rem] border-[3px] border-ink bg-paper p-3";
  if (art === "form")
    // the register flow: events picked → one total → pay once
    return (
      <div className={`${win} flex flex-col gap-2 font-mono text-[0.68rem] font-bold uppercase`}>
        {["Code Sprint", "Tech Quiz"].map((e) => (
          <span key={e} className="flex items-center justify-between rounded-full border-2 border-ink bg-sun px-2.5 py-1">
            {e} <span aria-hidden="true">✓</span>
          </span>
        ))}
        <span className="flex items-center justify-between rounded-full border-2 border-dashed border-ink/40 px-2.5 py-1 text-ink/50">
          Robo Race <span aria-hidden="true">+</span>
        </span>
        <span className="mt-1 flex items-center justify-between rounded-full border-2 border-ink bg-ink px-2.5 py-1.5 text-paper">
          Pay once <span className="text-sun">→</span>
        </span>
      </div>
    );
  if (art === "qr")
    // a real QR: it opens the sample pass (/pass/demo)
    return (
      <div className={`${win} flex items-center gap-3`}>
        <div className="w-[46%] shrink-0 rounded-[0.6rem] border-2 border-ink bg-white p-1 [&_svg]:block [&_svg]:size-full" dangerouslySetInnerHTML={{ __html: qr }} />
        <div className="flex min-w-0 flex-col gap-1 font-mono text-[0.62rem] font-bold uppercase">
          <span className="text-ink/50">Pass</span>
          <span className="text-base leading-none">TEC-0001</span>
          <span className="mt-1 w-max rounded-full border-2 border-ink bg-mint px-2 py-0.5">Paid ✓</span>
          <span className="text-ink/50 normal-case">scan me: sample pass</span>
        </div>
      </div>
    );
  if (art === "play")
    // check-in + stamp spots: a passport filling up
    return (
      <div className={`${win} flex flex-col gap-2`}>
        <div className="grid grid-cols-4 gap-1.5">
          {["bg-sun", "bg-pink", "bg-sky", "", "bg-mint", "", "bg-tangerine", ""].map((c, i) => (
            <span
              key={i}
              className={`grid aspect-square place-items-center rounded-full text-[0.7rem] font-black ${c ? `${c} border-2 border-ink` : "border-2 border-dashed border-ink/30"}`}
            >
              {c ? "✓" : ""}
            </span>
          ))}
        </div>
        <span className="flex items-center justify-between rounded-full border-2 border-ink bg-ink px-2.5 py-1 font-mono text-[0.62rem] font-bold text-paper uppercase">
          Scanned in <span className="text-mint">5 / 8 spots</span>
        </span>
      </div>
    );
  // a Wrapped story slide, small
  return (
    <div className={`${win} !bg-ink flex flex-col gap-2 text-paper`}>
      <div className="flex gap-1" aria-hidden="true">
        {[1, 1, 1, 0, 0].map((on, i) => (
          <span key={i} className={`h-1 flex-1 rounded-full ${on ? "bg-paper" : "bg-paper/25"}`} />
        ))}
      </div>
      <span className="font-mono text-[0.6rem] uppercase opacity-70">Your fest status</span>
      <span className="font-display text-[1.45rem] leading-none text-sun">Arena Hopper</span>
      <span className="flex flex-wrap gap-1">
        <span className="rounded-full bg-pink px-2 py-0.5 font-mono text-[0.6rem] font-bold uppercase">320 min</span>
        <span className="rounded-full bg-grape px-2 py-0.5 font-mono text-[0.6rem] font-bold uppercase">3 events</span>
      </span>
    </div>
  );
}

/** A line of real detail under each step (no invented promises) */
const FOOT = ["Takes about 2 minutes", "Sent to your email", "QR at the door, stamps around campus", "Opens on your phone after the fest"];

/** Final resting place: a gentle tilt and stagger, side by side (never overlapping) */
const FAN = [
  { rot: -2, y: 0 },
  { rot: 1.5, y: 28 },
  { rot: -1, y: 12 },
  { rot: 2, y: 36 },
];

/** Blush card: four step cards that slide in and fan out, overlapping, as the section scrolls in. */
export function HowItWorks({ qr }: { qr: string }) {
  const root = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    gsap.registerPlugin(ScrollTrigger);
    const mm = gsap.matchMedia(el);
    mm.add("(min-width: 1024px) and (prefers-reduced-motion: no-preference)", () => {
      gsap.from("[data-step]", {
        xPercent: (i: number) => -60 * i,
        y: 140,
        rotate: (i: number) => [-10, -6, 5, 9][i],
        ease: "power2.out",
        stagger: 0.06,
        scrollTrigger: { trigger: el, start: "top 75%", end: "top 15%", scrub: 0.6 },
      });
    });
    mm.add("(max-width: 1023px) and (prefers-reduced-motion: no-preference)", () => {
      gsap.utils.toArray<HTMLElement>("[data-step]", el).forEach((c, i) => {
        gsap.from(c, {
          y: 80,
          rotate: i % 2 ? 8 : -8,
          opacity: 0,
          duration: 0.8,
          ease: "back.out(1.6)",
          scrollTrigger: { trigger: c, start: "top 90%", once: true },
        });
      });
    });
    return () => mm.revert();
  }, []);

  return (
    <section
      ref={root}
      className="relative mx-2 overflow-hidden rounded-[var(--radius-card)] bg-blush px-4 pt-14 pb-16 md:mx-4 md:px-10 md:pt-20 md:pb-24"
    >
      <div aria-hidden="true" className="absolute top-[20%] left-[-10%] h-[90%] w-[120%] opacity-60 md:left-[5%] md:w-[90%]">
        <Blob seed={52} points={8} wobble={0.5} className="size-full text-paper" />
      </div>

      <div className="relative flex flex-col gap-6 md:flex-row md:items-start md:justify-between">
        <div className="flex flex-wrap items-start gap-x-8 gap-y-2">
          <h2 className="font-display text-[length:var(--text-h1)]">How it works</h2>
          <HandNote text="four steps,|zero queues|(we hope)" className="mt-2 -rotate-3 text-2xl md:text-3xl" />
        </div>
        <div className="flex items-center gap-3 md:flex-col md:items-end">
          <Badge className="size-14 md:size-16" />
          <SplitLink href="#register">Register</SplitLink>
        </div>
      </div>

      <ol className="relative mt-12 grid gap-5 sm:grid-cols-2 lg:mt-16 lg:grid-cols-4 lg:items-start">
        {STEPS.map((s, i) => (
          <li
            key={s.title}
            data-step
            className={`how-card flex flex-col gap-3 rounded-[1.75rem] border-[3px] border-ink p-4 text-ink lg:[rotate:var(--r)] lg:[translate:0_var(--y)] ${s.colour}`}
            style={{ zIndex: i + 1, "--r": `${FAN[i].rot}deg`, "--y": `${FAN[i].y}px` } as CSSProperties}
          >
            <div className="flex items-center justify-between">
              <span className="grid size-11 place-items-center rounded-full border-[3px] border-ink bg-paper font-mono text-base font-black">
                0{i + 1}
              </span>
              <span className="hand -rotate-3 text-2xl">Step #{i + 1}</span>
            </div>
            <StepArt art={s.art} qr={qr} />
            <h3 className="font-display mt-1 text-[1.9rem] leading-[0.95]">{s.title}</h3>
            <p className="text-base leading-snug">{s.text}</p>
            <p className="mt-auto border-t-2 border-dashed border-ink/40 pt-2.5 font-mono text-[0.7rem] font-bold uppercase">{FOOT[i]}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}
