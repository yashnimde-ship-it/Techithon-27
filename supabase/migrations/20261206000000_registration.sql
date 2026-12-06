-- TECHITHON'27 · Registration, payments, refunds (docs/08-REGISTRATION-SPEC.md)
-- Run once in Supabase → SQL Editor, after the archive and jukebox migrations.
-- Event content (names, fees, seats) lives in lib/events/catalog.ts; the DB only stores who registered.
-- The browser never touches these tables: every read/write goes through app/api/** with the service role.

create type reg_status as enum (
  'pending',            -- checkout opened, seat held until expires_at
  'paid',               -- Razorpay payment.captured (signature verified) or desk payment
  'failed',             -- payment failed
  'expired',            -- pending too long; seats released
  'refund_processing',  -- refund requested from Razorpay, waiting for refund.processed
  'refunded',           -- everything refunded
  'partially_refunded'  -- some events refunded, rest still valid
);
create type item_status as enum ('active', 'refund_processing', 'refunded');
create type pay_channel as enum ('online', 'desk');

create sequence public.registration_number_seq;

create table public.registrations (
  id                  uuid primary key default gen_random_uuid(),
  code                text unique not null
                        default 'TEC-' || lpad(nextval('public.registration_number_seq')::text, 4, '0'),
  name                text not null check (char_length(name) between 2 and 80),
  email               text not null check (email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$'),
  phone               text not null check (phone ~ '^\+91[6-9][0-9]{9}$'),
  college             text not null check (char_length(college) between 2 and 120),
  year                text check (char_length(year) <= 20),
  status              reg_status not null default 'pending',
  channel             pay_channel not null default 'online',
  amount_paise        int not null check (amount_paise >= 0),
  razorpay_order_id   text unique,
  razorpay_payment_id text unique,
  method              text,                 -- upi / card / netbanking / cash (desk)
  pass_token          text unique not null default replace(gen_random_uuid()::text, '-', ''),
  marked_by           text,                 -- volunteer/admin email for desk payments
  created_at          timestamptz not null default now(),
  expires_at          timestamptz not null default now() + interval '15 minutes',
  paid_at             timestamptz
);
create index registrations_status_idx on public.registrations (status, created_at desc);
create index registrations_email_idx on public.registrations (lower(email));

create table public.registration_items (
  id              uuid primary key default gen_random_uuid(),
  registration_id uuid not null references public.registrations(id) on delete cascade,
  event_slug      text not null,
  option_id       text not null,
  amount_paise    int not null check (amount_paise >= 0),
  team_name       text check (char_length(team_name) <= 60),
  status          item_status not null default 'active',
  unique (registration_id, event_slug)
);
create index registration_items_event_idx on public.registration_items (event_slug, status);

-- Team members (captain is the registration itself). Invite link carries invite_token.
create table public.team_members (
  id           uuid primary key default gen_random_uuid(),
  item_id      uuid not null references public.registration_items(id) on delete cascade,
  name         text check (char_length(name) <= 80),
  email        text,
  invite_token text unique not null default replace(gen_random_uuid()::text, '-', ''),
  joined_at    timestamptz
);

create table public.waitlist (
  id         uuid primary key default gen_random_uuid(),
  event_slug text not null,
  name       text not null check (char_length(name) between 2 and 60),
  email      text not null check (email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$'),
  created_at timestamptz not null default now(),
  unique (event_slug, email)
);

create table public.refunds (
  id                 uuid primary key default gen_random_uuid(),
  registration_id    uuid not null references public.registrations(id) on delete cascade,
  item_id            uuid references public.registration_items(id) on delete set null, -- null = full refund
  amount_paise       int not null check (amount_paise > 0),
  reason             text not null check (char_length(reason) between 3 and 200),
  razorpay_refund_id text unique,   -- null for desk/cash refunds
  status             text not null default 'processing' check (status in ('processing', 'processed', 'failed')),
  created_by         text not null,
  created_at         timestamptz not null default now(),
  processed_at       timestamptz
);

-- Every status change: who, when, why
create table public.audit_log (
  id              bigint generated always as identity primary key,
  actor           text not null,           -- admin email, 'razorpay-webhook' or 'system'
  action          text not null,
  registration_id uuid references public.registrations(id) on delete set null,
  detail          jsonb not null default '{}',
  created_at      timestamptz not null default now()
);

-- Lock everything: only the service role (server) can read or write
alter table public.registrations enable row level security;
alter table public.registration_items enable row level security;
alter table public.team_members enable row level security;
alter table public.waitlist enable row level security;
alter table public.refunds enable row level security;
alter table public.audit_log enable row level security;
revoke all on public.registrations, public.registration_items, public.team_members,
  public.waitlist, public.refunds, public.audit_log from anon, authenticated;

-- Public seat counts: only per-event numbers, never names or emails
create or replace function public.event_seats()
returns table (event_slug text, taken bigint)
language sql
stable
security definer
set search_path = public
as $$
  select i.event_slug, count(*)
  from registration_items i
  join registrations r on r.id = i.registration_id
  where i.status = 'active'
    and (r.status in ('paid', 'partially_refunded') or (r.status = 'pending' and r.expires_at > now()))
  group by i.event_slug;
$$;
revoke all on function public.event_seats() from public;
grant execute on function public.event_seats() to anon, authenticated;
