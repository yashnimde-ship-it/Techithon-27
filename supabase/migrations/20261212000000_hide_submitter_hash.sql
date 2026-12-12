-- D-037 · Keep submitter_hash server-only.
-- The public (anon/authenticated) roles may read approved photos and songs, but not the per-device
-- hash: exposing it lets anyone link a person's photos, songs and dedications together.
-- Column-level SELECT replaces the table-level grant. The service role (server code) is unaffected.
-- Realtime also only sends columns the subscribing role can select.

revoke select on public.photos from anon, authenticated;
grant select (id, number, uploader_name, caption, event_slug, width, height, path_full, path_thumb,
              status, consent, created_at, approved_at)
  on public.photos to anon, authenticated;

revoke select on public.songs from anon, authenticated;
grant select (id, number, source, external_id, title, artist, cover_url, preview_url, external_url,
              added_by, dedication, votes, status, created_at, approved_at)
  on public.songs to anon, authenticated;

-- Roll back (if ever needed):
--   grant select on public.photos to anon, authenticated;
--   grant select on public.songs  to anon, authenticated;
