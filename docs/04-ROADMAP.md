# 04 — Roadmap (4 – 11 Dec 2026)

| Day | Date | Goal | Done when |
|---|---|---|---|
| 1 | Fri 4 Dec | Docs, repo, Next.js scaffold, design tokens, Supabase project + migration | `npm run dev` shows tokens page; `photos` table + buckets exist |
| 2 | Sat 5 Dec | **Archive:** upload flow + admin moderation + List view | Upload from phone → approve → shows in List |
| 3 | Sun 6 Dec | **Archive:** Grid canvas + Gallery view + realtime | All 3 views working; acceptance checks 1–8 pass |
| 4 | Mon 7 Dec | Homepage (hero, countdown, Archive teaser) | Homepage reviewed on phone |
| 5 | Sun 6 Dec ✅ | **Events directory** (`/events`, D-016): filters, cards, pop-up, pass/cart, clash check, waitlist, seats API; `/register` review; registration migration | Add events on a 360 px phone, see clash, review total |
| 5a | Mon 7 Dec | Your details (email code) + Razorpay test checkout + webhook + QR pass (screen + email) | Test UPI payment → Paid → QR pass |
| 5b2 | Tue 8 Dec | Admin: paid/pending/refunded tabs, CSV, full + partial refunds, desk payments; team invites; **door scanner** | Refund a test payment → Refunded; scan a pass |
| 5d | Wed 9 Dec | Deploy to Vercel, Razorpay webhook on the public URL, phone tests | Full flow on mobile data |
| 5b | Fri 4 Dec ✅ | **Fest Jukebox** (`docs/06-JUKEBOX-SPEC.md`), built early | Search + Spotify link → approve → disc live; voting works |
| 5c | Mon 7 Dec | **Wrapped** (`docs/07-WRAPPED-SPEC.md`) | Story slides, hours from check-ins, fest twin, share card, demo mode |
| 6 | Wed 9 Dec | One game + leaderboard; university promo section | One game playable, scores saved |
| 7 | Thu 10 Dec | Mobile pass, Lighthouse, bug fixes, seed real content, wake Supabase, rehearse | Full demo run ×2 without errors |
| — | **Fri 11 Dec** | **Presentation** | 🏆 |

## Order of work from 10 Dec evening (agreed with Yash)

1. **Fix visual bugs** from screenshots, one at a time, each checked in the real Chrome.
2. **Test payment gateway + email.** The institute can't do Razorpay KYC, so:
   - registration runs on **Razorpay Test Mode** (`rzp_test_` keys work without KYC);
   - the webhook marks the registration Paid;
   - the QR pass is **emailed** (Gmail app password, `lib/pass/mailer.ts`, D-017).
   - The site labels it clearly as a test payment, and no real money moves.
   - Done when: a test UPI/card payment → Paid → pass email arrives, on a phone.
   - `TEST_REGISTRATIONS=on` comes out of `.env` once the gateway works.
3. **Security check (pen test) of the production deployment**, before it goes live. Only our own Vercel URL and our own Supabase project are tested. Check:
   - RLS on every table, as anon and as another user;
   - that the service-role key never reaches the browser;
   - auth on the admin pages and APIs;
   - rate limits;
   - forged webhook signatures and stamp codes;
   - IDOR on pass tokens;
   - XSS in names, captions and song titles;
   - upload type and size checks;
   - security headers;
   - leaked secrets in the client bundle and git history.
4. **Future plan:** the university page (`docs/08-UNIVERSITY-PAGE-SPEC.md`).

## Day 1 tasks

- [ ] GitHub repo created; this folder pushed
- [ ] `npx create-next-app@latest` (TypeScript, App Router, Tailwind, ESLint) inside the repo
- [ ] Install: `gsap lenis @supabase/supabase-js @supabase/ssr browser-image-compression`
- [ ] `styles/globals.css` tokens + fonts via `next/font/google` (Archivo, JetBrains Mono)
- [ ] Grain overlay + `Nav` with `BracketLink`s in `app/layout.tsx`
- [ ] Supabase project (region: **Mumbai `ap-south-1`**, closest to users)
- [ ] Run the migration from `01-ARCHITECTURE.md`; create the two buckets
- [ ] `.env.local` filled; `.env.local` in `.gitignore`
- [ ] Deploy empty shell to Vercel (catch deploy issues on Day 1, not Day 7)

## Demo script (rehearse on 10 Dec)

1. Hand the judge a phone/QR code → homepage loads (≈ 10 s)
2. `[ ARCHIVE ]` → drag the grid, switch to List, then Gallery (≈ 30 s)
3. Judge uploads a selfie → presenter approves on laptop → it appears live (≈ 40 s)
4. Register for an event → QR ticket email arrives (≈ 40 s)
5. Play a game → leaderboard (≈ 30 s)
6. Close on the university promo section + "₹0 to run, DPDPA-aware" (≈ 20 s)

## Parked for later (only after the core brief is done)

| Feature | Where | Notes |
|---|---|---|
| Jukebox: pick any 30 s from a YouTube link | `docs/06-JUKEBOX-SPEC.md` §7c | Visible YouTube player required; Data API key; ~½ day |
| **Pass timed to the event schedule** (when the final schedule is added) | `docs/05-DECISIONS.md` D-043 | Fill `day`/`start`/`end`/`venue` in `lib/events/catalog.ts`; pass lists events in time order; scanner defaults to the event on now and flags scans outside its window; clash warning at registration; optional .ics + morning reminder; ~½ day |

## 4 Dec — Homepage + "Fest Pop" restyle (D-012)
- [x] Design system rewritten (02-DESIGN-SYSTEM.md), CLAUDE.md rules updated, Caveat added
- [x] Archive, Jukebox, forms and admin moved to pills / rounded tiles; seed posters recoloured
- [x] Homepage: hero (flying objects), marquee, line-up drift, pinned "How it works" fan, play zone, word list, falling pills, Atharva, register teaser, FAQ, footer
- [x] Lenis ↔ GSAP ScrollTrigger synced; reduced-motion = static
- [ ] Replace PLACEHOLDER content in `lib/home/content.ts` (official dates, line-up, Atharva copy/photos)
- [x] Homepage v2 (D-013): reference matched section by section with our own CSS-3D art and live Jukebox/Archive data
- [ ] Add real campus / past-fest photos (team) to the Atharva section
- [x] /about page from the sweet-tape.com reference (D-014): pull-tab menu, lanyard pass, collage, wave ribbon, arena switcher, sideways sentence, falling discs
- [ ] Fill /about with confirmed fest + Atharva facts and team photos
