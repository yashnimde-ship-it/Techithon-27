# 08 — University page (`/university`) · FUTURE PLAN

**Status:** planned, not started. Build only after the three steps in `04-ROADMAP.md` → "Order of work from 10 Dec evening" are done:
1. bug fixes,
2. test payment gateway + email,
3. security check of the production site.

**Goal:** promote Atharva University, as the brief asks, with a page that uses only official facts.

**References** (interactions only, never their assets, fonts, text or art; D-025 rules apply):
- Sweet Tape's About page (sweet-tape.com/about): the story layout.
- Sweet Tape's Our Family page (sweet-tape.com/products) and its product pages: the "Pick your player" picker and the detail page.

## Why a new page, not the existing /about

`/about` already follows the Sweet Tape About layout (D-014) and is about the fest. Reusing that layout for the university would make two pages look like twins. Instead, `/university` mixes the About **story** with the Our Family **picker**.

It is linked from:
- the site nav,
- the PULL ME tag (`components/about/PullTab.tsx`),
- the Atharva logo card on the homepage (`components/home/Closing.tsx`).

## Sections

| # | Section | Based on | Content (official facts only) |
|---|---|---|---|
| 1 | **Hero** | About hero (curved giant title with paper scraps) | Title: "ONE CAMPUS / ELEVEN SCHOOLS". Scraps we draw: a gazette-style clipping ("Maharashtra Act No. XV of 2024"), the Atharva logo sticker, a Malad address tag. The bottom edge curves into the next colour. |
| 2 | **Story rows** | Numbered pill rows that slide sideways on scroll | **01** 1998: Atharva Group of Institutes founded → **02** 1999: Atharva College of Engineering starts → **03** 2003: Atharva Institute of Management Studies → **04** 2024: Maharashtra Act No. XV → **05** 2025: Atharva University opens |
| 3 | **"That's why Atharva University exists"** | Big statement, sticker in the middle, object rising | The logo rises through the text, with a "UGC recognised" stamp. "Maharashtra's first self-financed private vertical university", credited as the university's own description. |
| 4 | **Chancellor sheet** | Graph-paper sheet with taped items | "Founder & Chancellor: Shri Sunil Rane". Also Executive President, Atharva Group of Institutes, and Founder Secretary, Atharva Educational Trust. **No photo:** a monogram badge plus a hand note. |
| 5 | **Approvals arc** | Curved text with floating icon cards | Text: "Eleven schools. One campus in Malad." Four cards: UGC · Council of Architecture (School of Architecture) · Bar Council of India (School of Law) · NEP 2020 aligned |
| 6 | **Pick your school** ⭐ | "Pick your player" | 11 school discs in a row. Hovering one repaints the section in that school's colour and grows the disc. Clicking opens the in-page detail panel. On a phone the discs sit in a swipeable snap row. |
| 7 | **Closing** | About CTA | Round "Visit official site ↗" button, "Build your pass" button, footer |

### School detail panel (in place, not 11 new pages)

- A giant word behind the disc, for example "THE BUILDERS" (Engineering) or "THE ADVOCATES" (Law).
- **The siblings:** the school's programmes as cards.
- **Super powers:** a vertical card stack of specialisations.
- **Duration chips:** shown only where the programme's own page states a duration.
- **Next up →** goes to the next school. **Official page ↗** links to the school's page on atharvauniversity.org.

## Data (`lib/university/schools.ts`, each item with its source URL)

Source: atharvauniversity.org (home page, /ug/, /postgraduate-programs/, /leadership/, /mba/), read on 10 Dec 2026.

| School | Programmes |
|---|---|
| Engineering & Technology | B.Tech (4 yrs): AI & ML, AI & DS, CSE (Cyber Security), Robotics & Automation, IT, CE, EXTC, E-CS, Electrical, Civil · B.Tech Lateral Entry · M.Tech (Computer Engg; Micro Electronics & VLSI) · PhD |
| Business Management | BBA (3 yrs) · BBA+MBA Integrated (5 yrs) · MBA (2 yrs, 6 trimesters; Ops, IT, Finance, Marketing, HR; CAT/CMAT/NMAT/GRE/PERA CET/MH CET/AU-AIET + PI) · MBA for Working Executives · PhD |
| Computer Science & Application | BCA · MCA · B.Sc Data Science (3 yrs) · M.Sc Data Science |
| Architecture & Planning | B.Arch (5 yrs), COA approved |
| Law | BA LL.B (5 yrs) · LL.B (3 yrs), BCI approved |
| Design | B.Des (4 yrs): Fashion, Product, Visual Communication (+ Interior on home page) · BA Fashion Styling & Communication |
| Hospitality Studies | B.Sc Hospitality Studies · BA Culinary Arts |
| Film Making | BA Film Making (3 yrs) |
| Humanities & Social Science | BA: Psychology, English, Economics, Media & Communication, Political Science · MA: English, Economics, Psychology, Political Science · PhD |
| Drama & Performing Arts | BPA: Drama & Theatre, Dance, Music |

The 11th school: the home page banner also lists Media & Communication. Count schools again from the official site before building.

### Rules

- No fees, intake or placement numbers: the official site publishes none.
- Don't copy the PG page's durations (it says MBA 4 yrs, MCA 3 yrs, MA 4 yrs). They contradict the programme pages.
- Founding years come from the user (10 Dec 2026): group 1998, engineering college 1999.

## Build notes

- Fest Pop tokens and our three fonts. 11 schools but about 8 colours, so repeated colours get a pattern overlay.
- GSAP ScrollTrigger plus the Lenis setup we already use. `prefers-reduced-motion` gives a static layout. Check at 360 px.

## Likely judge questions

- **"Isn't this a copy of Sweet Tape?"** Only the interactions are reused; the copy and art are our own.
- **"Are the facts real?"** Every fact links back to atharvauniversity.org.

## Acceptance checklist

- [ ] All 7 sections render at 360 px and on desktop with no overflow
- [ ] Hover/tap recolours the picker; the detail panel opens and closes with the keyboard (Esc), and focus returns to the disc
- [ ] Every programme matches the official site; no fees or intake shown
- [ ] Reduced motion: static and readable
- [ ] Linked from nav, PULL ME tag and the homepage logo card
