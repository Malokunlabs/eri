-- Eri Ops Outpost: every gig is logged here and passes the same gates before
-- any agent goes out in Eri's name or a client's. It tracks the live work,
-- the close and what each gig gave back (the value loop).

-- ---------------------------------------------------------------------------
-- The ops team: Eri admins, plus emails allowed in before they first sign in
-- ---------------------------------------------------------------------------

create table public.eri_admin_emails (
  email text primary key check (email = lower(email) and position('@' in email) > 1)
);
insert into public.eri_admin_emails (email) values
  ('logor@useeri.com'), ('michael@useeri.com'), ('promise@useeri.com')
on conflict do nothing;
alter table public.eri_admin_emails enable row level security;
revoke all on public.eri_admin_emails from anon, authenticated;

create or replace function public.is_eri_admin()
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.eri_admins where user_id = auth.uid())
      or exists (select 1 from auth.users u join public.eri_admin_emails e on e.email = lower(u.email)
                 where u.id = auth.uid() and coalesce(u.is_anonymous, false) = false);
$$;

-- ---------------------------------------------------------------------------
-- Gigs, gates, agents, value loop
-- ---------------------------------------------------------------------------

create table public.ops_gigs (
  id uuid primary key default gen_random_uuid(),
  ref text not null unique check (char_length(ref) between 3 and 40),
  title text not null check (char_length(title) between 1 and 160),
  client text not null default '' check (char_length(client) <= 120),
  programme_ref text not null default '' check (char_length(programme_ref) <= 40),
  round_ref text not null default '' check (char_length(round_ref) <= 40),
  gig_type text not null default '' check (char_length(gig_type) <= 60),
  place text not null default '' check (char_length(place) <= 120),
  start_date date,
  end_date date,
  spots int check (spots between 0 and 100000),
  budget_line text not null default '' check (char_length(budget_line) <= 120),
  owner text not null default '' check (char_length(owner) <= 120),
  study_id uuid references public.studies (id) on delete set null,
  stage text not null default 'setup' check (stage in ('setup', 'live', 'closed')),
  issues text not null default '' check (char_length(issues) <= 4000),
  created_by uuid references auth.users (id) on delete set null default auth.uid(),
  created_at timestamptz not null default now()
);

-- Before deployment: brief, instrument, authority, payment, safety.
-- At close: delivered, invoiced, paid. The agents gate is worked out live.
create table public.ops_gates (
  gig_id uuid not null references public.ops_gigs (id) on delete cascade,
  gate text not null check (gate in ('brief', 'instrument', 'authority', 'payment', 'safety', 'delivered', 'invoiced', 'paid')),
  note text not null default '' check (char_length(note) <= 1000),
  done_by uuid references auth.users (id) on delete set null default auth.uid(),
  done_by_email text,
  done_at timestamptz not null default now(),
  primary key (gig_id, gate)
);

create table public.ops_gig_agents (
  gig_id uuid not null references public.ops_gigs (id) on delete cascade,
  agent_id uuid not null references public.agents (id) on delete cascade,
  added_at timestamptz not null default now(),
  primary key (gig_id, agent_id)
);

create table public.ops_values (
  id uuid primary key default gen_random_uuid(),
  gig_id uuid not null references public.ops_gigs (id) on delete cascade,
  kind text not null check (kind in ('earners', 'proofs', 'ask_eri', 'content', 'referral', 'next_brief')),
  qty int not null default 1 check (qty between 0 and 1000000),
  note text not null default '' check (char_length(note) <= 500),
  added_by uuid references auth.users (id) on delete set null default auth.uid(),
  added_at timestamptz not null default now()
);

create index on public.ops_gigs (stage, created_at desc);
create index on public.ops_values (gig_id);

-- Who ticked a gate is always the signed-in person, never typed.
create or replace function public.stamp_gate()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  new.done_by := auth.uid();
  new.done_by_email := (select email from auth.users where id = auth.uid());
  new.done_at := now();
  return new;
end $$;
create trigger ops_gates_stamp before insert or update on public.ops_gates
for each row execute function public.stamp_gate();

-- An agent is ready when their card is active, their field app is connected
-- and their card has passed at least one real check.
create or replace function public.ops_agent_ready(aid uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from public.agents a
    where a.id = aid and a.card_status = 'active' and a.status = 'active'
      and exists (select 1 from public.cards k where k.agent_id = a.id and k.lost_at is null)
      and exists (select 1 from public.check_log l where l.agent_id = a.id and l.result = 'active')
  );
$$;

create or replace function public.ops_gig_ready(gid uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select (select count(*) from public.ops_gates where gig_id = gid
            and gate in ('brief', 'instrument', 'authority', 'payment', 'safety')) = 5
     and exists (select 1 from public.ops_gig_agents where gig_id = gid)
     and not exists (select 1 from public.ops_gig_agents where gig_id = gid and not public.ops_agent_ready(agent_id));
$$;

-- No gig goes live with a gate open, and none closes before it is delivered,
-- invoiced and paid.
create or replace function public.guard_gig_stage()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if new.stage = 'live' and old.stage <> 'live' and not public.ops_gig_ready(new.id) then
    raise exception 'Every gate must be done, and every agent card-checked, before this gig goes live.' using errcode = 'P0001';
  end if;
  if new.stage = 'closed' and old.stage <> 'closed' and (select count(*) from public.ops_gates
       where gig_id = new.id and gate in ('delivered', 'invoiced', 'paid')) < 3 then
    raise exception 'Mark delivered, invoiced and agents paid before closing.' using errcode = 'P0001';
  end if;
  return new;
end $$;
create trigger ops_gigs_stage before update on public.ops_gigs
for each row execute function public.guard_gig_stage();

-- ---------------------------------------------------------------------------
-- Weekly compliance summary, Mondays 08:00 Lagos, to Logor and Michael O
-- ---------------------------------------------------------------------------

create or replace function public.ops_weekly_summary()
returns void language plpgsql security definer set search_path = public as $$
declare
  body text := '';
  g record;
  missing text;
begin
  for g in select * from public.ops_gigs where stage <> 'closed' order by created_at loop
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

do $$ begin
  create extension if not exists pg_cron;
  perform cron.schedule('eri-ops-weekly', '0 7 * * 1', 'select public.ops_weekly_summary()');
exception when others then
  raise notice 'pg_cron not available here; weekly summary not scheduled.';
end $$;

-- ---------------------------------------------------------------------------
-- Access: the ops team only
-- ---------------------------------------------------------------------------

alter table public.ops_gigs enable row level security;
alter table public.ops_gates enable row level security;
alter table public.ops_gig_agents enable row level security;
alter table public.ops_values enable row level security;
create policy ops_gigs_team on public.ops_gigs for all to authenticated using (public.is_eri_admin()) with check (public.is_eri_admin());
create policy ops_gates_team on public.ops_gates for all to authenticated using (public.is_eri_admin()) with check (public.is_eri_admin());
create policy ops_gig_agents_team on public.ops_gig_agents for all to authenticated using (public.is_eri_admin()) with check (public.is_eri_admin());
create policy ops_values_team on public.ops_values for all to authenticated using (public.is_eri_admin()) with check (public.is_eri_admin());
-- Linked studies and their interviews stay behind Studio's own workspace
-- access: the desk shows them only to members of that workspace.

revoke all on public.ops_gigs, public.ops_gates, public.ops_gig_agents, public.ops_values from anon;
grant select, insert, update, delete on public.ops_gigs, public.ops_gates, public.ops_gig_agents, public.ops_values to authenticated;

revoke execute on function public.stamp_gate(), public.ops_agent_ready(uuid), public.ops_gig_ready(uuid),
  public.guard_gig_stage(), public.ops_weekly_summary() from public, anon, authenticated;
grant execute on function public.ops_agent_ready(uuid), public.ops_gig_ready(uuid) to authenticated;
