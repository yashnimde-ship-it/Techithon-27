-- D-049: a seat can't be sold twice.
-- Before, checkout counted seats and then inserted in a separate step, so two people paying for the
-- last seat at the same moment both got in. This function does both in ONE transaction: it takes a
-- lock per event (in a fixed order, so two passes with the same events can't deadlock), recounts
-- exactly like event_seats(), and only then inserts. A full event raises 'sold_out:<slug>' and
-- nothing is inserted. Capacities come from the server's catalogue (lib/events/catalog.ts).

create or replace function public.claim_seats(p_registration uuid, p_items jsonb)
returns table (id uuid, event_slug text)
language plpgsql
set search_path = public
as $$
declare
  it jsonb;
  taken bigint;
begin
  for it in select value from jsonb_array_elements(p_items) order by value->>'event_slug' loop
    perform pg_advisory_xact_lock(hashtext('seats:' || (it->>'event_slug')));
    select count(*) into taken
      from registration_items i
      join registrations r on r.id = i.registration_id
     where i.event_slug = it->>'event_slug'
       and i.status = 'active'
       and (r.status in ('paid', 'partially_refunded') or (r.status = 'pending' and r.expires_at > now()));
    if taken >= (it->>'seats')::int then
      raise exception 'sold_out:%', it->>'event_slug' using errcode = 'P0001';
    end if;
  end loop;

  return query
  insert into registration_items as ri (registration_id, event_slug, option_id, amount_paise, team_name)
  select p_registration, x->>'event_slug', x->>'option_id', (x->>'amount_paise')::int, nullif(x->>'team_name', '')
    from jsonb_array_elements(p_items) as x
  returning ri.id, ri.event_slug;
end;
$$;

-- server only (service role); the browser can never call it
revoke all on function public.claim_seats(uuid, jsonb) from public, anon, authenticated;
grant execute on function public.claim_seats(uuid, jsonb) to service_role;
