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

### D-003 · Design system "Riso Archive"
**Decision:** Archivo (Expanded for display) + JetBrains Mono; paper/ink/signal-orange palette; duotone photos with colour on hover.
**Why:** Makes random student photos look like one series; monospace catalogue feel matches the Archive concept and carries across the whole site.

### D-004 · Supabase region Mumbai (ap-south-1)
**Why:** Lowest latency for students on Indian mobile networks.

---

## Free-tier limits (fill in from official pricing pages before 10 Dec)

| Service | Limit that matters | Value | Checked on |
|---|---|---|---|
| Supabase | Storage | | |
| Supabase | Egress / bandwidth | | |
| Supabase | Inactivity pause | | |
| Vercel Hobby | Bandwidth / function invocations | | |
| Resend | Emails per day | | |
