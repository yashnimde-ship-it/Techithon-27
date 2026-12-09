# TECHITHON'27

**The official fest website for TECHITHON'27, Atharva University, Mumbai.** It covers event discovery, registration with online payment and emailed QR passes, a live, moderated photo wall, and a crowd-voted fest jukebox, all in a hand-made "Riso Archive" design.

Our entry for the TECHITHON'27 website development competition (50th Project Friday). **Presentation:** 11 Dec 2026.

**Stack:** Next.js · TypeScript · Tailwind CSS · GSAP · Lenis · Supabase · Razorpay · Vercel

---

## Features

| Feature | What it does |
|---|---|
| **Homepage** | Animated hero, a 3D pass, event lineup, crowd favourites, an archive spotlight and the squad, with GSAP motion and Lenis smooth scrolling |
| **Events directory** (`/events`) | Filter technical events and competitions, open event details, add them to a pass, and get warned about schedule clashes. Shows live seat counts, with a waitlist when an event is full |
| **Registration** (`/register`) | Review your pass, pay with **Razorpay**, and receive a **QR pass by email**. The pass page is at `/pass/[token]` |
| **The Archive** (`/archive`) | A fest photo wall in Grid (draggable), List and Gallery views. Students upload photos from their phones; organisers approve them, and approved photos appear **live** for everyone |
| **Fest Jukebox** (`/jukebox`) | Add songs by iTunes search or Spotify link, then vote. Songs show as spinning discs. Audio is never hosted: playback uses official 30-second previews or Spotify embeds |
| **Admin** (`/admin/archive`, `/admin/jukebox`) | Moderation queues, protected by a magic-link login limited to allowlisted organiser emails |
| **About** (`/about`) | The fest story and arenas |

Without Supabase configured, the site runs in **demo mode** with seeded posters. Everything renders; uploads and admin are switched off.

## Tech stack

| Layer | Technology |
|---|---|
| Framework | Next.js 16 (App Router), React 19, TypeScript |
| Styling | Tailwind CSS v4 with design tokens from [`docs/02-DESIGN-SYSTEM.md`](docs/02-DESIGN-SYSTEM.md) |
| Motion | GSAP (+ ScrollTrigger), Lenis smooth scroll |
| Database / storage / realtime | Supabase Postgres (Row Level Security on every table), Supabase Storage, Supabase Realtime |
| Auth | Supabase Auth: email magic link + organiser allowlist |
| Payments | Razorpay (test mode) |
| Email / QR | Nodemailer (Gmail app password), `qrcode` |
| Images | `browser-image-compression`: photos are compressed on the phone before upload |
| Hosting | Vercel |

## Architecture

```
 Phone / laptop ──► Next.js on Vercel
                     ├─ Pages: / · /events · /register · /pass/[token] · /archive · /jukebox · /about · /admin/*
                     └─ Route handlers (server only; the service-role key never reaches the browser)
                          /api/register/checkout     Razorpay order → registration → QR email
                          /api/events/seats|waitlist live capacity
                          /api/archive/upload        validate → private bucket → pending row
                          /api/archive/moderate      approve → public bucket → live on the wall
                          /api/jukebox/*             search, add, vote, moderate
                                  │
                                  ▼
                     Supabase: Postgres (RLS) · Storage · Realtime ──► live updates to /archive and /jukebox
```

More detail: [`docs/01-ARCHITECTURE.md`](docs/01-ARCHITECTURE.md).

---

## Getting started

**Requirements:** Node.js 20+

```bash
git clone https://github.com/yashnimde-ship-it/Techithon-27.git
cd Techithon-27
npm install
npm run dev          # http://localhost:3000 (demo mode with seeded posters)
```

| Command | What it does |
|---|---|
| `npm run dev` | Development server |
| `npm run build` | Production build |
| `npm start` | Serve the production build |
| `npm run lint` | ESLint |

### Connect Supabase (turns on uploads, moderation, registration and realtime)

1. Create a project at supabase.com in the **South Asia (Mumbai)** region.
2. In the **SQL Editor**, run the migrations in `supabase/migrations/` **in order**:
   `…_archive.sql` → `…_jukebox.sql` → `…_submission_limits.sql` → `…_registration.sql`.
3. Under **Authentication → URL Configuration**, set the Site URL to your Vercel URL. Add `http://localhost:3000/auth/callback` and `https://<your-vercel-url>/auth/callback` to the Redirect URLs.
4. Copy the env template and fill it in:
   ```bash
   cp .env.example .env.local        # PowerShell: Copy-Item .env.example .env.local
   ```
5. Restart `npm run dev`. Upload at `/archive/upload` and approve at `/admin/archive`.

### Environment variables

| Variable | Purpose |
|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Public anon key (data is protected by RLS) |
| `SUPABASE_SERVICE_ROLE_KEY` | **Server only.** Never prefix it with `NEXT_PUBLIC_` |
| `ADMIN_EMAILS` | Comma-separated organiser emails allowed into `/admin/*` |
| `VOTE_SALT` | Random string that makes anonymous jukebox vote IDs unguessable |
| `GMAIL_USER`, `GMAIL_APP_PASSWORD` | Gmail account and app password that send the QR passes |
| `NEXT_PUBLIC_SITE_URL` | Public site URL used in QR codes and email links |
| `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, `NEXT_PUBLIC_RAZORPAY_KEY_ID`, `RAZORPAY_WEBHOOK_SECRET` | Razorpay test-mode keys |
| `TEST_REGISTRATIONS` | `on` adds a "register without paying" button for organiser testing. **Remove it before the real fest** |

`.env.local` is gitignored. On Vercel, add the same variables under *Project → Settings → Environment Variables*.

## Routes

| Route | What |
|---|---|
| `/` | Homepage |
| `/events` | Events directory, pass builder, clash check |
| `/register` | Review and pay |
| `/pass/[token]` | Your QR pass |
| `/archive` | The Archive: `?view=grid` (drag), `list`, `gallery` |
| `/archive/[number]` | A single archive entry |
| `/archive/upload` | Mobile-first upload form |
| `/jukebox`, `/jukebox/add` | Fest Jukebox and adding a song |
| `/about` | About the fest |
| `/admin/archive`, `/admin/jukebox` | Moderation (magic link, allowlisted emails) |

## Project structure

```
app/                 Routes and API route handlers (app/api/**)
components/          UI by feature: home/, events/, archive/, jukebox/, pass/, about/, admin/, ui/, motion/
lib/                 Data and server logic: supabase/, events/, register/, pass/, archive/, jukebox/, rate-limit
supabase/migrations/ Database schema and RLS policies
scripts/             Seed poster generation
docs/                Specs, design system, decisions, roadmap
```

## Docs

| File | What's inside |
|---|---|
| [`docs/00-FINAL-GOAL.md`](docs/00-FINAL-GOAL.md) | Brief, success criteria, build order, judge Q&A |
| [`docs/01-ARCHITECTURE.md`](docs/01-ARCHITECTURE.md) | Tech stack, system diagram, data model, folder structure |
| [`docs/02-DESIGN-SYSTEM.md`](docs/02-DESIGN-SYSTEM.md) | "Riso Archive": fonts, colours, art style, components, motion |
| [`docs/03-ARCHIVE-SPEC.md`](docs/03-ARCHIVE-SPEC.md) | Photo gallery: Grid / List / Gallery, upload, moderation |
| [`docs/04-ROADMAP.md`](docs/04-ROADMAP.md) | Day-by-day plan to 11 Dec + demo script |
| [`docs/05-DECISIONS.md`](docs/05-DECISIONS.md) | Why we chose what we chose |
| [`docs/06-JUKEBOX-SPEC.md`](docs/06-JUKEBOX-SPEC.md) | Fest Jukebox: song discs, iTunes search + Spotify links, voting |
| [`docs/07-WRAPPED-SPEC.md`](docs/07-WRAPPED-SPEC.md) | TECHITHON'27 Wrapped (planned): a personal fest story and share card |
| [`CLAUDE.md`](CLAUDE.md) | Rules for AI coding agents |

## Contributing

- Read [`docs/00-FINAL-GOAL.md`](docs/00-FINAL-GOAL.md) and the spec for the feature you're touching first.
- Every UI change uses the tokens in [`docs/02-DESIGN-SYSTEM.md`](docs/02-DESIGN-SYSTEM.md). Check it at 360 px width, and respect `prefers-reduced-motion`.
- The service-role key is used only in server code. The browser never writes to the database directly.
- Record a new entry in [`docs/05-DECISIONS.md`](docs/05-DECISIONS.md) before you add a library or reverse a decision.
