# 06 — Feature Spec: Fest Jukebox (song discs)

**Route:** `/jukebox` · **Built:** Fri 4 Dec (moved ahead at the team's request) · **Counts as:** an "interactive activity" in the brief

Every student adds *the song that should play at TECHITHON'27*. Each song becomes a spinning disc with its album cover as the label. Students vote, and the top-voted songs become the official DJ-night playlist.

Interaction reference: a disc-carousel site (inspected 4 Dec 2026). It uses a full-screen Three.js canvas, with tilted discs showing posters, a metallic rim and a centre hole; the centre disc is "active", its details fade in, and clicking opens a detail page. **We copy the interaction only**: our own code, discs, type and colours (Riso Archive).

---

## 1. Two ways to add a song (no login, no audio hosted)

| Mode | Student does | We store | Disc plays |
|---|---|---|---|
| **A. Search** (iTunes Search API) | Types a song/artist → picks 1 of 5 results | track id, title, artist, cover URL, 30-s preview URL, Apple Music link | 30-s preview **on the disc** via `<audio>`, with the required Apple Music badge next to it |
| **B. Spotify link** (Spotify oEmbed) | Pastes `open.spotify.com/track/…` (or `spotify.link/…`) | Spotify track id, title, cover URL (fallback: iTunes lookup), Spotify URL | Clicking the disc opens **Spotify's official embed player** (iframe) |

Why not "Login with Spotify": since Feb 2026 a development-mode app is limited to 5 authorized users and needs a Premium developer account; extended access needs 250k MAU; in-browser playback (Web Playback SDK) needs Premium for every listener. See D-010.

Copyright: we never host or proxy audio. Playback is Apple's official previews or Spotify's official embed.

---

## 2. Server routes

| Route | Does | Notes |
|---|---|---|
| `GET /api/jukebox/search?q=` | Proxies `https://itunes.apple.com/search?term=q&media=music&entity=song&country=IN&limit=5` → returns `{id, title, artist, cover, previewUrl, appleUrl}[]` | Apple allows ~20 calls/min: **in-memory cache 15 min per query**, client debounce 400 ms, rate limit 10/min per IP. Cover: swap `100x100bb` → `600x600bb` in `artworkUrl100` |
| `GET /api/jukebox/resolve?url=` | Validates Spotify URL → follows `spotify.link` redirect → calls `https://open.spotify.com/oembed?url=…` **server-side** (no CORS on that endpoint) → returns `{spotifyId, title, artist?, cover?}` | oEmbed title is often "Song" or "Song – Artist" style; let the student correct artist. If `thumbnail_url` is missing, fall back to iTunes lookup by title |
| `POST /api/jukebox/add` | Validates + inserts `songs` row as `pending` | Same rate limit + consent pattern as Archive uploads. One pending/approved song per name+device per hour |
| `POST /api/jukebox/vote` | Toggles a vote | One vote per song per voter (see §4) |
| `POST /api/archive/moderate` → generalise to `/api/moderate` | Approve / reject / remove for `photos` **and** `songs` | Reuses the admin allowlist |

All writes go through route handlers with the service role; RLS lets the public read approved songs + vote counts only.

---

## 3. Data model

```sql
create type song_source as enum ('itunes', 'spotify');

create table public.songs (
  id            uuid primary key default gen_random_uuid(),
  number        int unique,                         -- disc #, assigned on approval
  source        song_source not null,
  external_id   text not null,                      -- iTunes trackId or Spotify track id
  title         text not null check (char_length(title) between 1 and 120),
  artist        text not null check (char_length(artist) between 1 and 120),
  cover_url     text not null,
  preview_url   text,                               -- iTunes only
  external_url  text not null,                      -- Apple Music / Spotify link
  added_by      text not null check (char_length(added_by) between 1 and 40),
  dedication    text check (char_length(dedication) <= 80),  -- optional "for the night shift crew"
  status        photo_status not null default 'pending',     -- reuse enum
  created_at    timestamptz not null default now(),
  approved_at   timestamptz,
  unique (source, external_id)                      -- same song can't be added twice; duplicates add a vote instead
);

create table public.song_votes (
  song_id    uuid references public.songs(id) on delete cascade,
  voter_hash text not null,                         -- sha256(ip + user-agent + server salt), not reversible
  created_at timestamptz not null default now(),
  primary key (song_id, voter_hash)
);

create view public.songs_ranked as
  select s.*, coalesce(v.votes, 0) as votes
  from public.songs s
  left join (select song_id, count(*) as votes from public.song_votes group by song_id) v on v.song_id = s.id
  where s.status = 'approved';

-- RLS: public can read approved songs + the ranked view; no direct writes.
-- approve_song(p_id) mirrors approve_photo() with its own sequence.
-- Realtime on songs (approvals) and song_votes (live counts).
```

Duplicate rule: if someone adds a song that already exists, the API returns the existing disc and **counts it as a vote** instead.

---

## 4. Voting

- One vote per song per voter. `voter_hash` = SHA-256 of IP + user-agent + `VOTE_SALT` env var. It stores no personal data and is good enough for a college fest. (Not fraud-proof; say so if asked.)
- Tap the disc's `[ ♥ 24 ]` to vote or unvote. Optimistic UI, then reconciled by realtime.
- `/jukebox?sort=top` shows the **DJ-night top 20**.

---

## 5. The disc wall (CSS 3D, no WebGL — D-010)

| Element | Build |
|---|---|
| Stage | `perspective: 1400px`; horizontal track of discs; wheel/drag/arrow keys move a **target**, the track eases toward it (same lerp engine as Archive Grid/Gallery) and **snaps** to the nearest disc |
| Disc | 1:1 circle, `transform: rotateX(55°) rotateZ(-18°)` at rest; centre disc lifts (`translateZ`) and straightens slightly |
| Label | Album cover as `background-image`, `object-fit: cover`, clipped to a circle |
| Hole | `mask-image: radial-gradient(circle, transparent 11%, #000 11.5%)`, so the page shows through |
| Hub ring | Second circle at 26% size, paper-dark with hairline borders (the clear plastic ring) |
| Rim + sheen | `conic-gradient` rainbow overlay at ~18% opacity with `mix-blend-mode: screen`, rotating slowly. This is the "CD shimmer" and the only gradient in the site, allowed as an art element (noted in D-010) |
| Ring text | SVG `textPath` around the hole: `TECHITHON'27 · #014 · ADDED BY YASH NIMDE` in JetBrains Mono |
| Spin | Active disc spins (`rotate` 360° / 1.8 s linear) while playing; eases to a stop on pause |
| Active info | Top-left mono block (like the reference): `SONG`, `ARTIST`, `ADDED BY`, `DEDICATION`, `VOTES`, `[ ▶ PLAY 0:30 ]` or `[ OPEN IN SPOTIFY ]` |
| Badge | Apple Music badge beside the play control for iTunes discs (Apple's terms require store badge proximity) |
| Mobile | One disc fills ~70% width, swipe horizontally, info below the disc |
| Reduced motion | No spin, no easing; discs flat-tilted only |

Only discs within ±3 of the active one are mounted.

---

## 6. Add-a-song page (`/jukebox/add`)

1. Tabs: `[ SEARCH ]` `[ PASTE SPOTIFY LINK ]`
2. Search: input → 5 result rows (cover, title, artist, ▶ preview button) → pick one
   Spotify: paste box → resolved card (cover, title, editable artist)
3. Your name (required), dedication (optional, ≤ 80 chars)
4. Checkbox: *"This song is fine to play at a college fest (no hateful or explicit content)."*
5. Submit → `#PENDING — your disc is in the queue.`

---

## 7. Moderation

`/admin/archive` becomes `/admin` with tabs `[ PHOTOS ] [ SONGS ]`. The songs queue shows cover, title, artist, added-by, dedication, and a ▶ preview (iTunes) or Spotify link. Watch for explicit or hateful lyrics, and dedications that target a person.

---

## 7a. Limits (D-011)

- **2 songs per person** (pending + approved), tracked by a random per-browser cookie, hashed. Duplicates count as a vote, not an add.
- Votes: one per song per browser (same cookie).

## 7b. Build notes (4 Dec)

- Reference inspected again before building: 12 discs on a diagonal (older shrink bottom-left, next looms top-right), credits block top-left with hairline rows, two review columns under the disc, a hand-drawn loop sketched around the new front disc on each change, **Space flips the disc** to its data side, ←/→ browse, Enter opens.
- Ours: same interactions, in CSS 3D (`components/jukebox`). Credits block → song, artist, added by, dedication, disc #. Review columns → `[ ♡ votes ]` and `[ ▶ Play 0:30 ]` / `[ ▶ Open in Spotify ]`. Scribble → SVG loop drawn in the disc's tilted plane. Back side → dark iridescent data side.
- Sort switch `[ NEWEST ] [ TOP VOTED ]` sits where the Archive's view switcher is; `[ + ADD SONG ]` is portalled into the nav.
- Demo mode: 10 discs labelled with the generated TECHITHON posters (no audio).
- Moderation: `/admin/jukebox` (tabs `[ PHOTOS ] [ SONGS ]`), with a "Listen to check ↗" link per song.
- Apple badge: currently a text link "Preview via Apple Music ↗". **TODO:** drop in Apple's official "Listen on Apple Music" badge from Apple's marketing tools (don't redraw Apple's logo).

## 7c. Future (after the core brief is done): pick any 30 s via YouTube

**Status:** parked on 4 Dec 2026, by team decision. Build only after registration, homepage and games are finished.

**Idea:** a third tab, `[ PASTE YOUTUBE LINK ]`. The student pastes the song's **official** music video and drags a slider to pick their 30 seconds anywhere in the song (Instagram-notes style). The disc plays exactly that window.

**Why not with Apple/Spotify:** Apple's preview is a fixed 30-s clip Apple chooses, and we never get the full song. Spotify's controllable iFrame API is documented for podcast episodes, and logged-out listeners only get previews anyway. Instagram can do this because Meta licenses full catalogues from labels.

**Rules we must follow (YouTube API policies):**
- No audio-only playback. Separating or isolating a video's audio isn't allowed, so a **visible YouTube player** appears while the disc plays.
- Don't modify or hide the player's standard controls. With controls shown the player must be big enough to display them (YouTube recommends ≥ 480 × 270 for 16:9).
- Only one auto-playing player per page; start playback only when the player is visible.
- Check the video's status (e.g. embeddable) with the YouTube Data API before embedding. That needs a free API key, with a daily quota.

**Data:** `songs.source` gains `'youtube'`; new columns `start_sec int`, `end_sec int` (end = start + 30). Server re-validates the video ID and status like the other sources.

**Risks:** some label videos block embedding; pre-roll ads can play; ~half a day of work. Effort/payoff: 8/10 wow, 6/10 risk.

**Shipped instead (now):** Option A, "pick your 15 s inside Apple's 30-s preview" (if built). See build notes.

## 8. Acceptance checklist

| # | Check | How | ✅ |
|---|---|---|---|
| 1 | Search returns Indian-store results (e.g. "Arijit") in < 1 s (cached < 100 ms) | Network tab | ✅ 12 Dec, live: "kesariya" → 5 India-store results, first (uncached) call 0.86 s; repeat calls 0.36 s median measured from outside India (network round trip, not server time) |
| 2 | Spotify link + `spotify.link` short link both resolve | Paste both | ◐ unit-tested 12 Dec (mocked network): open.spotify.com, intl-en and both kinds of spotify.link short link (redirect and HTML page) resolve; non-Spotify links refused. A real short link pasted on the live site is still untested |
| 3 | Spotify cover missing → iTunes fallback cover shows | Force-fail oEmbed thumbnail | ✅ unit-tested 12 Dec: oEmbed without a thumbnail → iTunes 600 px cover used and artist backfilled; Spotify cover kept when present |
| 4 | Duplicate song → becomes a vote, no second disc | Add same song twice | ◐ code: an approved duplicate becomes a vote (`duplicate: true`, same disc number); a pending duplicate gets "already waiting for approval". Live check (adds a real song) pending |
| 5 | Pending songs not visible publicly | Anon query | ✅ RLS verified on local Postgres and on the live project (12 Dec): anon can't read votes or pending songs; `submitter_hash` hidden |
| 6 | Approve → disc appears live | Two tabs | ◐ Approve → disc #001 on the wall ✅; live two-tab check pending |
| 7 | Vote count updates live in another tab | Two tabs | ◐ Vote toggles + persists (♥ 1) ✅; two-tab live check pending |
| 8 | iTunes disc plays 30 s preview on the disc; Apple badge visible | Desktop + phone | ◐ Plays + disc spins + countdown ✅ (desktop); "Preview via Apple Music ↗" text link shown, official Apple badge still TODO |
| 9 | Spotify disc opens Spotify embed (works logged-out) | Incognito | ☐ |
| 10 | 60 fps drag on a mid-range Android; no audio autoplay before a tap | Real phone | ☐ |
| 11 | 360 px layout | DevTools | ✅ (Playwright, demo mode) |
| 12 | Search rate limit + cache protect the ~20/min Apple limit | 30 rapid searches | ◐ 12 Dec, live: 30 rapid searches all 200 (15-min cache). Gap: the per-IP limit is 120/min, so many *different* queries could still exceed Apple's ~20/min; searches then fail politely (502 "unavailable right now") |

**Still to test by hand (12 Dec):** 2 with a real spotify.link, 4/6/7 with two browsers on the live site, 9 in an incognito window, 10 on a mid-range Android.

---

## 9. Judge Q&A

| Question | Answer |
|---|---|
| "Is this legal?" | No audio is hosted. Apple's official previews (with badge) or Spotify's official embed player. |
| "Why no Spotify login?" | Spotify caps new apps at 5 users and needs Premium for in-browser playback. We designed around that so every student can join. |
| "Can people rig the votes?" | One vote per device per song; it's a fun poll, not an election, and organisers moderate the final playlist. |
| "Offensive songs?" | Same moderation queue as photos; nothing is public until approved. |
