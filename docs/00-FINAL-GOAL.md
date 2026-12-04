# 00 — Final Goal

> Read this first. Every decision in this repo serves this page.

## The competition

**TECHITHON'27 Website Development Competition** — 50th Project Friday, Atharva University, Mumbai.

| Item | Detail |
|---|---|
| Registration | 3 – 9 Dec 2026 (done ✅) |
| Final presentation | **Fri 11 Dec 2026** — live demo of the completed website |
| Prize | ₹5,000 for the best website |
| Contact | Snigdha Raut (TECHITHON'27 committee) |

### Required by the brief

1. A classy, attractive **homepage** — *special focus on the front page*
2. A **fully functional fest registration system**
3. **Games and interactive activities**
4. **Technical events, competitions and their details**
5. **Creative promotion** of Atharva University and TECHITHON'27

## What "winning" looks like

A judge opens the link **on their own phone**, and within 60 seconds they:

1. See a homepage that doesn't look like a template
2. Upload a photo to **The Archive** (our photo wall) and watch it appear after approval
3. Register for an event and get a **QR ticket** by email
4. Play a game and see their name on a leaderboard
5. Never hit a broken page, a layout bug or a slow load

## Build order

| # | Feature | Why this order |
|---|---|---|
| 1 | **The Archive — photo art gallery** (`/archive`) | Sets the design system; the interactive activity is the most memorable part of the demo |
| 2 | Homepage | Reuses Archive components (grid tiles, mono labels, grain) |
| 3 | Events + data model | Needed before registration |
| 4 | Registration + QR + admin | Brief requires "fully functional" |
| 5 | Games + leaderboard | Shares Archive's upload/realtime patterns |
| 6 | University promo, mobile pass, performance, rehearsal | Polish |

## Non-negotiables

- **₹0 running cost.** Everything stays on free tiers (Supabase, Vercel, Resend).
- **One design language** across every page — see `02-DESIGN-SYSTEM.md`.
- **Mobile-first.** Test at 360 px before calling anything done.
- **Nothing user-uploaded goes public without admin approval.**
- **DPDPA-aware:** explicit consent checkboxes, delete on request, no unnecessary personal data.
- **Original code and branding.** Inspiration sites inform *interactions*, never copied assets, fonts or artwork.

## Judge questions to pre-empt

| Question | Our answer (must be demonstrable) |
|---|---|
| "Does registration really work?" | Judge registers live on their phone; admin dashboard updates in real time |
| "What if someone uploads something bad?" | Moderation queue — nothing is public until approved |
| "Is this a template / copied?" | Git history shows the build; custom design system documented in repo |
| "How's it on mobile?" | Built mobile-first; demo from a phone |
| "What does it cost to run?" | ₹0 — free tiers, limits documented in `01-ARCHITECTURE.md` |
| "What about student data privacy?" | Consent + minimal data + delete flow (DPDPA) |
