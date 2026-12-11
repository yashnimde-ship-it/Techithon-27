# CLAUDE.md — context for AI coding agents

You are working on the **TECHITHON'27 fest website** for a college website competition at Atharva University, Mumbai (presentation: **11 Dec 2026**).

## Read before writing code

1. `docs/00-FINAL-GOAL.md` — what we're building and how it's judged
2. `docs/01-ARCHITECTURE.md` — stack, data model, flows, folder structure
3. `docs/02-DESIGN-SYSTEM.md` — **every UI change must use these tokens**
4. The feature spec for what you're touching (`docs/03-ARCHIVE-SPEC.md`, `docs/06-JUKEBOX-SPEC.md`, `docs/07-WRAPPED-SPEC.md`)
5. `docs/04-ROADMAP.md` — what today's tasks are
6. `docs/05-DECISIONS.md` — don't reverse a decision without adding a new entry

## Rules

- Stack: Next.js App Router + TypeScript, Tailwind v4, GSAP, Lenis, Supabase. Don't add libraries without a reason in `05-DECISIONS.md`.
- Fonts: Archivo, JetBrains Mono, Caveat (notes) only. Colours: the "Fest Pop" tokens in `02-DESIGN-SYSTEM.md` only. Rounded pills/cards are the norm; no shadows, no gradients (disc shimmer excepted).
- `SUPABASE_SERVICE_ROLE_KEY` is used **only** in server code: `app/api/**` route handlers, the admin server page (`app/admin/**/page.tsx`, after the allowlist check), `lib/pass/load.ts` (one pass by its secret token, D-017), `lib/wrapped/device.ts` (one browser's own rows by its device-cookie hash, D-023), `lib/scan/auth.ts` (the signed-in user's own volunteer row, D-031) and `lib/supabase/admin.ts` (which imports `server-only`). Never in a client component.
- RLS on every table. Browser never writes to the DB directly.
- Mobile-first: check 360 px width for every component.
- Respect `prefers-reduced-motion`.
- Inspiration sites guide interactions only; never copy their assets, fonts, text or artwork.
- After each feature, fill in the acceptance checklist in its spec doc.
