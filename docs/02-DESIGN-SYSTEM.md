# 02 — Design System: "Riso Archive"

> One visual language for **every** page: homepage, Archive, events, registration, games, admin.
> If a new component doesn't use these tokens, it's wrong.

## The idea

A tech fest presented like a **printed archive**: off-white paper, black ink, one loud signal colour, risograph-style grain and halftone, and monospace labels that make everything look catalogued (`#023`, `[ EVENTS ]`, `11.12.26`).

- From the inspiration site (197 Historias Ilustradas) we take: white space, monospace bracket navigation, numbered items, three ways to browse one collection.
- What we add: a TECHITHON voice — huge, wide display type and a signal-orange accent.
- **Consistency trick:** student photos come in every colour and quality. We show them in a **duotone (ink + paper)** treatment by default, and reveal **full colour on hover / open**. So 200 random phone photos look like one curated series, the same way the inspiration site's illustrations do.

## Typography

Two families only, both free on Google Fonts, loaded with `next/font/google`.

| Role | Font | Usage |
|---|---|---|
| Display | **Archivo** (variable, use `wdth` 125 + weight 800–900) | TECHITHON wordmark, page titles, big numbers |
| Body | **Archivo** (normal width, 400–500) | Paragraphs, descriptions |
| Mono / UI | **JetBrains Mono** (400–500) | Nav, labels, numbers, buttons, metadata, forms |

### Type scale (fluid)

| Token | Size | Font | Use |
|---|---|---|---|
| `--text-hero` | `clamp(3.5rem, 14vw, 13rem)` | Archivo Expanded 900, `letter-spacing: -0.04em`, uppercase | TECHITHON'27 |
| `--text-h1` | `clamp(2.25rem, 6vw, 4.5rem)` | Archivo Expanded 800 | Page titles |
| `--text-h2` | `clamp(1.5rem, 3vw, 2.25rem)` | Archivo 700 | Section titles |
| `--text-body` | `1rem` / 1.6 | Archivo 400 | Paragraphs |
| `--text-mono` | `0.75rem` / 1.4, `letter-spacing: 0.04em`, uppercase | JetBrains Mono 500 | Labels, nav |
| `--text-mono-sm` | `0.6875rem` | JetBrains Mono | Tile captions |

Rules:
- Labels and nav are **always uppercase mono**.
- Numbers are **always mono and zero-padded**: `#007`, not `#7`.
- Never more than one display-size heading per screen.

## Colour

| Token | Hex | Use |
|---|---|---|
| `--paper` | `#F3F0E8` | Page background (warm off-white, not pure white) |
| `--ink` | `#111111` | Text, lines, duotone dark |
| `--signal` | `#FF4A1C` | The one accent: active states, CTAs, hover bars, live dots |
| `--muted` | `#8A867D` | Secondary text, disabled |
| `--line` | `#11111122` | Hairline borders and grid lines |
| `--paper-dark` | `#E7E2D6` | Card / input backgrounds |

Rules:
- Signal orange covers **≤ 5 % of any screen**. It's punctuation, not paint.
- No gradients. No drop shadows. Depth comes from overlap, grain and motion.
- Hover state for list rows = **ink bar with paper text** (inverted), exactly like a printer's highlight.
- Check contrast: ink on paper passes AA. Signal on paper is for **large text and accents only**, never small body text.

## Art style

| Element | Treatment |
|---|---|
| Grain | A fixed full-screen SVG noise overlay at ~6–8 % opacity, `pointer-events: none`, on every page |
| Photos (default) | Duotone: `filter: grayscale(1) contrast(1.15)` plus an ink multiply layer on paper |
| Photos (hover/open) | Fade to full colour over 400 ms |
| Halftone | Dot pattern (CSS `radial-gradient`) for section backgrounds and the hero, used sparingly |
| Icons | None, or simple 1.5 px line icons in ink. Prefer text labels in brackets: `[ UPLOAD ]` |
| Illustrations | No stock illustrations. Use typography, photos and halftone shapes only |
| Borders | 1 px `--line` hairlines; tiles have no rounded corners (`border-radius: 0`) |
| Event posters (later) | Same duotone + one signal-orange shape; title in Archivo Expanded |

## Components

| Component | Spec |
|---|---|
| `BracketLink` | `[ GRID ]` in mono. Active = underlined + ink. Hover = signal colour |
| `MonoLabel` | `#023 · YASH · ROBO RACE`; dot separator `·` |
| `Button` | Mono uppercase, 1 px ink border, no radius, 44 px min height. Primary = ink fill / paper text; hover = signal fill |
| `Field` | Paper-dark background, 1 px line border, mono label above, 16 px input text (stops iOS zoom) |
| `Tile` | Image (duotone) + mono caption above-left: `023.  Yash Nimde` |
| `LiveDot` | 8 px signal circle pulsing, next to "LIVE" for realtime areas |
| `Nav` | Top bar: wordmark left, bracket links centre, `[ REGISTER ]` right; mono everywhere |

## Spacing & layout

- 4 px base: `4, 8, 12, 16, 24, 32, 48, 64, 96, 128`.
- Page gutter: `16 px` mobile, `32 px` tablet, `48 px` desktop.
- 12-column grid on desktop, 4 on mobile.
- Tap targets ≥ 44 × 44 px.

## Motion

| Token | Value | Use |
|---|---|---|
| `--ease-out` | `cubic-bezier(0.16, 1, 0.3, 1)` | Everything entering |
| `--dur-fast` | 200 ms | Hover, colour |
| `--dur-base` | 400 ms | Reveal, duotone → colour |
| `--dur-slow` | 800 ms | Page intros |

- Grid intro: tiles scale from 0.8 + fade, staggered **outward from the centre**.
- List hover preview follows the cursor with GSAP `quickTo` (lag ≈ 0.15 s).
- Gallery: each full-screen image reveals with a `clip-path` wipe.
- **Respect `prefers-reduced-motion`:** disable stagger, Lenis and wipes; keep fades.

## CSS tokens (drop into `styles/globals.css`)

```css
:root {
  --paper: #F3F0E8;
  --paper-dark: #E7E2D6;
  --ink: #111111;
  --signal: #FF4A1C;
  --muted: #8A867D;
  --line: #11111122;

  --ease-out: cubic-bezier(0.16, 1, 0.3, 1);
  --dur-fast: 200ms;
  --dur-base: 400ms;
  --dur-slow: 800ms;
}

.duotone { filter: grayscale(1) contrast(1.15); transition: filter var(--dur-base) var(--ease-out); }
.duotone:hover, .duotone[data-active="true"] { filter: none; }
```
