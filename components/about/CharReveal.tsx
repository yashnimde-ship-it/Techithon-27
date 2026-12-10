"use client";

import { useEffect, useRef, type CSSProperties, type ElementType } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

/**
 * Text that assembles letter by letter as it scrolls in: each letter rises out of its own mask
 * in a random order (reference: kraft-card / "why we exist" headlines).
 */
export function CharReveal({
  text,
  as: Tag = "p",
  className = "",
  scrub = true,
  start = "top 88%",
  end = "top 45%",
  style,
  mark,
  markClassName = "bg-pink text-paper",
}: {
  text: string;
  /** a phrase inside `text` to highlight (whole words; e.g. a name) */
  mark?: string;
  markClassName?: string;
  as?: ElementType;
  className?: string;
  scrub?: boolean;
  start?: string;
  end?: string;
  style?: CSSProperties;
}) {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    gsap.registerPlugin(ScrollTrigger);
    const mm = gsap.matchMedia(el);
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      gsap.from(el.querySelectorAll(".ch-in"), {
        yPercent: 105,
        ease: scrub ? "none" : "power3.out",
        duration: scrub ? undefined : 0.7,
        stagger: { each: scrub ? 0.02 : 0.015, from: "random" },
        scrollTrigger: scrub ? { trigger: el, start, end, scrub: 0.4 } : { trigger: el, start, once: true },
      });
    });
    return () => mm.revert();
  }, [scrub, start, end]);

  const words = text.split(" ");
  // which words fall inside the highlighted phrase (by character position)
  const m0 = mark ? text.indexOf(mark) : -1;
  const m1 = m0 >= 0 && mark ? m0 + mark.length : -1;
  const starts = words.reduce<number[]>((acc, w, i) => [...acc, i === 0 ? 0 : acc[i - 1] + words[i - 1].length + 1], []);
  const marked = words.map((w, i) => m0 >= 0 && starts[i] < m1 && starts[i] + w.length > m0);
  return (
    <Tag ref={ref} className={className} style={style} aria-label={text}>
      {words.map((w, wi) => (
        <span
          key={wi}
          aria-hidden="true"
          className={`inline-block whitespace-nowrap ${marked[wi] ? `${markClassName} px-[0.06em]` : ""}`}
        >
          {[...w].map((c, ci) => (
            <span key={ci} className="ch overflow-hidden pb-[0.04em] align-bottom">
              <span className="ch-in ch">{c}</span>
            </span>
          ))}
          {wi < words.length - 1 && <span className="ch">&nbsp;</span>}
        </span>
      ))}
    </Tag>
  );
}
