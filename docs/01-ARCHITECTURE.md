# 01 — Architecture

## Tech stack

| Layer | Choice | Why |
|---|---|---|
| Framework | **Next.js (App Router) + TypeScript** | Server route handlers for uploads/admin, file-based routing, deploys free on Vercel |
| Styling | **Tailwind CSS v4** with CSS variables from `02-DESIGN-SYSTEM.md` | Tokens in one place, fast iteration |
| Motion | **GSAP** (core + ScrollTrigger) | Stagger intros, hover preview, scroll reveals |
| Smooth scroll | **Lenis** | Same feel as the inspiration site |
| Database | **Supabase Postgres** | Free tier, Row Level Security, Realtime |
| File storage | **Supabase Storage** | Same dashboard as DB, serves images properly (Google Drive rejected — see `05-DECISIONS.md`) |
| Realtime | **Supabase Realtime** | Approved photos appear on the wall live |
| Admin auth | **Supabase Auth** (email magic link + allowlist) | No password handling |
| Image prep | **browser-image-compression** (client) | Compress on the phone before upload; also makes thumbnails (Supabase image transforms aren't on the free plan) |
| Email (later) | **Resend** | Registration confirmation + QR ticket |
| QR (later) | **qrcode** npm package | Ticket generation |
| Hosting | **Vercel** (Hobby) | Free, preview deploys per branch |

> Free-tier limits change. Check the current Supabase, Vercel and Resend free-plan limits before the demo and note them in `05-DECISIONS.md`.
> Supabase pauses free projects after a period of inactivity — **open the dashboard on 10 Dec** so it's awake for 11 Dec.

## System diagram

```
 Phone / laptop browser
        │
        ▼
 ┌──────────────────────────── Next.js on Vercel ────────────────────────────┐
 │  Pages:  /  /archive  /archive/upload  /archive/[number]  /events  ...    │
 │          /admin/archive (protected)                                       │
 │                                                                           │
 │  Route handlers (server, service-role key never reaches browser):        │
 │    POST /api/archive/upload   → validate → store in PRIVATE bucket       │
 │    POST /api/archive/moderate → approve: copy to PUBLIC bucket + update  │
 └───────────────┬───────────────────────────────────────┬───────────────────┘
                 │                                       │
                 ▼                                       ▼
     Supabase Storage                          Supabase Postgres
     ├─ archive-pending  (private)             └─ photos (RLS)
     └─ archive-public   (public read)              │
                                                    ▼
                                           Supabase Realtime → /archive updates live
```

## Upload flow

1. Student opens `/archive/upload` (mobile camera via `<input type="file" accept="image/*" capture="environment">`).
2. Client compresses to **full ≈ 1600 px long edge (~300 KB)** + **thumb ≈ 480 px (~40 KB)**, reads width/height.
3. Student fills name, optional caption, optional event, ticks **consent** checkbox.
4. `POST /api/archive/upload` (multipart). Server:
   - checks MIME (`image/jpeg|png|webp`), size caps, consent = true
   - simple rate limit (per IP, e.g. 5 uploads / 10 min)
   - uploads both files to `archive-pending/{uuid}/full.webp|thumb.webp` with service role
   - inserts `photos` row, `status = 'pending'`
5. Admin opens `/admin/archive` → sees pending queue → **Approve** / **Reject**.
6. Approve: server copies files to `archive-public/{uuid}/…`, sets `status='approved'`, `approved_at=now()`, assigns display `number`.
7. Realtime pushes the update → every open `/archive` page adds the tile with an intro animation.

## Data model (Archive)

```sql
create type photo_status as enum ('pending', 'approved', 'rejected');

create table photos (
  id            uuid primary key default gen_random_uuid(),
  number        int unique,                    -- display "#023", assigned on approval
  uploader_name text not null check (char_length(uploader_name) between 1 and 40),
  caption       text check (char_length(caption) <= 120),
  event_slug    text,                          -- FK to events.slug later
  width         int not null,
  height        int not null,
  path_full     text not null,
  path_thumb    text not null,
  status        photo_status not null default 'pending',
  consent       boolean not null check (consent = true),
  created_at    timestamptz not null default now(),
  approved_at   timestamptz
);

create sequence photo_number_seq;

alter table photos enable row level security;

-- Public can only ever read approved photos
create policy "public read approved"
  on photos for select
  using (status = 'approved');

-- No insert/update/delete policies for anon: all writes go through server routes with the service role.
```

Storage:

| Bucket | Public? | Who writes | Who reads |
|---|---|---|---|
| `archive-pending` | No | Server (service role) | Admin via signed URLs |
| `archive-public` | Yes | Server on approval | Everyone |

Later tables (designed on Day 3): `events`, `participants`, `registrations`, `game_scores`.

## Folder structure

```
techithon27/
├─ CLAUDE.md                  # context for AI coding agents
├─ README.md
├─ docs/                      # this folder — source of truth
├─ app/
│  ├─ layout.tsx              # fonts, grain overlay, Lenis provider, nav
│  ├─ page.tsx                # homepage (build #2)
│  ├─ archive/
│  │  ├─ page.tsx             # [ GRID ] [ LIST ] [ GALLERY ] switcher
│  │  ├─ upload/page.tsx
│  │  └─ [number]/page.tsx    # single photo view
│  ├─ admin/archive/page.tsx
│  └─ api/archive/
│     ├─ upload/route.ts
│     └─ moderate/route.ts
├─ components/
│  ├─ archive/                # GridCanvas, ListView, GalleryView, Tile, HoverPreview
│  ├─ ui/                     # BracketLink, MonoLabel, Button, Field
│  └─ motion/                 # LenisProvider, useStaggerIntro
├─ lib/
│  ├─ supabase/{client,server,admin}.ts
│  ├─ image.ts                # compress + thumb + dimensions
│  └─ rate-limit.ts
├─ styles/globals.css         # design tokens
├─ supabase/migrations/       # SQL above, versioned
└─ .env.example
```

## Environment variables

```
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=      # server only — never prefix with NEXT_PUBLIC_
ADMIN_EMAILS=you@example.com,teammate@example.com
```

## Security checklist

- [ ] Service role key only in server route handlers
- [ ] RLS enabled on every table
- [ ] Pending bucket private
- [ ] Upload route validates MIME, size, consent; rate limited
- [ ] Admin routes check session email against `ADMIN_EMAILS`
- [ ] No personal data beyond name (no phone/email for Archive uploads)
