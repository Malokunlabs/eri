-- Eri Agent check: ID cards, the public check at useeri.com/check, a log of
-- every check, reports from the public, and email alerts.
--
-- Eri-issued agents are ordinary Studio agents (source 'eri') with a card
-- status, a home market and a photo. Each printed card has its own code in
-- public.cards, so a lost card can be switched off without touching the agent.
-- The public can only call check_agent(), add_check_area() and report_check();
-- every table here is closed to them.

-- ---------------------------------------------------------------------------
-- Who runs the Eri agent programme
-- ---------------------------------------------------------------------------

create table public.eri_admins (
  user_id uuid primary key references auth.users (id) on delete cascade,
  created_at timestamptz not null default now()
);
insert into public.eri_admins (user_id)
select id from auth.users where email = 'logor@useeri.com'
on conflict do nothing;

create or replace function public.is_eri_admin()
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.eri_admins where user_id = auth.uid());
$$;

-- ---------------------------------------------------------------------------
-- Agent registry and cards
-- ---------------------------------------------------------------------------

alter table public.agents
  add column home_market text not null default '' check (char_length(home_market) <= 120),
  -- A small JPEG or WebP as a data URI. It only leaves the database through a
  -- valid card check or an Eri admin, so no storage bucket can be listed.
  add column photo text check (photo is null or (photo like 'data:image/%' and octet_length(photo) <= 200000)),
  add column card_status text check (card_status in ('active', 'suspended', 'revoked'));

create table public.cards (
  code text primary key,
  agent_id uuid not null references public.agents (id) on delete cascade,
  version int not null,
  issued_at timestamptz not null default now(),
  issued_by uuid references auth.users (id) on delete set null,
  lost_at timestamptz,
  unique (agent_id, version)
);

-- Card fields change only through the eri_* functions below.
create or replace function public.guard_agent_update()
returns trigger language plpgsql as $$
begin
  if current_user in ('authenticated', 'anon') and (
       new.user_id is distinct from old.user_id or new.invite_token is distinct from old.invite_token
       or new.badge_code is distinct from old.badge_code or new.workspace_id <> old.workspace_id) then
    raise exception 'Use a new invite link to change who this agent is.' using errcode = '42501';
  end if;
  if current_user in ('authenticated', 'anon') and (
       new.card_status is distinct from old.card_status or new.photo is distinct from old.photo
       or new.home_market is distinct from old.home_market or new.source is distinct from old.source) then
    raise exception 'Only Eri admins change agent cards.' using errcode = '42501';
  end if;
  return new;
end $$;

create or replace function public.guard_agent_insert()
returns trigger language plpgsql as $$
begin
  if current_user in ('authenticated', 'anon') then
    new.user_id := null;
    new.status := 'invited';
    new.source := 'own';
    new.card_status := null;
    new.photo := null;
    new.home_market := '';
  end if;
  return new;
end $$;

-- Eri's own agents do not count against the Eri workspace's Studio plan.
create or replace function public.enforce_agent_limit()
returns trigger language plpgsql security definer set search_path = public as $$
declare lim int; n int;
begin
  if new.source = 'eri' and public.is_eri_admin() then return new; end if;
  select (public.plan_limits(w.plan) ->> 'agents')::int into lim from public.workspaces w where w.id = new.workspace_id;
  select count(*) into n from public.agents where workspace_id = new.workspace_id and status <> 'removed';
  if n >= lim then
    raise exception 'Your plan allows % field agents. Upgrade to add more.', lim using errcode = 'P0001';
  end if;
  return new;
end $$;

-- ERI- plus six characters with no look-alikes (no 0, O, 1, I or L):
-- about 887 million codes, random, never sequential.
create or replace function public.new_card_code()
returns text language plpgsql as $$
declare
  alphabet text := 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
  b bytea;
  c text;
begin
  loop
    b := uuid_send(gen_random_uuid());
    c := 'ERI-';
    for i in 0..5 loop
      c := c || substr(alphabet, 1 + get_byte(b, i) % 31, 1);
    end loop;
    exit when not exists (select 1 from public.cards where code = c)
          and not exists (select 1 from public.agents where badge_code = c);
  end loop;
  return c;
end $$;

-- ---------------------------------------------------------------------------
-- Check log, reports and rate limits
-- ---------------------------------------------------------------------------

create table public.check_log (
  id uuid primary key default gen_random_uuid(),
  at timestamptz not null default now(),
  code text not null,
  result text not null check (result in ('active', 'suspended', 'revoked', 'card_lost', 'not_found', 'researcher', 'limited')),
  via text not null check (via in ('qr', 'typed')),
  agent_id uuid references public.agents (id) on delete set null,
  -- Rounded to about 1 km, and only when the person checking chose to share it.
  lat numeric(5, 2),
  lng numeric(5, 2)
);
create index on public.check_log (at desc);
create index on public.check_log (agent_id, at desc);

create table public.check_reports (
  id uuid primary key default gen_random_uuid(),
  at timestamptz not null default now(),
  code text not null,
  agent_id uuid references public.agents (id) on delete set null,
  check_id uuid references public.check_log (id) on delete set null,
  message text check (char_length(message) <= 1000),
  phone text check (char_length(phone) <= 30)
);
create index on public.check_reports (at desc);

-- Short-lived counters for rate limiting. Keys are hashes and are deleted
-- after an hour, so no address is kept.
create table public.check_hits (
  key text not null,
  at timestamptz not null default now()
);
create index on public.check_hits (key, at);

-- Two limits, both must pass: one per network address as Supabase sees it
-- (stops scripts calling the database directly), one per visitor as our
-- server sees them (passed in as a hash).
create or replace function public.check_allowed(client text)
returns boolean language plpgsql security definer set search_path = public as $$
declare
  ip text := split_part(coalesce((current_setting('request.headers', true))::jsonb ->> 'x-forwarded-for', 'none'), ',', 1);
  k_ip text := 'ip:' || md5(ip);
  k_client text := 'c:' || md5(coalesce(client, ''));
begin
  if random() < 0.02 then
    delete from public.check_hits where at < now() - interval '1 hour';
  end if;
  if (select count(*) from public.check_hits where key = k_ip and at > now() - interval '10 minutes') >= 300 then
    return false;
  end if;
  if client is not null
     and (select count(*) from public.check_hits where key = k_client and at > now() - interval '10 minutes') >= 30 then
    return false;
  end if;
  insert into public.check_hits (key) values (k_ip);
  if client is not null then
    insert into public.check_hits (key) values (k_client);
  end if;
  return true;
end $$;

create or replace function public.clean_card_code(raw text)
returns text language sql immutable as $$
  select upper(left(regexp_replace(coalesce(raw, ''), '[^A-Za-z0-9-]', '', 'g'), 20));
$$;

-- ---------------------------------------------------------------------------
-- The public check
-- ---------------------------------------------------------------------------

-- Every result that is not a working card looks the same to the public.
create or replace function public.check_agent(code text, via text default 'typed', client text default null)
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  c text := public.clean_card_code(code);
  how text := case when via = 'qr' then 'qr' else 'typed' end;
  k public.cards;
  a public.agents;
  aid uuid;
  ws text;
  res text := 'not_found';
  cid uuid;
begin
  if not public.check_allowed(client) then
    insert into public.check_log (code, result, via) values (c, 'limited', how);
    return jsonb_build_object('result', 'limited');
  end if;

  select * into k from public.cards where cards.code = c;
  if found then
    select * into a from public.agents where id = k.agent_id;
    aid := a.id;
    res := case when k.lost_at is not null then 'card_lost' else coalesce(a.card_status, 'revoked') end;
  else
    -- Studio clients' own researchers, while they are on a live study.
    select g.* into a from public.agents g
    where g.badge_code = c and g.status = 'active'
      and exists (select 1 from public.assignments x join public.studies s on s.id = x.study_id
                  where x.agent_id = g.id and s.status = 'live');
    if found then
      aid := a.id;
      res := 'researcher';
      select name into ws from public.workspaces where id = a.workspace_id;
    end if;
  end if;

  insert into public.check_log (code, result, via, agent_id) values (c, res, how, aid) returning id into cid;

  if res = 'active' then
    return jsonb_build_object('result', 'agent', 'check', cid, 'first_name', split_part(a.name, ' ', 1),
                              'market', a.home_market, 'photo', a.photo);
  elsif res = 'researcher' then
    return jsonb_build_object('result', 'researcher', 'check', cid, 'first_name', split_part(a.name, ' ', 1),
                              'workspace', ws);
  end if;
  return jsonb_build_object('result', 'invalid', 'check', cid);
end $$;

-- The person checking may add their rough area to their own check, once,
-- within 15 minutes.
create or replace function public.add_check_area(p_check uuid, p_lat double precision, p_lng double precision)
returns void language sql security definer set search_path = public as $$
  update public.check_log
  set lat = round(p_lat::numeric, 2), lng = round(p_lng::numeric, 2)
  where id = p_check and at > now() - interval '15 minutes' and lat is null
    and p_lat between -90 and 90 and p_lng between -180 and 180;
$$;

create or replace function public.report_check(p_code text, p_message text, p_phone text,
                                               p_check uuid default null, p_client text default null)
returns boolean language plpgsql security definer set search_path = public as $$
declare
  c text := public.clean_card_code(p_code);
  aid uuid;
begin
  if not public.check_allowed(p_client) then return false; end if;
  select agent_id into aid from public.cards where code = c;
  if aid is null then select id into aid from public.agents where badge_code = c; end if;
  if p_check is not null and not exists (
       select 1 from public.check_log where id = p_check and at > now() - interval '1 day') then
    p_check := null;
  end if;
  insert into public.check_reports (code, agent_id, check_id, message, phone)
  values (c, aid, p_check, left(nullif(trim(p_message), ''), 1000), left(nullif(trim(p_phone), ''), 30));
  return true;
end $$;

-- ---------------------------------------------------------------------------
-- Email alerts. Sent through Resend when a key named 'resend_api_key' is in
-- Supabase Vault; without it, alerts still show in the admin log.
-- ---------------------------------------------------------------------------

do $$ begin
  create extension if not exists pg_net;
exception when others then
  raise notice 'pg_net not available here; email alerts are off.';
end $$;

create or replace function public.send_check_alert(subject text, body text)
returns void language plpgsql security definer set search_path = public as $$
declare key text;
begin
  begin
    execute 'select decrypted_secret from vault.decrypted_secrets where name = $1' into key using 'resend_api_key';
  exception when others then
    key := null;
  end;
  if key is null then return; end if;
  begin
    execute 'select net.http_post(url := $1, body := $2, headers := $3)' using
      'https://api.resend.com/emails',
      jsonb_build_object(
        'from', 'Eri checks <checks@mail.useeri.com>',
        'to', jsonb_build_array('logor@useeri.com', 'michael@useeri.com'),
        'subject', subject,
        'text', body),
      jsonb_build_object('Authorization', 'Bearer ' || key, 'Content-Type', 'application/json');
  exception when others then
    null; -- An email failure must never stop a check or a report.
  end;
end $$;

create or replace function public.agent_label(aid uuid)
returns text language sql stable security definer set search_path = public as $$
  select coalesce((select name || nullif(' (' || home_market || ')', ' ()') from public.agents where id = aid), 'no agent on file');
$$;

create or replace function public.alert_on_check()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if new.result in ('revoked', 'card_lost') then
    perform public.send_check_alert(
      'Eri check: ' || replace(new.result, '_', ' ') || ' card ' || new.code || ' was just checked',
      'Someone just checked a card that is not valid.' || E'\n\n'
      || 'Card: ' || new.code || E'\n'
      || 'Status: ' || replace(new.result, '_', ' ') || E'\n'
      || 'Agent: ' || public.agent_label(new.agent_id) || E'\n'
      || 'Time: ' || to_char(new.at at time zone 'Africa/Lagos', 'DD Mon YYYY, HH24:MI') || ' Lagos time' || E'\n\n'
      || 'All checks: https://www.useeri.com/studio/agents/checks');
  end if;
  return new;
end $$;

create trigger check_log_alert after insert on public.check_log
for each row execute function public.alert_on_check();

create or replace function public.alert_on_report()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  perform public.send_check_alert(
    'Eri check: report about card ' || new.code,
    'Someone reported an Eri agent from the check page.' || E'\n\n'
    || 'Card: ' || new.code || E'\n'
    || 'Agent: ' || public.agent_label(new.agent_id) || E'\n'
    || 'Message: ' || coalesce(new.message, '(none)') || E'\n'
    || 'Phone: ' || coalesce(new.phone, '(not given)') || E'\n'
    || 'Time: ' || to_char(new.at at time zone 'Africa/Lagos', 'DD Mon YYYY, HH24:MI') || ' Lagos time' || E'\n\n'
    || 'All reports: https://www.useeri.com/studio/agents/checks');
  return new;
end $$;

create trigger check_reports_alert after insert on public.check_reports
for each row execute function public.alert_on_report();

-- ---------------------------------------------------------------------------
-- Admin actions
-- ---------------------------------------------------------------------------

create or replace function public.eri_save_agent(p_id uuid, p_workspace uuid, p_name text, p_phone text,
                                                 p_market text, p_photo text)
returns uuid language plpgsql security definer set search_path = public as $$
begin
  if not public.is_eri_admin() then
    raise exception 'Only Eri admins manage Eri agents.' using errcode = '42501';
  end if;
  if p_id is null then
    if not public.has_role(p_workspace, array['owner', 'editor']) then
      raise exception 'Pick a workspace you manage.' using errcode = '42501';
    end if;
    insert into public.agents (workspace_id, name, phone, home_market, photo, source)
    values (p_workspace, trim(p_name), nullif(trim(p_phone), ''), trim(coalesce(p_market, '')), p_photo, 'eri')
    returning id into p_id;
  else
    update public.agents
    set name = trim(p_name), phone = nullif(trim(p_phone), ''), home_market = trim(coalesce(p_market, '')),
        photo = coalesce(p_photo, photo)
    where id = p_id and source = 'eri';
    if not found then
      raise exception 'Agent not found.' using errcode = 'P0002';
    end if;
  end if;
  return p_id;
end $$;

-- Issues the first card, or a replacement: the old card stops working at once.
create or replace function public.eri_issue_card(p_agent uuid)
returns text language plpgsql security definer set search_path = public as $$
declare v int; c text;
begin
  if not public.is_eri_admin() then
    raise exception 'Only Eri admins issue cards.' using errcode = '42501';
  end if;
  if not exists (select 1 from public.agents where id = p_agent and source = 'eri') then
    raise exception 'Agent not found.' using errcode = 'P0002';
  end if;
  update public.cards set lost_at = now() where agent_id = p_agent and lost_at is null;
  select coalesce(max(version), 0) + 1 into v from public.cards where agent_id = p_agent;
  c := public.new_card_code();
  insert into public.cards (code, agent_id, version, issued_by) values (c, p_agent, v, auth.uid());
  update public.agents set card_status = coalesce(card_status, 'active') where id = p_agent;
  return c;
end $$;

create or replace function public.eri_set_card_status(p_agent uuid, p_status text)
returns void language plpgsql security definer set search_path = public as $$
begin
  if not public.is_eri_admin() then
    raise exception 'Only Eri admins change card status.' using errcode = '42501';
  end if;
  if p_status not in ('active', 'suspended', 'revoked') then
    raise exception 'Unknown status.' using errcode = '22023';
  end if;
  update public.agents set card_status = p_status where id = p_agent and source = 'eri';
  if not found then
    raise exception 'Agent not found.' using errcode = 'P0002';
  end if;
end $$;

-- ---------------------------------------------------------------------------
-- Access
-- ---------------------------------------------------------------------------

alter table public.eri_admins enable row level security;
alter table public.cards enable row level security;
alter table public.check_log enable row level security;
alter table public.check_reports enable row level security;
alter table public.check_hits enable row level security;

create policy eri_admins_self on public.eri_admins for select to authenticated using (user_id = auth.uid());
create policy cards_admin on public.cards for select to authenticated using (public.is_eri_admin());
create policy check_log_admin on public.check_log for select to authenticated using (public.is_eri_admin());
create policy check_reports_admin on public.check_reports for select to authenticated using (public.is_eri_admin());
create policy ag_eri_admin on public.agents for select to authenticated using (source = 'eri' and public.is_eri_admin());

revoke all on public.eri_admins, public.cards, public.check_log, public.check_reports, public.check_hits from anon, authenticated;
grant select on public.eri_admins, public.cards, public.check_log, public.check_reports to authenticated;

-- The old badge check showed full names and study titles to anyone; check_agent replaces it.
drop function if exists public.verify_badge(text);

revoke execute on function public.is_eri_admin(), public.new_card_code(), public.check_allowed(text),
  public.clean_card_code(text), public.check_agent(text, text, text), public.add_check_area(uuid, double precision, double precision),
  public.report_check(text, text, text, uuid, text), public.send_check_alert(text, text), public.agent_label(uuid),
  public.alert_on_check(), public.alert_on_report(), public.eri_save_agent(uuid, uuid, text, text, text, text),
  public.eri_issue_card(uuid), public.eri_set_card_status(uuid, text)
  from public, anon, authenticated;
grant execute on function public.check_agent(text, text, text), public.add_check_area(uuid, double precision, double precision),
  public.report_check(text, text, text, uuid, text) to anon, authenticated;
grant execute on function public.is_eri_admin(), public.eri_save_agent(uuid, uuid, text, text, text, text),
  public.eri_issue_card(uuid), public.eri_set_card_status(uuid, text) to authenticated;
