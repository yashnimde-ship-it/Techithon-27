-- D-042 · Teammate passes. One pass per person per registration: the captain keeps the
-- registration's own pass; every teammate gets their own (token, Door PIN, code TEC-0042-2).
-- A teammate pass is valid only at that teammate's team event(s), once each. Additive except the
-- check_ins uniqueness, which moves from "once per registration" to "once per person".

-- Teammate phone (the captain enters it; used as the Door-PIN fallback for a typed code)
alter table public.team_members
  add column if not exists phone text check (phone is null or phone ~ '^\+91[6-9][0-9]{9}$');

-- One row per teammate per registration (a person on two of the captain's teams has one pass)
create table if not exists public.member_passes (
  id               uuid primary key default gen_random_uuid(),
  registration_id  uuid not null references public.registrations(id) on delete cascade,
  code             text unique not null check (code ~ '^TEC-[0-9]{4,6}-[0-9]{1,2}$'),
  name             text not null check (char_length(name) between 1 and 80),
  email            text not null check (email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$'),
  phone            text check (phone is null or phone ~ '^\+91[6-9][0-9]{9}$'),
  pass_token       text unique not null default replace(gen_random_uuid()::text, '-', ''),
  pass_pin         text not null
    default lpad(((('x' || substr(replace(gen_random_uuid()::text, '-', ''), 1, 7))::bit(28)::int) % 10000)::text, 4, '0')
    check (pass_pin ~ '^[0-9]{4}$'),
  created_at       timestamptz not null default now(),
  unique (registration_id, email)
);
create index if not exists member_passes_email_idx on public.member_passes (lower(email));
create index if not exists member_passes_registration_idx on public.member_passes (registration_id);

-- Which teammate pass each team slot belongs to
alter table public.team_members
  add column if not exists member_pass_id uuid references public.member_passes(id) on delete set null;
create index if not exists team_members_member_pass_idx on public.team_members (member_pass_id);

-- Server-only, like every other registration table
alter table public.member_passes enable row level security;
revoke all on public.member_passes from anon, authenticated;

-- Check-ins: once per PERSON per event. Captain rows have member_pass_id null.
alter table public.check_ins
  add column if not exists member_pass_id uuid references public.member_passes(id) on delete cascade;
alter table public.check_ins drop constraint if exists check_ins_registration_id_event_slug_key;
create unique index if not exists check_ins_captain_once
  on public.check_ins (registration_id, event_slug) where member_pass_id is null;
create unique index if not exists check_ins_member_once
  on public.check_ins (member_pass_id, event_slug) where member_pass_id is not null;
