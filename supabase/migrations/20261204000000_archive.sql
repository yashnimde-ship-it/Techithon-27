-- TECHITHON'27 · The Archive
-- Run in Supabase → SQL Editor (or `supabase db push`). Safe to run once on a fresh project.

-- ── Table ───────────────────────────────────────────────────────────────────
create type photo_status as enum ('pending', 'approved', 'rejected');

create table public.photos (
  id            uuid primary key default gen_random_uuid(),
  number        int unique,
  uploader_name text not null check (char_length(uploader_name) between 1 and 40),
  caption       text check (char_length(caption) <= 120),
  event_slug    text,
  width         int not null check (width > 0),
  height        int not null check (height > 0),
  path_full     text not null,
  path_thumb    text not null,
  status        photo_status not null default 'pending',
  consent       boolean not null check (consent = true),
  created_at    timestamptz not null default now(),
  approved_at   timestamptz
);

create index photos_status_number_idx on public.photos (status, number desc);

create sequence public.photo_number_seq;

-- ── Row Level Security ──────────────────────────────────────────────────────
alter table public.photos enable row level security;

-- Visitors can only ever read approved photos. No anon insert/update/delete:
-- every write goes through Next.js route handlers using the service role.
create policy "public read approved"
  on public.photos for select
  to anon, authenticated
  using (status = 'approved');

-- Explicit grants (Supabase adds broad defaults; RLS still applies on top)
grant select on public.photos to anon, authenticated;
revoke insert, update, delete on public.photos from anon, authenticated;

-- ── Approval: assigns the next display number atomically ───────────────────
create or replace function public.approve_photo(p_id uuid)
returns public.photos
language plpgsql
security definer
set search_path = public
as $$
declare
  result public.photos;
begin
  update public.photos
     set status = 'approved',
         approved_at = now(),
         number = coalesce(number, nextval('public.photo_number_seq'))
   where id = p_id and status = 'pending'
  returning * into result;
  return result;
end;
$$;

revoke all on function public.approve_photo(uuid) from public, anon, authenticated;
grant execute on function public.approve_photo(uuid) to service_role;

-- ── Realtime: approved photos stream to open /archive pages ────────────────
alter publication supabase_realtime add table public.photos;

-- ── Storage buckets ─────────────────────────────────────────────────────────
-- archive-pending: private, only the service role reads/writes (no policies on purpose)
-- archive-public : public read; written only by the service role on approval
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values
  ('archive-pending', 'archive-pending', false, 2097152, array['image/webp', 'image/jpeg', 'image/png']),
  ('archive-public',  'archive-public',  true,  2097152, array['image/webp', 'image/jpeg', 'image/png'])
on conflict (id) do nothing;
