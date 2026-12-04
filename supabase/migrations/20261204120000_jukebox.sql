-- TECHITHON'27 · Fest Jukebox (docs/06-JUKEBOX-SPEC.md)
-- Run once in Supabase → SQL Editor, after 20261204000000_archive.sql.

create type song_source as enum ('itunes', 'spotify');

create table public.songs (
  id            uuid primary key default gen_random_uuid(),
  number        int unique,
  source        song_source not null,
  external_id   text not null,
  title         text not null check (char_length(title) between 1 and 160),
  artist        text not null check (char_length(artist) between 1 and 160),
  cover_url     text not null,
  preview_url   text,
  external_url  text not null,
  added_by      text not null check (char_length(added_by) between 1 and 40),
  dedication    text check (char_length(dedication) <= 80),
  votes         int not null default 0,
  status        photo_status not null default 'pending',
  created_at    timestamptz not null default now(),
  approved_at   timestamptz,
  unique (source, external_id)
);

create index songs_status_number_idx on public.songs (status, number desc);
create sequence public.song_number_seq;

alter table public.songs enable row level security;
create policy "public read approved songs"
  on public.songs for select
  to anon, authenticated
  using (status = 'approved');
grant select on public.songs to anon, authenticated;
revoke insert, update, delete on public.songs from anon, authenticated;

-- Votes: never readable by the public (voter_hash stays private); counts live on songs.votes
create table public.song_votes (
  song_id    uuid not null references public.songs(id) on delete cascade,
  voter_hash text not null,
  created_at timestamptz not null default now(),
  primary key (song_id, voter_hash)
);
alter table public.song_votes enable row level security;
revoke all on public.song_votes from anon, authenticated;

create or replace function public.sync_song_votes()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if tg_op = 'INSERT' then
    update public.songs set votes = votes + 1 where id = new.song_id;
  elsif tg_op = 'DELETE' then
    update public.songs set votes = greatest(votes - 1, 0) where id = old.song_id;
  end if;
  return null;
end;
$$;

create trigger song_votes_sync
after insert or delete on public.song_votes
for each row execute function public.sync_song_votes();

create or replace function public.approve_song(p_id uuid)
returns public.songs
language plpgsql
security definer
set search_path = public
as $$
declare
  result public.songs;
begin
  update public.songs
     set status = 'approved',
         approved_at = now(),
         number = coalesce(number, nextval('public.song_number_seq'))
   where id = p_id and status = 'pending'
  returning * into result;
  return result;
end;
$$;

revoke all on function public.approve_song(uuid) from public, anon, authenticated;
revoke all on function public.sync_song_votes() from public, anon, authenticated;
grant execute on function public.approve_song(uuid) to service_role;

-- Realtime: approvals and live vote counts (songs.votes updates)
alter publication supabase_realtime add table public.songs;
