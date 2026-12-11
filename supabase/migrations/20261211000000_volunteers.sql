-- Volunteers and door check-ins (D-031).
-- Volunteers ask to help at /volunteer; an organiser approves them in /admin/volunteers.
-- Approved volunteers sign in with the normal email link and get /scan, which checks passes in.
-- Both tables are server-only: RLS on, no policies, no grants to anon/authenticated.

do $$ begin
  create type volunteer_status as enum ('pending', 'approved', 'rejected', 'revoked');
exception when duplicate_object then null; end $$;

create table if not exists public.volunteers (
  id          uuid primary key default gen_random_uuid(),
  name        text not null check (char_length(name) between 2 and 80),
  email       text not null unique check (email = lower(email) and email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$'),
  phone       text check (phone is null or phone ~ '^\+91[6-9][0-9]{9}$'),
  status      volunteer_status not null default 'pending',
  decided_by  text,
  decided_at  timestamptz,
  created_at  timestamptz not null default now()
);
create index if not exists volunteers_status_idx on public.volunteers (status, created_at);

-- One check-in per pass per gate/event. 'gate' = main entry; otherwise an event slug.
create table if not exists public.check_ins (
  id               uuid primary key default gen_random_uuid(),
  registration_id  uuid not null references public.registrations(id) on delete cascade,
  event_slug       text not null default 'gate' check (event_slug ~ '^[a-z0-9-]{2,40}$'),
  scanned_by       text not null,
  created_at       timestamptz not null default now(),
  unique (registration_id, event_slug)
);
create index if not exists check_ins_event_idx on public.check_ins (event_slug, created_at);

alter table public.volunteers enable row level security;
alter table public.check_ins  enable row level security;
revoke all on public.volunteers from anon, authenticated;
revoke all on public.check_ins  from anon, authenticated;
