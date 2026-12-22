-- Ops desk: edit, delete and cancel gigs.
-- Delete only while a gig is in setup with no gate ticked; anything further
-- along is cancelled with a reason, so who ticked what is never erased.

alter table public.ops_gigs drop constraint ops_gigs_stage_check;
alter table public.ops_gigs add constraint ops_gigs_stage_check check (stage in ('setup', 'live', 'closed', 'cancelled'));
alter table public.ops_gigs add column cancel_reason text not null default '' check (char_length(cancel_reason) <= 500);

create or replace function public.guard_gig_delete()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if old.stage <> 'setup' or exists (select 1 from public.ops_gates where gig_id = old.id) then
    raise exception 'Only a gig in setup with no gate ticked can be deleted. Cancel it instead.' using errcode = 'P0001';
  end if;
  return old;
end $$;
create trigger ops_gigs_delete before delete on public.ops_gigs
for each row execute function public.guard_gig_delete();

create or replace function public.guard_gig_stage()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if old.stage in ('closed', 'cancelled') and new.stage <> old.stage then
    raise exception 'A closed or cancelled gig stays that way. Log a new gig instead.' using errcode = 'P0001';
  end if;
  if new.stage = 'cancelled' and old.stage <> 'cancelled' and char_length(trim(new.cancel_reason)) < 3 then
    raise exception 'Give a reason for cancelling.' using errcode = 'P0001';
  end if;
  if new.stage = 'live' and old.stage <> 'live' and not public.ops_gig_ready(new.id) then
    raise exception 'Every gate must be done, and every agent card-checked, before this gig goes live.' using errcode = 'P0001';
  end if;
  if new.stage = 'closed' and old.stage <> 'closed' and (select count(*) from public.ops_gates
       where gig_id = new.id and gate in ('delivered', 'invoiced', 'paid')) < 3 then
    raise exception 'Mark delivered, invoiced and agents paid before closing.' using errcode = 'P0001';
  end if;
  return new;
end $$;

create or replace function public.ops_weekly_summary()
returns void language plpgsql security definer set search_path = public as $$
declare
  body text := '';
  g record;
  missing text;
begin
  for g in select * from public.ops_gigs where stage not in ('closed', 'cancelled') order by created_at loop
    select string_agg(x, ', ') into missing
    from unnest(case when g.stage = 'live' then array['delivered', 'invoiced', 'paid']
                     else array['brief', 'instrument', 'authority', 'payment', 'safety'] end) x
    where not exists (select 1 from public.ops_gates where gig_id = g.id and gate = x);
    body := body || E'\n' || g.ref || ' · ' || g.title || ' · ' || upper(g.stage)
         || coalesce(' · open: ' || missing, '')
         || case when g.stage = 'setup' and exists (select 1 from public.ops_gig_agents a where a.gig_id = g.id and not public.ops_agent_ready(a.agent_id))
                 then ' · agents not card-checked' else '' end
         || case when g.issues <> '' then ' · issues logged' else '' end;
  end loop;
  perform public.send_check_alert(
    'Eri ops: weekly compliance summary',
    'Open gigs' || coalesce(nullif(body, ''), E'\nNone.') || E'\n\n'
    || 'Alerts in the last 7 days: ' || (select count(*) from public.check_alerts where at > now() - interval '7 days') || E'\n'
    || 'Reports in the last 7 days: ' || (select count(*) from public.check_reports where at > now() - interval '7 days') || E'\n\n'
    || 'Ops desk: https://www.useeri.com/studio/ops');
end $$;

revoke execute on function public.guard_gig_delete(), public.guard_gig_stage(), public.ops_weekly_summary() from public, anon, authenticated;
