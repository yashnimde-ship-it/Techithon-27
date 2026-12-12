-- D-038 · Second factor for typed pass codes, and a record of how each check-in happened.
-- Additive and safe to run before the matching code deploys (old code never reads these columns).

-- A random 4-digit PIN per pass, shown under the QR on the pass page and in the pass email.
-- Built from gen_random_uuid() (crypto-random, no extension needed). A volatile default is
-- evaluated per row, so existing registrations each get their own PIN too.
alter table public.registrations
  add column if not exists pass_pin text not null
    default lpad(((('x' || substr(replace(gen_random_uuid()::text, '-', ''), 1, 7))::bit(28)::int) % 10000)::text, 4, '0')
    check (pass_pin ~ '^[0-9]{4}$');

-- How the check-in was made: camera QR, typed code + PIN, or an organiser's typed override.
alter table public.check_ins
  add column if not exists via text not null default 'qr'
    check (via in ('qr', 'code', 'code-admin'));

-- registrations and check_ins stay fully revoked from anon/authenticated (see earlier migrations),
-- so the PIN is only ever readable by server code.
