"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Badge } from "@/components/home/Badge";

/** Paper-textured sun hero: "WE'RE [badge] HERE TO" + giant condensed "BUILD WITH YOU", then a purple arch rises. */
export function AboutHero() {
  const root = useRef<HTMLElement>(null);
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    gsap.registerPlugin(ScrollTrigger);
    const mm = gsap.matchMedia(el);
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      gsap.from("[data-big] .ch-in", { yPercent: 105, duration: 0.9, ease: "power4.out", stagger: { each: 0.035, from: "random" }, delay: 1.1 });
      gsap.from("[data-top]", { y: 30, opacity: 0, duration: 0.7, ease: "power3.out", delay: 1 });
      gsap.to("[data-big]", { yPercent: 18, ease: "none", scrollTrigger: { trigger: el, start: "top top", end: "bottom top", scrub: true } });
      gsap.fromTo("[data-arch]", { yPercent: 10 }, { yPercent: -12, ease: "none", scrollTrigger: { trigger: el, start: "top top", end: "bottom top", scrub: true } });
    });
    return () => mm.revert();
  }, []);

  const line = (t: string) =>
    [...t].map((c, i) => (
      <span key={i} className="ch overflow-hidden align-bottom">
        <span className="ch-in ch">{c === " " ? " " : c}</span>
      </span>
    ));

  return (
    <section ref={root} className="paper-tex relative min-h-[100svh] overflow-hidden bg-sun pt-24 md:pt-28">
      <p data-top className="font-condensed absolute top-24 left-6 hidden max-w-[12rem] text-lg leading-tight text-grape md:block">
        Built by students of
        <br />
        Atharva University
      </p>
      <div className="flex flex-col items-center pt-16 text-grape md:pt-10">
        <p data-top className="font-condensed flex items-center gap-3 text-[clamp(1.6rem,4vw,3rem)] md:gap-5">
          We&apos;re <Badge className="size-[clamp(3.5rem,9vw,7rem)] -rotate-6" /> here to
        </p>
        <h1 data-big aria-label="Build with you" className="font-condensed text-center text-[clamp(5.5rem,24vw,22rem)] leading-[0.8]">
          <span aria-hidden="true" className="block">{line("Build")}</span>
          <span aria-hidden="true" className="block">{line("with you")}</span>
        </h1>
      </div>
      <div
        data-arch
        aria-hidden="true"
        className="absolute top-[78%] left-1/2 h-[120vw] w-[220vw] -translate-x-1/2 rounded-[50%] bg-grape md:top-[74%] md:h-[90vw] md:w-[160vw]"
      />
    </section>
  );
}
