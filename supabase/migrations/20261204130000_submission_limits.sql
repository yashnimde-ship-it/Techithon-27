-- TECHITHON'27 · per-person submission caps (D-011)
-- submitter_hash = salted SHA-256 of a random per-browser cookie ID (no personal data).
-- Used only by the server to cap uploads: 3 photos and 2 songs per person (pending + approved).

alter table public.photos add column if not exists submitter_hash text;
alter table public.songs  add column if not exists submitter_hash text;

create index if not exists photos_submitter_idx on public.photos (submitter_hash, status);
create index if not exists songs_submitter_idx  on public.songs  (submitter_hash, status);
