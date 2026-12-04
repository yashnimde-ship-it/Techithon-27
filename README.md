# TECHITHON'27

Our entry for the TECHITHON'27 website development competition (50th Project Friday), Atharva University, Mumbai.

**Presentation:** 11 Dec 2026 · **Stack:** Next.js · Tailwind · GSAP · Lenis · Supabase · Vercel

## Docs

| File | What's inside |
|---|---|
| [`docs/00-FINAL-GOAL.md`](docs/00-FINAL-GOAL.md) | Brief, success criteria, build order, judge Q&A |
| [`docs/01-ARCHITECTURE.md`](docs/01-ARCHITECTURE.md) | Tech stack, system diagram, data model, folder structure |
| [`docs/02-DESIGN-SYSTEM.md`](docs/02-DESIGN-SYSTEM.md) | "Riso Archive" — fonts, colours, art style, components, motion |
| [`docs/03-ARCHIVE-SPEC.md`](docs/03-ARCHIVE-SPEC.md) | Photo art gallery: Grid / List / Gallery, upload, moderation |
| [`docs/04-ROADMAP.md`](docs/04-ROADMAP.md) | Day-by-day plan to 11 Dec + demo script |
| [`docs/05-DECISIONS.md`](docs/05-DECISIONS.md) | Why we chose what we chose |
| [`docs/06-JUKEBOX-SPEC.md`](docs/06-JUKEBOX-SPEC.md) | Fest Jukebox: song discs (iTunes search + Spotify links), voting |
| [`docs/07-WRAPPED-SPEC.md`](docs/07-WRAPPED-SPEC.md) | TECHITHON'27 Wrapped: personal story (events, hours, photos, discs, fest twin, share card) |
| [`CLAUDE.md`](CLAUDE.md) | Rules for AI coding agents |

## Run locally

```bash
npm install
npm run dev          # http://localhost:3000 — runs in demo mode with seeded posters
```

### Connect Supabase (turns on uploads, moderation, realtime)

1. Create a project at supabase.com, region **South Asia (Mumbai)**.
2. **SQL Editor** → paste and run `supabase/migrations/20261204000000_archive.sql`.
3. **Authentication → URL Configuration**: Site URL = your Vercel URL; add `http://localhost:3000/auth/callback` and `https://<your-vercel-url>/auth/callback` to Redirect URLs.
4. `cp .env.example .env.local` and fill in URL, anon key, service role key (Project Settings → API) and `ADMIN_EMAILS` (comma-separated organiser emails).
5. Restart `npm run dev`. Upload at `/archive/upload`, approve at `/admin/archive`.

On Vercel, add the same four env vars under Project → Settings → Environment Variables.

## Routes

| Route | What |
|---|---|
| `/archive` | The Archive: `?view=grid` (drag), `list`, `gallery` |
| `/archive/[number]` | Single entry |
| `/archive/upload` | Upload form (mobile-first) |
| `/admin/archive` | Moderation (magic link, allowlisted emails) |
