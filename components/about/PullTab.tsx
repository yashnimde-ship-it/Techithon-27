"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import gsap from "gsap";

const ITEMS = [
  { href: "/", label: "Home" },
  { href: "/about", label: "About" },
  { href: "/events", label: "Events" },
  { href: "/archive", label: "Archive" },
  { href: "/jukebox", label: "Jukebox" },
  { href: "/archive/upload", label: "Upload" },
  { href: "/wrapped", label: "Wrapped" },
  { href: "/volunteer", label: "Volunteer" },
  { href: "/register", label: "Register" },
];

// Reference px (1354-wide grid) → px at the current width
const u = () => (typeof window === "undefined" ? 1 : window.innerWidth / 1354);

/**
 * Site-wide "PULL ME" paper tag (reference: sweet-tape.com menu, timings sampled frame by frame).
 * Open: sheet drops, overshoots ~48 ref-px, springs back; then the words' letters rise in random order.
 * Close: short hold, the sheet is tugged down ~48 ref-px, then snaps up out of view.
 * Items: on hover (or tap) the word pops up smoothly and the round arrow spins with a bounce.
 */
export function PullTab() {
  const [open, setOpen] = useState(false);
  const [tapped, setTapped] = useState<string | null>(null);
  const rig = useRef<HTMLDivElement>(null);
  const sheet = useRef<HTMLDivElement>(null);
  const tl = useRef<gsap.core.Timeline | null>(null);
  const router = useRouter();
  const reduce = useRef(false);
  const openRef = useRef(false);

  // Start closed (sheet above the viewport) and let the tab slide in on load.
  useEffect(() => {
    reduce.current = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const r = rig.current;
    const s = sheet.current;
    if (!r || !s) return;
    const place = () => {
      gsap.set(r, { y: -s.offsetHeight });
    };
    place();
    // fromTo (not from): React dev runs effects twice, and a second `from` would start and end off-screen
    const arrive = reduce.current
      ? null
      : gsap.fromTo(r.querySelector("[data-tab]"), { yPercent: -115 }, { yPercent: 0, duration: 0.9, ease: "power3.out", delay: 1.2 });
    // Keep the closed sheet exactly one sheet-height up, even if fonts/layout change its height later
    const ro = new ResizeObserver(() => {
      if (!openRef.current && !tl.current?.isActive()) place();
    });
    ro.observe(s);
    document.fonts?.ready.then(() => {
      if (!openRef.current) place();
    });
    return () => {
      ro.disconnect();
      arrive?.kill();
      gsap.set(r.querySelector("[data-tab]"), { yPercent: 0 });
    };
  }, []);

  const animate = useCallback((to: boolean) => {
    const r = rig.current;
    const s = sheet.current;
    if (!r || !s) return;
    tl.current?.kill();
    const H = s.offsetHeight;
    const dip = 48 * u();
    const chars = s.querySelectorAll("[data-ch]");
    if (reduce.current) {
      gsap.set(r, { y: to ? 0 : -H });
      gsap.set(chars, { yPercent: 0 });
      return;
    }
    const t = gsap.timeline();
    if (to) {
      t.set(chars, { yPercent: 105 })
        .to(r, { y: dip, duration: 0.39, ease: "power2.out" })
        .to(r, { y: 0, duration: 0.3, ease: "sine.inOut" })
        .to(chars, { yPercent: 0, duration: 0.5, ease: "power3.out", stagger: { each: 0.018, from: "random" } }, 0.58);
    } else {
      t.to(r, { y: dip, duration: 0.26, ease: "sine.in", delay: 0.14 }).to(r, { y: -H, duration: 0.4, ease: "power3.out" });
    }
    tl.current = t;
  }, []);

  const toggle = useCallback(
    (to?: boolean) => {
      const next = to ?? !openRef.current;
      if (next === openRef.current) return;
      openRef.current = next;
      setOpen(next);
      animate(next);
    },
    [animate],
  );

  // Esc and outside-click close
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && toggle(false);
    const onDown = (e: PointerEvent) => !rig.current?.contains(e.target as Node) && toggle(false);
    window.addEventListener("keydown", onKey);
    window.addEventListener("pointerdown", onDown);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("pointerdown", onDown);
    };
  }, [open, toggle]);

  // Tap effect: show the thumbnail pop + arrow spin for a beat, then close and navigate
  const go = (e: React.MouseEvent, href: string) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey) return;
    e.preventDefault();
    setTapped(href);
    window.setTimeout(() => {
      toggle(false);
      setTapped(null);
      router.push(href);
    }, reduce.current ? 0 : 380);
  };

  return (
    <div
      ref={rig}
      data-pulltab
      // the rig is wider than the tag: let clicks pass through it, so it never blocks buttons underneath
      className="pointer-events-none fixed top-0 z-[450]"
      style={{
        right: "max(0.75rem, 1.4vw)",
        width: "min(calc(100vw - 1.5rem), max(19rem, 31vw))",
        transform: "translateY(calc(-100% + max(4.2rem, 6.08vw)))", // closed before JS runs
      }}
    >
      {/* Sheet */}
      <div
        ref={sheet}
        id="pull-menu"
        aria-hidden={!open}
        className={`paper-tex relative overflow-y-auto overscroll-contain bg-paper text-grape ${open ? "pointer-events-auto" : ""}`}
        style={{ maxHeight: "100svh", padding: "max(0.75rem,1.4vw) max(0.9rem,1.4vw) max(0.4rem,0.5vw) max(0.75rem,1vw)", borderBottomLeftRadius: "max(1rem,1.4vw)", borderBottomRightRadius: "max(1rem,1.4vw)" }}
      >
        <ul>
          {ITEMS.map((it) => (
            <li key={it.href}>
              <span aria-hidden="true" className="block border-t-[3px] border-dotted border-grape" />
              <Link
                href={it.href}
                tabIndex={open ? 0 : -1}
                onClick={(e) => go(e, it.href)}
                data-on={tapped === it.href || undefined}
                className="group/item relative flex items-end"
                style={{ height: "max(2.7rem, min(6.6vw, 8.6svh))" }}
              >
                {/* Smooth pop: the word lifts and grows from its bottom-left, with a soft spring */}
                <span
                  className="font-condensed flex origin-bottom-left transition-transform duration-500 ease-[cubic-bezier(0.22,1.3,0.36,1)] will-change-transform group-hover/item:-translate-y-[0.35vw] group-hover/item:scale-[1.1] group-focus-visible/item:-translate-y-[0.35vw] group-focus-visible/item:scale-[1.1] group-data-[on]/item:-translate-y-[0.35vw] group-data-[on]/item:scale-[1.1]"
                  style={{ fontSize: "max(1.8rem, min(4.167vw, 5.5svh))", lineHeight: 1, letterSpacing: "-0.03em", paddingBottom: "0.08em" }}
                >
                  {[...it.label].map((c, k) => (
                    <span key={k} className="block overflow-hidden" style={{ margin: "-0.1em -0.06em 0", padding: "0.1em 0.06em 0" }}>
                      <span data-ch className="block">
                        {c}
                      </span>
                    </span>
                  ))}
                </span>
                <span
                  aria-hidden="true"
                  className="absolute right-0 grid place-items-center rounded-full bg-sun"
                  style={{ top: "max(0.6rem,1vw)", width: "max(1.5rem,1.7vw)", height: "max(1.5rem,1.7vw)" }}
                >
                  <svg viewBox="0 0 10 10" className="w-[max(0.5rem,0.56vw)] -rotate-45 transition-transform duration-[400ms] ease-[cubic-bezier(0.34,1.56,0.64,1)] group-hover/item:rotate-0 group-data-[on]/item:rotate-0">
                    <path d="M1 5 H9 M5.5 1.5 L9 5 L5.5 8.5" stroke="var(--ink)" strokeWidth="1.6" fill="none" strokeLinecap="round" />
                  </svg>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>

      {/* Tab hanging off the sheet's bottom-right */}
      <button
        type="button"
        data-tab
        onClick={() => toggle()}
        aria-expanded={open}
        aria-controls="pull-menu"
        aria-label={open ? "Close menu" : "Open menu"}
        className="tag-zig font-condensed pointer-events-auto relative ml-auto flex cursor-pointer flex-col items-center bg-paper text-grape before:absolute before:inset-x-0 before:bottom-full before:h-[150%] before:bg-paper"
        style={{ width: "max(5.25rem, 9.3vw)", height: "max(4.2rem, 6.08vw)", fontSize: "max(13px, 1.389vw)", paddingTop: "max(1.4rem, 2.5vw)" }}
      >
        <span aria-hidden="true" className="absolute border-t-[3px] border-dotted border-grape" style={{ top: "max(0.9rem, 1.667vw)", left: "max(0.4rem,0.556vw)", right: "max(0.4rem,0.556vw)" }} />
        Pull me
      </button>
    </div>
  );
}
