# 05 — Decision Log

Short records of why we chose what we chose. Add new ones at the bottom.

---

### D-001 · Photo storage: Supabase Storage, not Google Drive
**Date:** 4 Dec 2026
**Context:** Wanted ₹0 storage for Archive uploads; Google Drive via Apps Script was considered.
**Decision:** Supabase Storage (free tier).
**Why:**
- We already use Supabase for registration, so it adds no extra cost or account.
- Drive isn't designed to serve images on a website; hotlinking is slow and its behaviour has changed before. That's risky for a live demo.
- A Drive folder must be "anyone with the link" for images to load, which makes every upload public. Supabase lets pending photos stay private.
- Apps Script has daily execution quotas.
**Revisit if:** storage passes the free-tier limit (unlikely with ~300 KB compressed photos).

### D-002 · All writes go through Next.js server routes
**Decision:** No anon insert policies; the browser never writes to Supabase directly.
**Why:** Central place for validation, rate limiting and consent checks; the service role key stays on the server.

### D-003 · Design system "Riso Archive" (superseded by D-012)
**Decision:** Archivo (Expanded for display) + JetBrains Mono; paper/ink/signal-orange palette; duotone photos with colour on hover (photo treatment replaced by D-008).
**Why:** Makes random student photos look like one series; monospace catalogue feel matches the Archive concept and carries across the whole site.

### D-004 · Supabase region Mumbai (ap-south-1)
**Why:** Lowest latency for students on Indian mobile networks.

### D-008 · Archive photos in original colours
**Date:** 4 Dec 2026
**Decision:** Removed the black-and-white (duotone) default; photos always show in their original colours.
**Why:** Team decision after seeing real uploads: people want to see their photos as taken. Visual consistency now comes from the frame (paper, mono numbering, spacing), not a filter.

### D-009 · Motion tuned to the reference site
**Date:** 4 Dec 2026
**Findings (inspected in the browser):** the reference gallery is a full-screen WebGL canvas with its own virtual scroll (no page scroll, grab cursor); while moving, the incoming image's top edge curves with speed and straightens when it stops. Its bundle ships Lenis with library-default settings and GSAP.
**Decision:** Recreate the feel without WebGL: target/current easing + momentum for Grid and Gallery, velocity-driven clip-path bend, parallax and snap for Gallery, Lenis at default-like settings (lerp 0.1) for List and other pages.
**Why:** Same feel, no Three.js dependency, still fast on low-end phones (only 4 gallery panels mounted).

### D-010 · Fest Jukebox: iTunes search + Spotify links, CSS discs, no login
**Date:** 4 Dec 2026
**Decision:** Songs are added two ways, both login-free: iTunes Search API (30-s previews play on the disc) and pasted Spotify links resolved via Spotify oEmbed (played in Spotify's embed). Discs are CSS 3D, not Three.js.
**Why:**
- Spotify login is unusable for a fest: since Feb 2026, development-mode apps allow 5 authorized users and need a Premium developer; extended access needs 250k MAU; the Web Playback SDK needs Premium for every listener. New Spotify apps also lost `preview_url` (27 Nov 2024).
- No audio is hosted, so there's no copyright exposure and ~0 MB storage.
- CSS discs give ~80% of the WebGL look in ~1 day and stay smooth on cheap phones.
**Exception:** the disc "CD shimmer" uses a `conic-gradient`. It's the only gradient on the site and is allowed as an art element.

### D-011 · Per-person caps via a device cookie (not IP)
**Date:** 4 Dec 2026
**Decision:** Each browser gets a random ID in an httpOnly cookie (`t27_device`); the server stores only a salted SHA-256 (`submitter_hash`, `voter_hash`). Caps: **3 photos** and **2 songs** per person (pending + approved; rejected don't count). Votes also use this ID. IP is only used for very generous campus-wide abuse caps (200 / 10 min).
**Why:** On campus Wi-Fi hundreds of phones share one IP, and Chrome on Android sends a near-identical reduced user agent, so IP + UA would treat a whole classroom as one person (blocking real students). A cookie ID is per browser, needs no login and stores no personal data.
**Limits (say this if asked):** clearing cookies or incognito resets it. It's fair-use for a fest, not identity verification. Moderation is the real safety net.
**Also:** disc tilt reduced to match the reference (nearly face-on); spin slowed to 24 s per turn with eased start/stop (≈1.6 s up, ≈2.4 s glide down); carousel easing 0.065.

### D-012 · Restyle to "Fest Pop" (colourful, rounded)
**Date:** 4 Dec 2026
**Decision:** The team chose a playful homepage reference and asked to **restyle the whole site** to match its energy: flat saturated colours, organic blobs, rounded section cards, pill buttons, chunky display type, handwritten side-notes. Replaces "Riso Archive" (D-003's visuals). Archive and Jukebox were restyled through shared tokens/components, not rewritten.
**What stays:** Archivo + JetBrains Mono (self-hosted); one new free font, **Caveat** (OFL), for handwritten notes; no gradients/shadows (disc shimmer excepted); photos in original colours (D-008).
**What's dropped:** grain overlay, square corners, bracket links, difference-blend floating text (pills now have their own backgrounds).
**Copying line:** layout + motion patterns are inspired by the reference; palette values, illustrations, copy, logo and fonts are our own.

### D-013 · Homepage v2 mirrors the reference section by section
**Date:** 4 Dec 2026
**Decision:** After a second, element-by-element inspection of the reference homepage, the homepage follows its section order and interactions (loader, collapsing nav, split buttons, sticky badge, hero objects, slider, fanned steps, pinned box opening, centred word list, emblem + falling pills, curved text, crossing ribbons, winners slider, spotlight slider, purple footer). Their rendered 3D image sequences are replaced by our own **CSS-3D** objects (no images, no new libraries). "Winners" = live top-voted Jukebox songs; "exclusive" = newest Archive photos (real data, nothing invented).
**Images:** no stock/Pinterest images (copyright + judges can reverse-search). Real campus/fest photos from the team only.

### D-014 · About page follows a second reference (sweet-tape.com), measured
**Date:** 4 Dec 2026 (rebuilt the same evening after review: "match it, don't improvise")
**Decision:** `/about` reproduces that page's layout and motion from measurements on its 1354 px grid (`components/about/u.ts` converts reference px → vw, so it scales the same way the original does):
- no site nav; the only menu is the "PULL ME" paper tag (top-right)
- hero + scrapbook in one section: corner mark, "WE'RE [badge] HERE TO", giant two-line title whose letters bend toward the pointer; a roll that is sticky inside a tall column with its translucent strip growing behind it, rolling off at the end; sticky note + clip, kraft card whose text assembles, patterned print, gift, tape strips that lift on hover, hand note
- a wavy ribbon over the seam, text sliding along it
- arena switcher: whole section re-colours with an arc wipe, wheel of discs rotates the chosen one to the front, "THE" + crew name on a smile curve, key disc, taped cards, EXPLORE, tags + blurb
- "why we exist": pinned 2D canvas; the camera drops to row 1, slides, dives diagonally to row 2, climbs diagonally to row 3, slides on (keyframes sampled at 21 scroll points)
- "let's make it count": square photo + rounded card, tape across the join
- footer: nav words assemble, badge, two-line headline, discs with real (hand-written) physics: fall, bounce, pile, drag and throw
**Ours, not theirs:** copy, colours (Fest Pop), the event discs, all drawings; seed posters stand in for photos. Skipped: their sound toggle and product photography.
**How, within our rules:** condensed headlines from Archivo's width axis; paper texture is an inline SVG filter; no new libraries.

### D-015 · Site-wide PULL ME menu + custom cursor (from sweet-tape.com)
**Date:** 4 Dec 2026
**Decision:** The PULL ME tag lives in the root layout on every page (it replaced the mobile "Menu" button; desktop keeps the centre pills). Its motion copies the reference, sampled frame by frame: open = drop, overshoot ~48 ref-px at 0.39 s, settle by ~0.7 s, then the words' letters rise in random order; close = 0.14 s hold, tug down ~48 ref-px, snap up. Items: dotted rules, the word pops up smoothly (lift + grow, soft spring) and a round arrow spins with a bounce; no thumbnails (team preference). Tapping an item plays that effect for ~0.38 s before navigating.
A custom cursor matched to the reference replaces the system cursor for mouse/pen only: a masking-tape arrow sticker (white outline, soft shadow) tilted 7°, pinned to the pointer with no lag; a tape pointing-hand at 1.08× and −1° over anything clickable; 0.97× while pressed. Both drawn by us in SVG (new tokens `--tape`, `--tape-edge`). Text fields keep the I-beam; touch and reduced-motion users keep the system cursor.
**Not copied:** their cursor images, thumbnails, sound toggle.

---

## Free-tier limits (fill in from official pricing pages before 10 Dec)

| Service | Limit that matters | Value | Checked on |
|---|---|---|---|
| Supabase | Storage | 1 GB (≈2,500 photos at ~350 KB full + thumb) | 4 Dec 2026, dashboard |
| Supabase | Egress / bandwidth | 5 GB / month | 4 Dec 2026, dashboard |
| Supabase | Database size | 500 MB | 4 Dec 2026, dashboard |
| Supabase | Inactivity pause | | |

> ⚠️ Supabase shows **scheduled maintenance on 10 Dec, 16:30–18:30 IST**, the day before the presentation. Some services may be unavailable then, so don't plan the final rehearsal in that window.

## Supabase project

| Item | Value |
|---|---|
| Project | `techithon-27` (org: Yash Nimde, Free) |
| Ref / URL | `yzrhaoisufbjitenuclc` · `https://yzrhaoisufbjitenuclc.supabase.co` |
| Region | South Asia (Mumbai) `ap-south-1` |
| Migration | `20261204000000_archive.sql` applied 4 Dec 2026, verified (RLS on, policy, 2 buckets, realtime, grants) |
| Auth redirect URLs | `http://localhost:3000/auth/callback` (add the Vercel URL after first deploy) |
| Vercel Hobby | Bandwidth / function invocations | | |
| Resend | Emails per day | | |

---

### D-016 · Events directory + registration follow Zephyr's layout, in Fest Pop style
**Date:** 6 Dec 2026
**Decision:** `/events` copies the structure of zephyr-tech.in/events: title with a live "X of Y events" counter, one filter box (search, Category / Day / Entry / Fee type dropdowns, category chips), a 3-up card grid with tags and fee and prize chips, and a split pop-up (art left; fee, prize and format boxes, overview, coordinator Copy/Call, Back / Add right). It is drawn in our rounded Fest Pop style with no hard shadows (team's choice). Their event photos are not used: each card shows our own event disc on a colour tile.
Unlike Zephyr, which sends Register to an outside booking site, registration stays on our site. Students add events to a "pass" (cart in localStorage), see time clashes, then review on `/register` and pay once (Razorpay test mode).
Event content (names, fees, team sizes, seats, slots) lives in `lib/events/catalog.ts`. The database only stores registrations (`supabase/migrations/20261206000000_registration.sql`), and prices are always re-read from the catalogue on the server.
**Why:** The reference layout handles 60+ events well. Keeping our style keeps the site feeling like one fest. Keeping checkout in-house is a stronger demo than a hand-off to a third party.

### D-017 · QR passes by email from a fest Gmail (qrcode + nodemailer)
**Date:** 6 Dec 2026
**Decision:** Passes are emailed from a fest Gmail account over SMTP with a Google app password (`GMAIL_USER`, `GMAIL_APP_PASSWORD`, server only), using **nodemailer**. QR images come from **qrcode**. The QR holds `/pass/<pass_token>` (32 random hex characters). The pass page looks the token up server-side with the service role through `lib/pass/load.ts`; it returns only that one registration, with no search or listing. `/pass/demo` shows a sample pass, and its form emails the sample only to `ADMIN_EMAILS` addresses so the team can check delivery before payments are live.
**Why:** Gmail can email any student without owning a domain (Resend's free test sender only reaches the account owner) and stays within free limits for a college fest. Both libraries are small, pure JavaScript and widely used. An unguessable link means students don't need an account to open their pass.

### D-018 · Wrapped follows Spotify Wrapped 2026's story format, in our own art
**Date:** 10 Dec 2026
**Decision:** `/wrapped` is an 11-slide tap-through story modelled on the 2026 Wrapped format: an intro event (their "Intro Track"), time spent, an event **card pack** you tear open (their trading-card packs), one of six **fest statuses** with a charm (their "Sound Status"), photos, your Jukebox disc, a **fest twin** (their "Audio Twin"), a **receipt** (their listening receipts), live fest totals and a 1080×1920 share card drawn on a canvas. The contour-ring background moves on its own and with your finger, after their contour/globe graphics that react to music and touch.
All art is ours (Fest Pop colours, EventDisc, our charms). No Spotify assets, fonts or text are used. `/wrapped?demo=1` autoplays a labelled sample story; the "whole fest" slide uses live Archive, Jukebox and registration counts. Personal stories need door check-ins (spec 07). A Spotify connection through Composio was tried, but the Spotify API has no Wrapped data, so the design came from Spotify's launch coverage.
**Why:** It's the format everyone knows from December, and it ties registration, Archive and Jukebox into one shareable payoff for the judges.

### D-019 · "Your soundtrack" slide from a real Spotify snapshot (demo only) (superseded by D-021)
**Date:** 10 Dec 2026
**Decision:** The demo Wrapped includes a "Your soundtrack" slide built from the organiser's real Spotify top artists and tracks (long-term range, ~12 months). They were read once through Composio (Spotify toolkit, own developer app "TECHITHON27 Wrapped", read-only scopes `user-top-read`, `user-read-recently-played`, `user-library-read`, `playlist-read-private`) with his consent, and saved as a snapshot in `lib/wrapped/soundtrack.ts`. Only names and open.spotify.com links are stored; no Spotify artwork, logos or audio. Only the small ↗ buttons open Spotify, so taps elsewhere still move the story on.
**Why not live for every student:** that would need "Log in with Spotify" on our site, and a Spotify app in development mode only lets hand-added test users log in. A stored snapshot is reliable on stage with no login.

### D-020 · Wrapped v2: Spotify-2026 polish, with glow and gradients allowed only inside /wrapped
**Date:** 10 Dec 2026
**Decision:** Rebuilt `/wrapped` after studying the organiser's own Spotify Wrapped 2026 screen recording frame by frame (4 min 25 s, plus 5–8 fps passes on the intro, count-up, transitions and card pack). The design rules it follows:
- near-black stage with a glowing, blurred, multi-colour **aura** (our contour rings, Fest Pop colours, edges only)
- one line per slide, with **teaser → reveal** pairs
- giant glowing numbers that **count up** while a label changes ("Nice → Going strong → On fire → Legend")
- the old slide slides up and away while the new one rises in
- big numbered lists that stagger in
- a **foil card pack** you swipe or tap to rip, with flip-able event cards counting down #3 → #1
- full-bleed Archive photo
- "Next ↓" and "Share this story" on every reveal
- a summary poster as the 1080×1920 share card

**Exception:** gradients, blur and glow (text-shadow, foil) are allowed **only inside /wrapped**, because a story people post needs that finish. The rest of the site stays flat Fest Pop (D-012). No Spotify assets, logos, fonts or text are used; all art and copy are ours.

### D-021 · No personal Spotify data in Wrapped (reverses D-019)
**Date:** 10 Dec 2026
**Decision:** Removed the "Your phone had a soundtrack too" teaser, the "Your top artist" and "Your top songs" slides, the top-artist receipt row, the "Top artists" list on the share poster, and the `lib/wrapped/soundtrack.ts` snapshot. The poster's right column is now "Highlights" (Jukebox disc, twin, photos).
**Why:** The organiser decided Wrapped should only show fest data: attendance, the Archive and the Jukebox. A personal Spotify playlist isn't fest data and doesn't belong on a story every student shares. The Jukebox "Your disc" slide stays, because those are songs added and voted on at the fest.

### D-022 · Wrapped backdrop: thermal gradient-map shader on charcoal
**Date:** 10 Dec 2026
**Decision:** Replaced the blurred one-colour contour rings with a small hand-written WebGL shader (`components/wrapped/Aura.tsx`, no library). Frames from the organiser's Spotify Wrapped 2026 recording showed two differences:
- The stage is a **neutral charcoal**, measured at rgb(31,31,31); we use #1e1e20 instead of the purple-black #141118.
- Each glow band runs through a **whole colour ramp** (dark → violet → blue → cyan → near-white → lime → green), like a thermal camera, with dark gaps between bands.

We get that with a gradient map: a wobbly distance field from an off-screen anchor is mapped through a per-slide ramp. There are six ramps of our own (grape, sunset, mint, candy, ocean, lilac) and five layouts (edges, top, bottom, full, haze). Haze is the soft violet wash on the card-pack slides. How it works:
- One canvas serves the whole story; it dips to charcoal and swaps its look when the slide changes.
- The bands swell when you drag a finger across the story.
- With reduced motion it draws a single still frame; without WebGL it falls back to a CSS gradient.
- The share poster's art block uses the same shader.

**Dev-mode fix:** the GL context is cached per canvas and never force-lost on unmount. React's dev double-mount used to kill it, which dropped `npm run dev` to the CSS fallback blobs.
**Photos slide:** an equal-size grid of every Archive photo (1–3 in a row, 2×2 for 4, 3 columns for 5–6) on the gradient, replacing the full-bleed single photo.
**Why:** The flat blurred rings read as a "random dull gradient". The gradient-map technique is the standard way heatmap-style backgrounds are built, and it's cheap: 60 fps even with software rendering.

### D-023 · Wrapped without a pass: "Wrapped on this phone" + QR stamp spots
**Date:** 10 Dec 2026
**Decision:** People who never registered (spectators, friends, DJ-night crowd) still get a Wrapped, with no sign-up and no login:
- **This phone is the key.** Each browser already has a random httpOnly ID cookie (D-011), and its salted hash is stored with uploads (`submitter_hash`) and votes (`voter_hash`). `/wrapped` reads that cookie on the server and builds the story from that one browser's approved Archive photos, approved Jukebox songs, votes and stamps (`lib/wrapped/device.ts`). The first name comes from what that phone typed on its own uploads.
- **We don't match by typed name.** A campus has many people called Rahul, and anyone could type a friend's name to see their story.
- **QR stamp spots** (`/stamp/<spot>?k=<code>`): 8 sample spots (main gate, info desk, food court, …), each with a printable poster at `/admin/stamps`. `k` is an HMAC of the spot (`STAMP_SECRET`), so typing the URL from home without the code does nothing. The `stamps` table stores only (device hash, spot, time), with RLS on and no browser access.
- New statuses for people without events: **Campus Roamer** (3+ stamps), **Vibe Curator** (Jukebox), **Front-Row Fan**. New slides: first stamp, "6 of 8 spots stamped" with time on campus. The receipt shows GUEST, spots and votes. The poster lists spots and shows "6/8".
- Passes bought in test mode now also save the phone's hash (`registrations.device_hash`), for later.
- `/wrapped?demo=visitor` is a sample walk-in story. `/wrapped` with nothing on the phone explains how to build one and offers the sample.

**Privacy:** nobody can open another phone's Wrapped (the cookie is httpOnly and only its hash is stored); only approved photos and songs appear; twins are skipped (they were opt-in, and there's no opt-in without a pass); stamps store no name and no location.
**Limits:** clearing the browser, incognito or a new phone starts over; a friend using your phone counts as you. A later "Save my Wrapped" email link fixes the first.
**Service role:** `lib/wrapped/device.ts` reads rows for one device hash only, the same pattern as `lib/pass/load.ts` (CLAUDE.md updated).

### D-024 · "Choose from" words pop event photos (reference genre list)
**Date:** 10 Dec 2026
**Decision:** Studied the reference homepage's genre list (aardvarkbookclub.com). There, the active word swaps to a handwritten face and four tilted covers spring into fixed screen corners with an overshoot. Our version works the same way with our own content:
- The active word switches to Caveat.
- Four tilted cards spring into the corners (`--ease-bounce`), each showing photos of that event from the Archive: live approved photos first, then our seed posters. "Music" shows Jukebox discs and "Memories" shows the newest Archive photos.
- On laptops the active word follows hover; on phones (no hover) it's the word crossing the middle of the screen as you scroll.
- The card layer is sticky inside the section and clipped to it.
- Reduced motion fades the cards instead of springing them.

**Why:** It turns a static word list into a preview of real fest moments. (Pictures updated by D-025.)

### D-025 · Topic photos from Unsplash for the word-list cards (exception to D-013)
**Date:** 10 Dec 2026
**Decision:** The organiser didn't want our generated sample posters in the "Choose from" cards, only pictures that actually show each topic. Each word now uses **real approved Archive photos of that event first**, then 4 hand-picked **Unsplash** photos of the topic. The topics are coding screens, competition robots, hackathon rooms, quiz halls, gaming, design sketches, DJ/concert crowds, Indian college friends and tech-event crowds. The IDs are listed in `lib/home/wordPics.ts`; images are hotlinked from `images.unsplash.com` at 480×600 and lazy-loaded.
**Why it's OK:** the Unsplash License allows free commercial use with no permission or attribution needed. We still credit Unsplash in the footer. Only free photos were picked (search filtered to the free licence; no Unsplash+). D-013's "no stock" rule still applies everywhere else: real fest photos replace these automatically as they're approved.
**Update (same day):** Memories now shows objects instead of faces (polaroid, film camera, string lights, confetti). Cards are styled as Fest Pop stickers (coloured mat, 3 px ink outline, mono label strip with the word and 01–04). They're pinned to the screen corners and sized from the screen height, so all four stay fully visible from 320×568 up to 1920×1080.
**Judge answer:** "These are placeholder topic photos under the Unsplash License; once the fest runs, the cards fill with the Archive's own photos of each event."

### D-026 · "Press start" arcade cabinet with Bug Squash replaces the squad pass
**Date:** 10 Dec 2026
**Decision:** The homepage "gift" slot (curved headline + 3D object) now sells **games** instead of teams, because the brief asks for games and the homepage had nothing playable.
- The headline "Bring your whole squad ✦" became **"Press start ✦ Play the fest ✦"** (same scrolling curve).
- The 3D "Squad pass" became a **CSS-3D arcade cabinet** in Fest Pop colours: sun marquee, grape bezel, lilac control panel, pink body with a ₹10 coin door, ink outlines. It tilts with scroll.
- The cabinet screen runs **Bug Squash** (`components/home/BugSquash.tsx`): a 3×3 whack-a-bug, 15 seconds, at a medium pace: each bug stays up 1.4 s at the start, easing to 0.9 s by the end (slowed down after the organiser tried it). Tap or click to play, or press Enter and keys 1–9 in numpad layout. The best score is kept in this browser's localStorage only. A screen-reader announcement reads out the result.
- The CTA is "See the arenas" → /events.

**Why:** It's a live "games and interactive activities" moment on the front page that a judge can play in 15 seconds. It needs no database and stores no personal data.

### D-027 · University logo in "Hosted by"; footer becomes a live "Now boarding" event board
**Date:** 10 Dec 2026
**Decision:**
- **"Hosted by" block:** the official Atharva University logo, on a paper card, replaces the big "Atharva University, Mumbai" text. The logo's maroon lettering disappears on the ink background. The text stays as a screen-reader-only heading.
- **Footer:** the 3D "See you there" book and "Your pass is waiting" are replaced with event information:
  - tiles for events, days and arenas, counted from `lib/events/catalog.ts`
  - Where / When / Entry lines (When shows `FEST.dates`, "Dates TBA" until official)
  - a "Build your pass" CTA and an added Wrapped link
  - an airport-style **"Now boarding" board** (`components/home/FestBoard.tsx`) listing every event's day and time, name, arena and **live seats left** (`useSeats`, refreshed every 30 s), with rows flipping in like split-flap letters. It's labelled "sample schedule" while `SAMPLE_DATA` is on.
- **Credit line:** "Made in Atharva University · Topic photos: Unsplash".

**Why:** The end of the page now answers "what, when, where, how many seats", and shows nothing we can't stand behind.

### D-028 · Line-up cards: sticker style, topic photos, arrows on the cards, "Explore more" card
**Date:** 10 Dec 2026
**Decision:** The homepage line-up slider was reworked after the organiser's review:
- Cards use the Fest Pop sticker style: 3 px ink outline, coloured mat, photo in an outlined window with a `#01` chip, outlined tag pills, and the event's real slot from `lib/events/catalog.ts` (e.g. "Day 1 · 11 AM–1 PM") instead of "Details soon".
- Photos are hand-picked Unsplash topic photos (same set and licence as D-025) instead of generated posters.
- The ← → arrows float on the cards' left and right edges (`Slider controls="sides"`), so they're on screen with the cards. Before, they sat above the row and scrolled away.
- A 7th **"Explore all 9 events"** card links to /events.

### D-029 · Fest kit box rebuilt to match the reference's unboxing sequence
**Date:** 10 Dec 2026
**Decision:** After a frame-by-frame study of the reference box sequence (a canvas image sequence), the CSS-3D box was rebuilt. It's still no images and no libraries, with our own art.
- **Geometry:** a shallow mailer box (520 × 340 × 112) whose lid is hinged at the back and has a rounded front **tuck flap**.
- **Print:** one continuous flowing-band artwork in Fest Pop colours with ink outlines. Each face shows its own window of it, so the bands wrap around the box. Faces get flat ink shading (sides and back darker, no gradients).
- **Inside:** white with halftone dotted bands, like a printed mailer. The kit lies in the tray: QR pass (TEC-0001), stamp passport, event disc, sticker sheet.
- **Scroll story:**
  1. Arrives edge-on and spins to a ¾ view.
  2. The lid opens to 112°.
  3. The kit lifts.
  4. The box squares up with the lid upright.
  5. It pushes in on the lid's centre (scale worked out from the viewport so the lid fills any screen).
  6. The headline page fades in, looking like the inside of the lid.
- **Fixes:** the inner side walls stop 4 px short of the back; with their edge on the hinge line, Chrome's 3D sorting dropped the bottom strip of the open lid. The headline overlay uses `autoAlpha`, so its invisible buttons no longer sit on top of the box.

### D-030 · University page planned; test-mode payments; pen test before launch
**Date:** 10 Dec 2026
**Decision:** 
- The university page becomes a new `/university` route, planned in `docs/08-UNIVERSITY-PAGE-SPEC.md`. It mixes Sweet Tape's About story with its "Pick your player" picker. Only facts from atharvauniversity.org are used, and there are no photos of people.
- Payments run on Razorpay Test Mode, and the pass is emailed.
- A security check of the production deployment comes before launch.
- Order of work: bugs → payments + email → pen test → university page.
- Founding years given by Yash: the Atharva Group of Institutes was founded in 1998, and Atharva College of Engineering started in 1999.

**Why:** 
- The institute can't complete Razorpay KYC, and test keys need none.
- /about is already the fest story in the Sweet Tape About layout (D-014), so the university page needs its own structure.
- The founder's own website gives both 1998 and 1999, which these founding years settle.

### D-031 · Volunteers + door scanner (no separate codes)
**Date:** 11 Dec 2026
**Decision:** Volunteers ask at `/volunteer` (name, Gmail, optional mobile) → organiser approves in
`/admin/volunteers` → we email them the `/scan` link → they sign in with the normal Supabase email
link (same as admin). `/scan` opens only for ADMIN_EMAILS or a `volunteers` row with status
`approved` (`lib/scan/auth.ts`). Scans post to `/api/scan`, which validates the pass on the server
(exists, paid, includes the chosen event) and inserts into `check_ins`; `unique(registration_id,
event_slug)` makes double check-ins impossible and the reply says when and by whom it was first
scanned. Revoke works instantly (status checked on every scan).
**Library:** `jsqr` (Apache-2.0, ~280 KB unpacked, loaded only on /scan when the browser lacks
`BarcodeDetector`, i.e. iPhone Safari). Needed because Safari has no built-in QR detector.
**Why no emailed code:** one less secret to store, expire and leak; can't be forwarded; sign-in is
already rate-limited and verified by Supabase. Service role: `lib/scan/auth.ts` reads one volunteer
row by the session's own email (added to CLAUDE.md).

### D-032 · Scanner sign-in checks name + email on the server
**Date:** 11 Dec 2026
**Decision:** `/scan` no longer sends sign-in links from the browser. The form posts name + email to
`/api/scan/login`, which sends the Supabase email link only if the email is an organiser's or the
name AND email match an `approved` volunteer (name compared case/space-insensitively). Every other
case returns the same "waiting for approval" answer; an unknown email is added to the approval
queue (existing rows are never changed from there). Rate-limited per IP and per email.
**Why:** Yash asked that a wrong name or email must never get a scanner link. Access is still
re-checked on every scan (D-031), so a revoked volunteer stops working instantly.

### D-005 · Plain `<img>` instead of `next/image` for archive photos
**Date:** 4 Dec 2026
**Decision:** Archive photos use `<img loading="lazy">`; the `@next/next/no-img-element` lint rule is off.
**Why:** Photos are already compressed to WebP on the phone (full ≈1600 px, thumb ≈480 px), so server-side optimisation adds little. It also keeps us clear of the Vercel Hobby image-optimisation quota during the demo.

### D-006 · Self-hosted fonts via `next/font/local`
**Date:** 4 Dec 2026
**Decision:** Archivo (variable, wght + wdth) and JetBrains Mono (variable) are shipped as woff2 files in `app/fonts/` (OFL licence files alongside).
**Why:** Builds don't depend on reaching Google Fonts (they failed in a sandboxed build), and `font-stretch: 125%` for the display style needs the width axis, which the self-hosted file includes.

### D-007 · Demo mode on seeded posters
**Date:** 4 Dec 2026
**Decision:** Without Supabase env vars (or with zero approved photos) the Archive shows 16 generated typographic posters (`scripts/make-seed-posters.mjs` → `public/seed/`). Uploads and moderation show a "demo mode" notice.
**Why:** The site always looks complete, the wall is never empty on day one, and anyone can clone and run it with no setup.

### D-033 · Security headers in `next.config.ts`
**Date:** 12 Dec 2026
**Decision:** Every route gets HSTS, `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`,
`Referrer-Policy: strict-origin-when-cross-origin`, and a `Permissions-Policy` that keeps
`camera=(self)` (so the `/scan` QR scanner still works) and denies mic/geolocation/topics.
**No CSP yet:** a wrong Content-Security-Policy silently breaks the live site, and it can't be
tested against production from the build box, so CSP is a separate follow-up to be tested on a
Vercel preview deploy first.
**Why:** The site shipped with no security headers — clickjacking on `/admin`, `/scan`, `/pass`
and missing transport/sniffing protections. Flagged in the pre-judging security review.

### D-034 · Durable rate limiting via Upstash Redis
**Date:** 12 Dec 2026
**Decision:** `lib/rate-limit.ts` now backs its counters with Upstash Redis (`@upstash/redis`,
fixed-window `INCR` + `EXPIRE`, Mumbai `ap-south-1`, free tier) instead of a per-process `Map`.
Counters are shared across all Vercel instances. `rateLimit()` is now `async` (all call sites
`await` it). It **fails open** if Redis is unreachable (availability wins for a live fest) and
**falls back to the old in-memory Map** when `UPSTASH_REDIS_REST_URL`/`_TOKEN` are unset (local
dev / demo), so nothing breaks without the env vars.
**Library:** `@upstash/redis` (MIT) — HTTP-based client, the one Redis style that works on Vercel
serverless/edge (no raw TCP socket).
**Why:** The in-memory limiter reset per serverless instance and per cold start, so the email-send
and sign-in limits didn't hold under a real burst. Flagged in the pre-judging security review.

### D-035 · Content-Security-Policy
**Date:** 12 Dec 2026
**Decision:** `next.config.ts` adds a CSP via the `CSP_REPORT_ONLY` flag. Shipped first as
`Content-Security-Policy-Report-Only` (logs violations, blocks nothing) and verified against
production in the browser — every page checked for console violations — before flipping the flag to
enforce. Relaxations: `script-src`/`style-src 'unsafe-inline'` (Next inlines its hydration script and
GSAP writes inline styles; a nonce would force dynamic rendering and break PPR, and there is no
user-HTML sink); `img-src https:` (cover art from several Apple/Spotify CDNs; images can't execute);
`connect-src` + `wss` to `*.supabase.co`; `media-src https:` (iTunes previews). `frame-ancestors
'none'` backs up the `X-Frame-Options: DENY` from D-033.
**Why:** D-033 deliberately left CSP out because a wrong policy silently breaks the live site and
couldn't be tested from the build box. The Report-Only flag + browser testing closes that gap safely.

### D-036 · Low-severity hardening from the security review
**Date:** 12 Dec 2026
**Decision:** Three low-severity items from the review:
- **Upload MIME sniffing** — `app/api/archive/upload` no longer trusts the browser-declared
  Content-Type; it reads the file's leading magic bytes and requires them to be a real JPEG/PNG/WebP
  that matches the declared type, else 415.
- **Audit-logged deletes** — the permanent `delete` actions in `archive/moderate`, `jukebox/moderate`
  and `admin/volunteers` now write an `audit_log` row (actor, action, detail) so removals are traceable.
- **Stamp secret** — verified against production that `STAMP_SECRET`/`VOTE_SALT` is set (the live site
  rejects a code computed from the public default), so stamp codes are not forgeable. No code change.
**Why:** Defense-in-depth items flagged in the pre-judging review; the key rotation (#8) is handled
manually by the owner.

### D-037 · Hide submitter_hash from the public; origin never from headers in production
**Date:** 12 Dec 2026
**Decision:**
- **submitter_hash** — the public pages read `photos`/`songs` with explicit column lists
  (`PHOTO_PUBLIC_COLUMNS`, `SONG_PUBLIC_COLUMNS`) instead of `*`, and migration
  `20261212000000_hide_submitter_hash.sql` replaces the table-level `SELECT` for anon/authenticated
  with column-level grants that leave the hash out. Server code (service role) still uses it for caps
  and Wrapped. Realtime only sends columns the subscribing role can select.
- **siteOrigin()** — uses `NEXT_PUBLIC_SITE_URL`, then Vercel's `VERCEL_PROJECT_PRODUCTION_URL`;
  only local dev falls back to the request's Host header. Production with neither set fails loudly
  instead of building email/magic-link URLs from spoofable headers.
**Why:** Findings #11 and #13 of the security review. The publishable key is in the browser bundle by
design, so anything the anon role can select is public: the per-device hash let anyone link one
person's anonymous submissions. #12 (seat oversell race) is deferred until the payment gateway is live.

### D-038 · Typed pass codes need a second factor
**Date:** 12 Dec 2026
**Decision:** At the scanner, a QR scan works as before, but a typed `TEC-` code also needs the
attendee's 4-digit pass PIN (random per pass, shown under the QR and in the pass email) or the last
4 digits of their registered phone. Every failure gets the same reply, typed lookups have their own
rate limits, each check-in records how it was made (`check_ins.via`), wrong PINs are audit-logged and
summarised per volunteer in `/admin/volunteers`, and organisers can override after checking an ID.
Migration `20261212010000_scanner_pin.sql`; logic in `lib/scan/typed.ts`.
**Why:** Typed codes are sequential, so a rogue volunteer could look up and check in every attendee.
Fuller reasoning and fest-day guidance are kept in the team's private notes (not in the repository).

### D-039 · Scanner rejects test passes; clearer rejections; every rejected scan logged
**Date:** 12 Dec 2026
**Decision:** The door scanner decides through `lib/scan/decide.ts` before anything is written:
unpaid/refunded/expired → rejected; **test-mode passes (`method = 'test'`) → rejected** ("Test pass,
not valid for entry") unless `SCAN_ACCEPT_TEST_PASSES=on` for a rehearsal; not registered for the
chosen event → rejected. A second scan of the same pass for the same event stays impossible
(`unique(registration_id, event_slug)`) and now shows a red "Already checked in by volunteer
<name> at <time>. Unauthorized pass." (the name comes from the volunteers list; organisers are
labelled "organiser"). Every rejection message ends with "Unauthorized pass." Every scan that doesn't end in a check-in
(invalid, unpaid, test pass, not registered, duplicate, wrong PIN) is written to `audit_log` as
`scan.<result>` with the scanner's email.
**Why:** While `TEST_REGISTRATIONS` is on, anyone can mint a pass marked paid; the gate must not
accept it. Logging rejections closes the gap where repeated scans left no trace.

### D-040 · "Resend my pass" (email only, no OTP)
**Date:** 12 Dec 2026
**Decision:** `/register` (first step) has an "Already registered? Resend my pass" form posting to
`/api/pass/resend`. It emails every valid pass (paid / partially refunded, never test-mode, at most 5)
for that address **to that address only**; the page never shows a pass. The reply is identical
whether or not the email is registered, and the lookup + send run in `after()` so timing doesn't
leak either. Limits: 10 / 10 min per IP, 1 / 5 min and 5 / day per email. Each send is logged to
`audit_log` (`pass.resend` / `pass.resend_failed`, actor `self-service`). The pass email's
"Lost this email?" line now links to `/register#resend`.
**Why no OTP:** a code would go to the same inbox the pass goes to, so it adds a step without adding
proof. An OTP only matters if the pass were shown on screen, which this deliberately doesn't do.

### D-041 · Sign-in links only for allowed people; public sign-ups off
**Date:** 12 Dec 2026
**Decision:** The organiser login no longer calls Supabase from the browser. It posts to
`/api/admin/login`, which sends a magic link only to emails on `ADMIN_EMAILS`, replies identically to
everyone, and is rate-limited (6 / 10 min per IP, 3 / 10 min per email). Public sign-ups are switched
off in Supabase (Authentication → "Allow new users to sign up"), so calling Supabase directly with the
public key can no longer create accounts or send links to strangers. Accounts are created server-side
by `lib/auth/ensure-user.ts` (service role) only for organisers and approved volunteers; both login
routes use `shouldCreateUser: false`. Jukebox and Stamps admin sign-ins now land on their own page.
**Why:** Security finding #14. Anyone could trigger login emails to any address from the fest's
sender (spam, and a drain on the Gmail daily quota that pass emails also need) and create junk accounts.

### D-042 · Teammate passes
**Date:** 12 Dec 2026
**Decision:** The captain registers and pays once, entering each teammate's name, email **and mobile**
(validated; the same teammate on two teams must have the same phone). Every teammate gets **their own
pass** (`member_passes`: own token, Door PIN and code `TEC-0042-2`), emailed after the captain's.
One pass per person per registration: a teammate on two of the captain's teams gets one pass covering
both events. A teammate pass is valid **only at that teammate's team event(s), once each** — it is
rejected at the main gate. Payment status, test mode and refunds follow the captain's registration.
The captain's pass is unchanged: gate + every event in their registration, once each. Someone who is
also a captain elsewhere, or on another captain's team, simply holds several passes; "Resend my pass"
sends all of them. Check-ins are now unique per person per event (`check_ins.member_pass_id`, partial
unique indexes), replacing the old once-per-registration rule. Migration
`20261212020000_teammate_passes.sql`.
**Follow-up:** when Razorpay is wired, the webhook that marks a registration paid must also email the
teammates (`emailTeammates` in the checkout route does this for test registrations).
**Why:** The pass email promised teammates their own pass, but only the captain had one, so a team of
three got one entry and two "Already checked in" at the gate.

### D-043 · No main-gate check-in; passes are scanned at event venues only
**Date:** 12 Dec 2026
**Decision:** Entry to campus is free, so the pass is never shown at the main gate. The scanner's
venue list has only real events (no "Main gate"), and `/api/scan` rejects any scan that doesn't name
a catalogue event. Every pass, captain or teammate, checks in **once at each event it covers**: a
captain in Gaming (solo) and Robo Race (team) is scanned once at each venue; a teammate only at their
team event(s). The pass page and email now say "show this at each event venue, once per event", and
`/admin/volunteers` shows event check-ins only. Supersedes the gate parts of D-031 and D-042.
**Why:** A gate scan nobody needs would confuse volunteers (wrong venue picked) and judges (why does a
free gate need a pass?).

**Planned: time the pass to the schedule.** Each event already has `day`, `start`, `end` and `venue`
in `lib/events/catalog.ts` (placeholders and "TBA" for now). **Whenever the final event schedule is
added, optimise the pass around dates and timings:**
- Pass page and email list the person's events in time order with day, time and venue.
- The scanner defaults to the event that is on now at that time, and warns (or rejects) a scan far
  outside the event's window, e.g. from 30 min before start to the end time.
- Registration warns when two chosen events overlap in time.
- Optional: an "Add to calendar" (.ics) link on the pass, and a reminder email the morning of each day.
Decide the exact window and whether outside-window scans are a warning or a rejection when the
schedule is final.

### D-044 · Atharva University crest in the centre of pass QRs
**Date:** 12 Dec 2026
**Decision:** Pass QRs (pass page, emailed pass, home-page demo) show the university crest (shield,
laurels and red ribbon; the founder's name below is cropped off) on a white tile in the middle,
darkened so the gold laurels don't fade ("option B"). The tile is 26% of the QR width, and these QRs use
error-correction level **H** (rebuilds ~30% of the code) instead of M. Stamps QRs stay plain at level M.
Assets come from `scripts/make-qr-crest.mjs`: `public/atharva/qr-crest.png` for the SVG and a 105 px copy
embedded in `lib/pass/qr-crest.ts` for the email PNG (files in `public/` aren't bundled with server
functions). The email PNG is composited with **pngjs** (pure JS, already installed via `qrcode`, now a
direct dependency) rather than sharp, so no native image library runs at request time.
**Tested:** jsQR (the scanner's own decoder) reads real pass URLs from both the PNG and the SVG at 480,
220, 160 and 130 px with blur; with the crest at 34% it still read. **Phone check (12 Dec):** Yash scanned the
live demo pass with a phone; it opened the pass page.
**Why:** A branded pass looks official, and level H keeps a wide safety margin for cracked screens and glare.

### D-045 · University crest as the browser tab icon
**Date:** 12 Dec 2026
**Decision:** The tab icon (favicon) is the Atharva University crest instead of the default Next.js "N":
`app/favicon.ico` (16/32/48 px), `app/icon.png` (256 px) and `app/apple-icon.png` (180 px, on the paper
colour because iOS fills transparent areas with black). All come from the same darkened crest as the
QR (D-044) via `scripts/make-qr-crest.mjs`; Next.js picks the files up by name, no layout code needed.
**Why:** The default framework icon looked unfinished in every tab and bookmark.

### D-046 · Real pictures for the Wrapped fest statuses
**Date:** 12 Dec 2026
**Decision:** Each of the nine fest statuses has its own picture inside the scalloped sticker badge
(before, nine statuses shared six hand-drawn icons): Arena Hopper kangaroo, Loyal Coder laptop, Night
Owl owl, Crowd Favourite microphone, Shutterbug camera with flash, First-Timer rocket, Campus Roamer
compass, Vibe Curator headphones, Front-Row Fan megaphone. Pictures are **Microsoft Fluent Emoji, Flat
style** (MIT licence, copy in `public/wrapped/status/LICENSE.txt`), checked for scripts and links before
use. Flat, not 3D, because the design system has no gradients or shadows. The status slide picks the
picture by `status.key`, so Wrapped data saved earlier still shows the right picture.
**Why:** Yash wanted recognisable pictures for each role; a free-licence set avoids copyright questions
that images from a web search would raise.

### D-047 · "Share this story" shares the slide you're on
**Date:** 12 Dec 2026
**Decision:** The white "Share this story" pill no longer jumps to the final summary poster. It turns
the slide on screen into a 1080×1920 story image (that slide's own aura behind it, the slide trimmed
of empty space and enlarged, the university chip on top, a "TECHITHON'27 Wrapped" footer) and opens a
sheet with a preview, **Share to story** (the phone's share menu, so Instagram/WhatsApp stories) and
**Download**. The story pauses while the sheet is open. Sharing is a second tap on purpose: phones,
iOS above all, only open the share menu right after a tap, and building the image takes a moment.
The summary poster on the last slide is unchanged. New dependency **modern-screenshot** (MIT, no
dependencies of its own, maintained) snapshots the slide; `connect-src` now also allows the Apple and
Spotify cover-art hosts so a song cover can be copied into the image (if a cover can't be fetched,
the image is still made, without it).
**Tested:** sample Wrapped at 390 px: first stamp, stamp spots, status, photos, disc and receipt
slides each produced their own image with no console errors.
**Why:** People want to post the slide they like (their status, their disc), not only the summary.

### D-048 · Shared slides are short videos with the moving aura
**Date:** 12 Dec 2026
**Decision:** "Share this story" (D-047) now makes a **6-second MP4** (H.264, 1080×1920, 30 fps, about
4.5 MB) instead of a PNG: the slide's thermal aura keeps moving behind the slide, exactly like in the
story. The still parts (slide, university chip, footer) are drawn once; each frame redraws the aura
at half size and scales it up (as the live story does) and lays the still layer on top. Video is
encoded in the browser with WebCodecs through **mediabunny** (MPL-2.0, used unmodified, loaded only
when someone taps Share). A still PNG is made only where the browser can't encode H.264 video.
**Tested:** six slides of the sample Wrapped each produced a 6.0 s, 180-frame H.264 High MP4; frames
at 0.2 s, 2.5 s and 5 s show the aura moving while the slide stays sharp.
**Why:** Yash wanted the background highlights to move in the shared story; Instagram and WhatsApp
stories take MP4 (H.264) video.

### D-049 · Audit must-fixes: safe sign-in redirect, campus Wi-Fi limits, seats can't be sold twice
**Date:** 15 Dec 2026
**Decision (from the 15 Dec repo audit, findings 1, 3 and 4; finding 2, organiser-only test
registrations, waits for the payment gateway):**
- **Sign-in redirect:** `/auth/callback` only accepts `next` = `/scan` or one of the four admin pages.
  The old "starts with / but not //" check let `/\evil.com` through, which browsers read as
  `//evil.com` (verified live: it redirected to an outside site).
- **Campus Wi-Fi:** hundreds of phones share one campus IP, so per-IP limits are now only flood caps
  (scan sign-in 100, admin sign-in 60, resend 100, volunteer 100, waitlist 100, checkout 300 per
  10 min). The real limits are per email (already there) or per phone via the device cookie (new on
  checkout 20, volunteer 5, waitlist 10).
- **Seats:** new SQL function `claim_seats` (migration `20261215000000_claim_seats.sql`) takes a lock
  per event in a fixed order, recounts exactly like `event_seats()`, and inserts the pass's events in
  one transaction; a full event raises `sold_out:<slug>` and nothing is inserted (the registration is
  rolled back, the student sees "X just sold out"). Server only: anon/authenticated can't run it.
**Tested:** redirect rule against 9 inputs; checkout limit locally (25 phones on one IP pass, one
phone is stopped after 20); `claim_seats` rules in PGlite (9/9), and a race on a real Postgres 17:
20 buyers for 1 seat sold **20** seats the old way and **1** with `claim_seats`, 0 deadlocks with
opposite event orders. Applied to production 15 Dec (only `service_role` can execute it).
