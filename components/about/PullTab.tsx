"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import gsap from "gsap";
import { EventDisc } from "./EventDisc";

const ITEMS = [
  { href: "/", label: "Home", disc: { name: "Hack 24", tag: "Hackathon", ring: "var(--sun)", face: "var(--butter)" } },
  { href: "/about", label: "About", disc: { name: "Design Duel", tag: "Design", ring: "var(--lilac)", face: "var(--paper)" } },
  { href: "/#events", label: "Events", disc: { name: "Code Sprint", tag: "Coding", ring: "var(--sky)", face: "var(--paper)" } },
  { href: "/archive", label: "Archive", disc: { name: "Robo Race", tag: "Robotics", ring: "var(--mint)", face: "var(--paper)" } },
  { href: "/jukebox", label: "Jukebox", disc: { name: "Gaming Arena", tag: "Games", ring: "var(--pink)", face: "var(--blush)" } },
  { href: "/archive/upload", label: "Upload", disc: { name: "Tech Quiz", tag: "Quiz", ring: "var(--tangerine)", face: "var(--paper)" } },
  { href: "/#register", label: "Register", disc: { name: "Hack 24", tag: "Hackathon", ring: "var(--grape)", face: "var(--sun)" } },
];

// Reference px (1354-wide grid) → px at the current width
const u = () => (typeof window === "undefined" ? 1 : window.innerWidth / 1354);

/**
 * Site-wide "PULL ME" paper tag (reference: sweet-tape.com menu, timings sampled frame by frame).
 * Open: sheet drops, overshoots ~48 ref-px, springs back; then the words' letters rise in random order.
 * Close: short hold, the sheet is tugged down ~48 ref-px, then snaps up out of view.
 * Items: on hover (or tap) a tilted disc thumbnail slides open and the round arrow spins with a bounce.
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
      className="fixed top-0 z-[450]"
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
        className="paper-tex relative bg-paper text-grape"
        style={{ padding: "max(0.75rem,1.4vw) max(0.9rem,1.4vw) max(0.4rem,0.5vw) max(0.75rem,1vw)", borderBottomLeftRadius: "max(1rem,1.4vw)", borderBottomRightRadius: "max(1rem,1.4vw)" }}
      >
        <ul>
          {ITEMS.map((it, i) => (
            <li key={it.href}>
              <span aria-hidden="true" className="block border-t-[3px] border-dotted border-grape" />
              <Link
                href={it.href}
                tabIndex={open ? 0 : -1}
                onClick={(e) => go(e, it.href)}
                data-on={tapped === it.href || undefined}
                className="group/item relative flex items-end"
                style={{ height: "max(3.4rem, 6.6vw)" }}
              >
                {/* Thumbnail slides open (0 → full width), then the disc pops */}
                <span
                  aria-hidden="true"
                  className="relative block w-0 shrink-0 overflow-visible transition-[width,margin] delay-300 duration-[220ms] ease-[cubic-bezier(0.16,0.84,0.3,1)] group-hover/item:mr-[0.85vw] group-hover/item:w-[max(3rem,5.4vw)] group-hover/item:delay-0 group-focus-visible/item:mr-[0.85vw] group-focus-visible/item:w-[max(3rem,5.4vw)] group-data-[on]/item:mr-[0.85vw] group-data-[on]/item:w-[max(3rem,5.4vw)]"
                  style={{ height: "max(3rem,5.4vw)", top: "calc(max(0.3rem,0.55vw) * -1)", rotate: "-5deg" }}
                >
                  <span className="absolute inset-y-0 left-0 block w-[max(3rem,5.4vw)] scale-0 transition-transform duration-300 ease-[var(--ease-bounce)] group-hover/item:scale-100 group-hover/item:delay-100 group-focus-visible/item:scale-100 group-data-[on]/item:scale-100">
                    <EventDisc id={`menu-${i}`} {...it.disc} className="size-full" />
                  </span>
                </span>
                <span
                  className="font-condensed flex"
                  style={{ fontSize: "max(2.1rem, 4.167vw)", lineHeight: 1, letterSpacing: "-0.03em", paddingBottom: "0.08em" }}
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
        className="tag-zig font-condensed relative ml-auto flex cursor-pointer flex-col items-center bg-paper text-grape before:absolute before:inset-x-0 before:bottom-full before:h-[150%] before:bg-paper"
        style={{ width: "max(5.25rem, 9.3vw)", height: "max(4.2rem, 6.08vw)", fontSize: "max(13px, 1.389vw)", paddingTop: "max(1.4rem, 2.5vw)" }}
      >
        <span aria-hidden="true" className="absolute border-t-[3px] border-dotted border-grape" style={{ top: "max(0.9rem, 1.667vw)", left: "max(0.4rem,0.556vw)", right: "max(0.4rem,0.556vw)" }} />
        Pull me
      </button>
    </div>
  );
}
