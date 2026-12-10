-- TECHITHON'27 · QR stamp spots + "Wrapped on this phone" (D-023)
-- Run once in Supabase → SQL Editor, after the earlier migrations.
-- device_hash = the same salted SHA-256 of the per-browser cookie ID used for upload caps and votes
-- (D-011). No names, emails or locations are stored here: only "this browser scanned spot X at time T".

create table if not exists public.stamps (
  device_hash text not null check (device_hash ~ '^[0-9a-f]{64}$'),
  spot        text not null check (spot ~ '^[a-z0-9-]{1,40}$'),
  created_at  timestamptz not null default now(),
  primary key (device_hash, spot)
);
create index if not exists stamps_spot_idx on public.stamps (spot);

-- Server-only table: no reads or writes from the browser at all.
alter table public.stamps enable row level security;
revoke all on public.stamps from anon, authenticated;

-- Wrapped looks up "everything this phone did": votes need an index by voter.
create index if not exists song_votes_voter_idx on public.song_votes (voter_hash);

-- Link a pass to the phone it was bought on, so a competitor's Wrapped can include it later.
alter table public.registrations add column if not exists device_hash text;
create index if not exists registrations_device_idx on public.registrations (device_hash);
