# 07 — Feature Spec: TECHITHON'27 Wrapped

> **10 Dec update (D-018):** slides now follow the 2026 Wrapped format: intro event, time, event card pack, fest status (6 types), photos, disc, fest twin, receipt, the whole fest (live) and share card. Built and tested in demo mode (`/wrapped?demo=1`); personal data waits on door check-ins.

**Route:** `/wrapped` · **Build day:** Mon 7 Dec (after registration + check-in) · **Depends on:** registration (Day 5–6), Archive (✅), Jukebox (✅)

A Spotify-Wrapped-style story that each student taps through after the fest. It shows their events and hours, their photos, their discs, their vibe and their **fest twin**, and ends on a share card for Instagram stories. It ties every feature into one product: judges see registration, Archive and Jukebox all feed one personal payoff.

---

## 1. Slides

Full-screen story slides, tapped through like Instagram/Spotify: tap right half → next, left half → back, hold → pause. Progress bars sit on top; each slide auto-advances after ~6 s.

| # | Slide | Content | Source |
|---|---|---|---|
| 1 | Intro | `YOUR TECHITHON'27` (display type) + first name + `11.12.26` | registration |
| 2 | Events | "3 events · ~5 h 20 m" + list of events attended, with "you never missed Hack 24" style line if they checked in to every session | `checkins` × `events.duration` |
| 3 | Photos | Their (max 3) approved photos as a collage with archive numbers `#023` | `photos` (device-linked) |
| 4 | Discs | Their (max 2) songs as spinning discs + votes each received | `songs` |
| 5 | Vibe | Votes cast, top genre ("Bollywood heart", "lo-fi coder"…) from songs they added/voted | `song_votes`, `songs.genre` |
| 6 | Fest twin | "Your twin is **Isha**. You both picked **Kesariya**." | twin match (§4) |
| 7 | The fest | Total photos, #1 song, busiest event, total check-ins | aggregates |
| 8 | Share card | 1080 × 1920 image summarising slides 2–6 → `[ DOWNLOAD ]` `[ SHARE ]` | `next/og` `ImageResponse` |

Empty states: a slide with no data is skipped (e.g. no photos → skip slide 3). With almost nothing, the story shows slides 1, 7 and 8 plus a nudge: "Next year: upload a photo, add a song."

Design: Riso Archive tokens; each slide gets one signal-orange accent; the grain stays on.

---

## 2. Identity: who is "you"?

No passwords. Two IDs exist and get linked:

| ID | Where it comes from | Used by |
|---|---|---|
| `device_hash` | Random httpOnly cookie, hashed (D-011) | photos, songs, votes |
| `registration_id` | Registration form (email verified by OTP or magic link, decided in the registration spec) | events, check-ins, Wrapped |

When a student registers (or opens `/wrapped` signed in) on a phone, we upsert `device_links (registration_id, device_hash)`. Wrapped gathers data from **every** linked device, so photos added on a friend's phone just won't show. That's acceptable, and said on the slide if empty.

`/wrapped` requires the registration session (magic link / OTP). It's private to that student.

---

## 3. Time spent in events

- Organisers scan the QR ticket at the event door: `/admin/checkin` (phone camera, allowlisted organisers), which writes `checkins (registration_id, event_slug, scanned_at)`. Duplicate scans are ignored.
- Exit scans don't happen at real fests, so **time = scheduled duration of each event checked into**, capped by the gap to their next check-in if events overlap. Shown as "~5 h 20 m", with the "~" on purpose.
- Fallback when check-in isn't used for an event: no time counted (never guess attendance).

---

## 4. Fest twin

- Each person's "taste set" = songs they **added** + songs they **voted for** (external IDs).
- Similarity = Jaccard(A, B) = |A ∩ B| / |A ∪ B|. Twin = highest score, with ≥ 1 shared song required (ties: more shared songs, then earliest registration).
- Shown: **first name only** + one shared song (+ "and 2 more"). No email, phone, college ID or photo.
- **Opt-in:** registration checkbox "Show me as someone's fest twin" (default off). Only opted-in people can *be* a twin; anyone can *see* their twin.
- Computed in SQL on demand (dataset is small, hundreds of people); cache per user for 10 min.

---

## 5. Data model additions (with registration)

```sql
-- events: slug, name, starts_at, ends_at, venue, … (registration spec)
-- registrations: id, name, email, college, year, twin_opt_in bool, consent, created_at (registration spec)

create table public.device_links (
  registration_id uuid references public.registrations(id) on delete cascade,
  device_hash     text not null,
  linked_at       timestamptz not null default now(),
  primary key (registration_id, device_hash)
);

create table public.checkins (
  registration_id uuid references public.registrations(id) on delete cascade,
  event_slug      text not null,
  scanned_at      timestamptz not null default now(),
  scanned_by      text not null,               -- organiser email
  primary key (registration_id, event_slug)
);

alter table public.songs add column if not exists genre text;   -- from iTunes primaryGenreName
```

RLS: no public access to `device_links`, `checkins`, `registrations`; Wrapped reads through a server route with the service role after the session check.

Also store `primaryGenreName` when adding iTunes songs (small change in `lib/jukebox/providers.ts`); Spotify songs get the genre from the iTunes backfill match.

---

## 6. Demo mode (for the 11 Dec presentation)

- `/wrapped?demo=1` plays a full story from sample data (no login), so judges can tap through instantly.
- On the day, also have one **real** registration that checked in to 2 events, uploaded photos and added songs, to prove it's live.
- Wrapped "unlocks" for real users on 11 Dec, 18:00 IST (configurable `WRAPPED_OPENS_AT`); before that `/wrapped` shows a countdown + the demo link.

---

## 7. Privacy (DPDPA)

- Each Wrapped is visible only to its owner (session-gated). The share card is generated only when they tap Download.
- Twin is opt-in, first name only.
- Delete-my-data request removes registration, device links, check-ins, and (on request) their photos/songs.

---

## 8. Acceptance checklist

| # | Check | How | ✅ |
|---|---|---|---|
| 1 | Story taps forward/back, hold pauses, auto-advance works | Phone | ✅ demo (10 Dec) |
| 2 | Slides with no data are skipped | Fresh registration | ✅ visitor story drops event slides (10 Dec) |
| 3 | Hours = scheduled durations of checked-in events; overlap capped | 2 overlapping events | N/A for real stories since D-023 (Wrapped is built from the phone; passes aren't linked, so minutes are 0 and event slides are skipped). Shown only in the sample |
| 4 | Twin only picks opted-in people; shows first name + shared song | Two test users | N/A since D-023: twins need a pass opt-in, which phone-built stories don't have (`twin: null`). Sample only |
| 5 | Photos/songs from all linked devices appear | Register on 2 phones | N/A since D-023: each phone builds its own story; nothing is linked across devices by design (privacy) |
| 6 | Share card downloads as 1080 × 1920 PNG | Phone | ✅ last-slide summary poster: canvas PNG, 1080×1920. Per-slide sharing: see 11–12 |
| 7 | `/wrapped` shows only this phone's own data (D-023); nothing on the phone → sample + how-to | Incognito | ✅ empty landing; loader unit-tested (other phones never leak) |
| 8 | 360 px + reduced motion | DevTools | ✅ 360 px, no overflow; animations off with reduced motion |
| 9 | Stamp spot: valid code stamps once, bad code refused, passport shows count | Scan poster | ✅ demo mode; migration tested on Postgres |
| 10 | Visitor story (stamps, status, receipt GUEST, poster 6/8) | `/wrapped?demo=visitor` | ✅ 12 slides, 360 + desktop |
| 11 | "Share this story" shares the slide on screen, not the summary (D-047) | Tap it on several slides | ✅ 12 Dec, local build, Playwright 390 px: first stamp, stamps, status, photos, disc and receipt each gave their own file, no console errors |
| 12 | Shared slide is a video with the aura moving (D-048) | ffprobe + frames | ✅ 12 Dec: H.264 High MP4, 1080×1920, 30 fps, 6.0 s, 180 frames, ~4.5 MB; frames at 0.2/2.5/5 s show the aura moving. Posting to a real Instagram/WhatsApp story is still to test on a phone |

---

## 9. Judge Q&A

| Question | Answer |
|---|---|
| "How do you know how long I stayed?" | QR check-in at the door × the event's scheduled length. It's approximate, and the slide says "~". |
| "Isn't the twin a privacy problem?" | Opt-in, first name only, no contact details. |
| "Can someone see my Wrapped?" | No. It's built from a secret cookie on your own phone (only its hash is stored); the share card exists only if you download it. |
| "What about people who didn't compete?" | They scan QR stamp spots around campus, vote and post photos; Wrapped builds itself on their phone. No sign-up. |
| "Why not match people by name?" | Names collide (lots of Rahuls) and anyone could type a friend's name. The phone's own cookie can't be guessed. |
| "Is this just a copy of Spotify Wrapped?" | Same format people love, but the data is the fest's own: attendance, the Archive and the Jukebox. |
