"use client";

import { useEffect, useRef } from "react";

/** Handwritten side-note that "writes itself" line by line when it scrolls into view. Lines split on "|". */
export function HandNote({ text, className = "" }: { text: string; className?: string }) {
  const ref = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          el.classList.add("is-written");
          io.disconnect();
        }
      },
      { threshold: 0.6 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const lines = text.split("|");
  return (
    <p ref={ref} className={`hand pointer-events-none ${className}`} aria-label={lines.join(" ")}>
      {lines.map((l, i) => (
        <span key={i} aria-hidden="true" className="hand-line" style={{ transitionDelay: `${i * 0.7}s` }}>
          {l}
        </span>
      ))}
    </p>
  );
}
