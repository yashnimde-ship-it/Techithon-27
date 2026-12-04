# 02 — Design System: "Fest Pop"

> One visual language for **every** page: homepage, Archive, Jukebox, events, registration, games, Wrapped, admin.
> If a new component doesn't use these tokens, it's wrong.
> Replaced "Riso Archive" on 4 Dec 2026 (D-012) after the team chose the homepage reference's loud, playful direction.

## The idea

A tech fest that feels like a party flyer: **flat, saturated colour fields, soft organic blobs, chunky type, pill buttons and handwritten side-notes**, with things flying, fanning and dropping as you scroll. The homepage reference (a book-club site) guides layout and motion only: no copied assets, illustrations, fonts, logo or copy.

## Colour (flat only, no gradients)

| Token | Hex | Use |
|---|---|---|
| `--paper` | `#FFFBF2` | Page background (warm white) |
| `--paper-dark` | `#F4EDE0` | Inputs, image placeholders |
| `--ink` | `#17131C` | Text, ink pills |
| `--muted` | `#6F6877` | Secondary text |
| `--sun` | `#FFC93C` | Hero, mobile menu, pill hover |
| `--butter` | `#FFE59A` | Default pill, light blob layer |
| `--tangerine` | `#FF8A1F` | **CTA** (Register), deep blob layer |
| `--pink` | `#FF2E8B` | Accent (`--signal`), hot section |
| `--blush` | `#FFD8EF` | Soft section background |
| `--grape` | `#5A3DF2` | Handwritten notes, tags |
| `--lilac` | `#B8A6FF` | Tags, cards |
| `--sky` | `#7EE6EF` | Section background, tags |
| `--mint` | `#3FD394` | Tags, success |
| `--cherry` | `#D7193F` | Tags, errors |

Rules:
- Each section owns **one** background colour; cards inside use 2–3 others.
- Ink text on every colour above (all pass AA for large text; body text stays on paper, butter, sun, blush or sky).
- **No gradients, no drop shadows.** Exception: the Jukebox disc shimmer (D-010).

## Typography

| Role | Font | Style |
|---|---|---|
| Display | **Archivo** (variable) | weight 900, width 112 %, tracking −0.045em, line-height 0.88, sentence case (`.font-display`) |
| UI / body | Archivo | 400–650 (`.mono-label` = UI label, 650) |
| Metadata | **JetBrains Mono** | numbers, dates, counters (`.mono-sm`) |
| Side-notes | **Caveat** (variable, OFL) | handwritten grape notes (`.hand`) |

All self-hosted in `app/fonts/` (D-006).

Scale: `--text-hero clamp(3.25rem, 10.5vw, 10rem)`, `--text-h1 clamp(2.5rem, 7vw, 6rem)`, `--text-h2 clamp(1.75rem, 4vw, 3rem)`.

## Shape

| Element | Spec |
|---|---|
| Pills | `border-radius: 9999px`, height 40 px (48 px for primary CTAs), padding 0 16 px, weight 650 |
| Section cards | `--radius-card` 2.75 rem, inset 8–16 px from the viewport edge |
| Tiles / photos / event cards | `--radius-tile` 1.25 rem |
| Blobs | Hand-drawn SVG paths (`components/home/Blobs.tsx`), flat fills, 2–3 layers per section |

## Components

| Component | Spec |
|---|---|
| `Pill` / `BracketLink` / `BracketButton` | `.pill` (butter) · `.pill--cta` (tangerine → pink on hover) · `.pill--ink` · `.pill--paper`. Active/pressed = ink |
| `Nav` | Paper wordmark pill (left), pill links (centre, desktop), page slot + **Register →** CTA (right); mobile: `Menu` → sun sheet with big display links |
| Tag | Tiny pill in a palette colour on cards: `Coding`, `Robotics`… |
| Event card | Rounded tile in a palette colour, poster/art on top, tags, display title, 2-line blurb; slight random tilt |
| Note | `.hand` text in grape, rotated −4°…4°, beside headings |

## Motion

| Token | Value | Use |
|---|---|---|
| `--ease-out` | `cubic-bezier(0.16, 1, 0.3, 1)` | Entrances |
| `--ease-bounce` | `cubic-bezier(0.34, 1.56, 0.64, 1)` | Pills/tags landing |
| Lenis | lerp 0.1 | Smooth scroll (wired to GSAP ScrollTrigger) |

Homepage patterns (GSAP ScrollTrigger): hero objects fly/rotate on scroll; event cards drift in a tilted row; "How it works" cards fan out from a stack; big word list reveals line by line; feature pills drop in and bounce; section cards scale up slightly as they enter.
**`prefers-reduced-motion`:** no scroll-linked transforms, everything static and visible.

## CSS tokens

See the top of `app/globals.css` (`:root` and `@theme inline`). Tailwind exposes every colour as `bg-sun`, `text-grape`, etc.
