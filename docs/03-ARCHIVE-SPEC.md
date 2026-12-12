# 03 — Feature Spec: The Archive (photo art gallery)

**Route:** `/archive` · **Build priority:** #1

Fest-goers take photos at TECHITHON'27, upload them, and after admin approval they become numbered entries in a living archive. You can browse it three ways. Interaction patterns are inspired by 197historiasilustradas.com; all code, content and styling are our own.

## Pages

| Route | Purpose |
|---|---|
| `/archive` | Browse: `[ GRID ] [ LIST ] [ GALLERY ]` switcher (`?view=grid\|list\|gallery`, default `grid`) |
| `/archive/upload` | Mobile-first upload form |
| `/archive/[number]` | Single photo: full colour, caption, uploader, event, prev/next |
| `/admin/archive` | Moderation queue (protected) |

## View 1: GRID (draggable canvas)

- An endless canvas you can **drag in any direction** (mouse + touch), with inertia.
- Tiles sit on a staggered grid: odd columns offset vertically; varied gaps for a "pinned on a wall" rhythm.
- **Infinite:** tile positions wrap with modulo, so dragging never hits an edge. With few photos, the set repeats.
- **Virtualized:** only render tiles within viewport + one screen of margin.
- Each tile: mono caption `023.  Yash Nimde` above the image; photo in its original colours (D-008); hover = name turns signal orange.
- **Intro:** tiles appear outward from the centre (GSAP stagger, `from: "center"`).
- Click (not drag; movement < 5 px) opens `/archive/[number]`.
- Controls (top-left, mono): `FILTERS [+]` (by event), `SEARCH` (by name/caption).
- Implementation: input moves a *target*; each frame the wall eases toward it (lerp 0.085, frame-rate independent) and momentum decays on the target. One `transform: translate3d()` on a wrapper, updated in `requestAnimationFrame`. Pointer events with `setPointerCapture`. No canvas/WebGL needed.

## View 2: LIST

- Centred list of `#023  YASH NIMDE — ROBO RACE` in mono.
- **Hover a row:** row becomes an **ink bar with paper text**; that photo's thumbnail floats beside the cursor (`gsap.quickTo` on x/y).
- On touch devices there's no hover: tapping opens the photo directly, and thumbnails show inline at the left of each row.
- Sorted newest-first; same filters/search as Grid.

## View 3: GALLERY

- Full-screen photos stacked like a deck; **no page scroll**. Wheel, trackpad, touch drag and arrow / PageUp / PageDown keys move a target, and the stack eases toward it every frame (lerp 0.085), so motion feels weighted.
- The next photo slides up **over** the current one. Its top edge **bends with scroll speed** (clip-path curve, max 70 px) and flattens when you stop; the outgoing photo drifts at 35% speed (parallax).
- After ~160 ms without input it **snaps** to the nearest photo. Tap/click opens the entry page.
- Bottom-left: `#023 · YASH NIMDE · ROBO RACE · 11.12.26`; bottom-right: `02 / 16`.
- Only 4 panels are mounted at once. Photos show **full colour**.
- Reduced motion: no easing, no bend, instant moves.

## Upload (`/archive/upload`)

Fields:

| Field | Rules |
|---|---|
| Photo | Required; camera or gallery; JPEG/PNG/WebP/HEIC → converted to WebP client-side |
| Your name | Required, 1–40 chars |
| Caption | Optional, ≤ 120 chars |
| Event | Optional dropdown (seeded list until the events table exists) |
| Limit | **3 photos per person** (device cookie, D-011); 4th upload → "You've already uploaded 3 photos" |
| Consent | Required checkbox: *"I took this photo and everyone in it agreed to it being shared on the TECHITHON'27 website."* |

After submit: `"#PENDING — your photo is in the queue. It'll appear in the Archive once approved."` + `[ BACK TO ARCHIVE ]`.

## Moderation (`/admin/archive`)

- Magic-link login; email must be in `ADMIN_EMAILS`.
- Pending queue: thumbnail, name, caption, time. Buttons `[ APPROVE ]` `[ REJECT ]`. Keyboard: `A` / `R`.
- Approved tab with `[ REMOVE ]` (for DPDPA takedown requests).
- Counters: pending / approved / rejected.

## Realtime

- `/archive` subscribes to `photos` changes where `status = 'approved'`.
- A new photo animates in (Grid: near the viewport centre; List: top row flashes the signal colour; Gallery: new first panel), plus a toast: `NEW ENTRY #024 ●`.

## Empty / error states

| State | What shows |
|---|---|
| 0 approved photos | 16 seeded TECHITHON'27 type posters (`public/seed/`) + "Demo posters · be the first to upload" |
| Upload fails | Mono error line in signal colour, keep form data, retry button |
| Rate limited | `SLOW DOWN — TRY AGAIN IN A FEW MINUTES` |
| Offline | Disable submit, show `OFFLINE` |

## Build status (4 Dec 2026)

| Part | Status |
|---|---|
| Grid / List / Gallery views, filters, search, entry page | ✅ Built, checked at 360 px and 1366 px in demo mode |
| Upload page + `/api/archive/upload` (validation, rate limit, compression) | ✅ Built · ⏳ needs live Supabase test |
| Admin magic-link login + moderation + `/api/archive/moderate` | ✅ Built · ⏳ needs live Supabase test |
| Realtime arrival + toast | ✅ Built · ⏳ needs live Supabase test |
| SQL migration (RLS, grants, `approve_photo`, buckets) | ✅ Tested on local Postgres with Supabase role stubs |

## Acceptance checklist

| # | Check | How to verify | ✅ |
|---|---|---|---|
| 1 | Upload works from an Android phone on mobile data | Real device, not DevTools | ☐ |
| 2 | Upload works from an iPhone (HEIC photo) | Real device | ☐ |
| 3 | Pending photo NOT visible publicly | Query `photos` with anon key; try the pending storage URL | ✅ live project, 12 Dec: anon key from the site bundle can't read pending rows, can't insert, can't call `approve_photo`; `submitter_hash` hidden (column grants) |
| 4 | Approve → appears live on an open `/archive` tab within 3 s | Two browsers side by side | ☐ |
| 5 | Grid drag smooth (no jank) with 100 tiles | DevTools Performance, 4× CPU throttle | ☐ |
| 6 | List hover preview follows cursor; tap works on mobile | Desktop + phone | ✅ 12 Dec, live, Playwright: desktop preview follows the cursor (x 527→827 px) and hides off the list; at 360 px the list shows inline thumbnails and a tap opens `/archive/6` |
| 7 | Gallery scroll smooth; wipes fire once | Desktop + phone | ☐ |
| 8 | `prefers-reduced-motion` respected | Emulate in DevTools | ◐ code: smooth scroll (Lenis) off, Grid/List/Gallery each read the preference, 5 reduced-motion CSS blocks. Browser check pending (only 3 live photos, too few to scroll) |
| 9 | Works at 360 px width | DevTools device mode | ✅ (Playwright, demo mode) |
| 10 | Uploads > size cap / wrong type rejected server-side | curl the route directly | ✅ 12 Dec, live, curl: text bytes labelled JPEG → 415, 1.6 MB → 413, GIF → 415; all refused before anything is stored |
| 11 | Lighthouse mobile performance ≥ 85 on `/archive` | Lighthouse | ☐ |

**Still to test by hand (12 Dec):** 1 and 2 on real phones, 4 with two browsers (approve a real upload), 5 and 7 once there are ~100 photos, 11 with PageSpeed Insights (pagespeed.web.dev) on the live `/archive`.
