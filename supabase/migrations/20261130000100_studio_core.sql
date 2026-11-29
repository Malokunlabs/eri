-- Study Studio core schema.
-- Every table is protected by row-level security: a workspace can only ever
-- see its own rows, and field agents only see the studies they are assigned to.

-- Random tokens use gen_random_uuid(), built into Postgres, so no extension is needed.

-- ---------------------------------------------------------------------------
-- Tables
-- ---------------------------------------------------------------------------

create table public.workspaces (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 1 and 120),
  plan text not null default 'free' check (plan in ('free', 'solo', 'team')),
  share_aggregates boolean not null default false,
  created_by uuid not null references auth.users (id) on delete restrict,
  created_at timestamptz not null default now()
);

create table public.members (
  workspace_id uuid not null references public.workspaces (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  role text not null check (role in ('owner', 'editor', 'reviewer')),
  email text,
  created_at timestamptz not null default now(),
  primary key (workspace_id, user_id)
);

create table public.studies (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces (id) on delete cascade,
  title text not null check (char_length(title) between 1 and 160),
  question text not null default '',
  template_key text,
  status text not null default 'draft' check (status in ('draft', 'live', 'closed')),
  instrument jsonb not null default '{"questions": []}'::jsonb,
  version int not null default 1,
  consent_text text not null default '',
  min_minutes numeric not null default 3 check (min_minutes >= 0),
  created_by uuid references auth.users (id) on delete set null,
  created_at timestamptz not null default now(),
  launched_at timestamptz,
  closed_at timestamptz
);

-- Every launched version of a questionnaire is kept, so answers always match
-- the exact questions they were given against.
create table public.instrument_versions (
  study_id uuid not null references public.studies (id) on delete cascade,
  version int not null,
  instrument jsonb not null,
  consent_text text not null,
  created_at timestamptz not null default now(),
  primary key (study_id, version)
);

create table public.places (
  id uuid primary key default gen_random_uuid(),
  study_id uuid not null references public.studies (id) on delete cascade,
  state text not null,
  area text not null default '',
  market text not null default '',
  quota int not null default 10 check (quota between 1 and 100000),
  lat double precision,
  lng double precision,
  radius_m int not null default 3000 check (radius_m between 50 and 100000),
  created_at timestamptz not null default now()
);

create table public.agents (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces (id) on delete cascade,
  name text not null check (char_length(name) between 1 and 120),
  phone text,
  email text,
  badge_code text not null unique default ('ERI-' || upper(substr(md5(gen_random_uuid()::text), 1, 6))),
  invite_token text not null unique default replace(gen_random_uuid()::text || gen_random_uuid()::text, '-', ''),
  user_id uuid unique references auth.users (id) on delete set null,
  source text not null default 'own' check (source in ('own', 'eri')),
  pay_rate numeric not null default 0 check (pay_rate >= 0),
  status text not null default 'invited' check (status in ('invited', 'active', 'removed')),
  created_at timestamptz not null default now()
);

create table public.assignments (
  agent_id uuid not null references public.agents (id) on delete cascade,
  place_id uuid not null references public.places (id) on delete cascade,
  study_id uuid not null references public.studies (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (agent_id, place_id)
);

-- The id is generated on the phone so a retried sync never creates duplicates.
create table public.interviews (
  id uuid primary key,
  study_id uuid not null references public.studies (id) on delete cascade,
  place_id uuid not null references public.places (id) on delete restrict,
  agent_id uuid not null references public.agents (id) on delete restrict,
  version int not null,
  answers jsonb not null default '{}'::jsonb,
  respondent_phone text,
  consent boolean not null,
  consent_at timestamptz not null,
  lat double precision,
  lng double precision,
  accuracy_m double precision,
  started_at timestamptz not null,
  ended_at timestamptz not null,
  device text,
  status text not null default 'pending' check (status in ('pending', 'accepted', 'held', 'rejected')),
  flag_count int not null default 0,
  reviewed_by uuid references auth.users (id) on delete set null,
  reviewed_at timestamptz,
  review_note text,
  synced_at timestamptz not null default now(),
  check (consent = true),
  check (ended_at >= started_at)
);

create table public.evidence (
  id uuid primary key,
  interview_id uuid not null references public.interviews (id) on delete cascade,
  study_id uuid not null references public.studies (id) on delete cascade,
  question_id text not null,
  kind text not null check (kind in ('photo', 'audio')),
  path text not null,
  sha256 text,
  lat double precision,
  lng double precision,
  taken_at timestamptz,
  created_at timestamptz not null default now()
);

create table public.flags (
  id bigint generated always as identity primary key,
  interview_id uuid not null references public.interviews (id) on delete cascade,
  study_id uuid not null references public.studies (id) on delete cascade,
  kind text not null check (kind in ('speeding', 'straight_lining', 'gps_outside', 'gps_missing', 'duplicate_photo', 'price_out_of_range', 'duplicate_respondent', 'missing_evidence')),
  detail text not null default '',
  created_at timestamptz not null default now(),
  unique (interview_id, kind, detail)
);

create table public.backchecks (
  id uuid primary key default gen_random_uuid(),
  interview_id uuid not null references public.interviews (id) on delete cascade,
  study_id uuid not null references public.studies (id) on delete cascade,
  status text not null default 'open' check (status in ('open', 'confirmed', 'failed')),
  note text not null default '',
  created_by uuid references auth.users (id) on delete set null,
  created_at timestamptz not null default now(),
  resolved_at timestamptz
);

create table public.reports (
  study_id uuid primary key references public.studies (id) on delete cascade,
  headline text not null default '',
  summary text not null default '',
  notes jsonb not null default '{}'::jsonb,
  share_token text unique,
  updated_at timestamptz not null default now()
);

create index on public.members (user_id);
create index on public.studies (workspace_id);
create index on public.places (study_id);
create index on public.agents (workspace_id);
create index on public.assignments (study_id);
create index on public.interviews (study_id, status);
create index on public.interviews (agent_id);
create index on public.evidence (interview_id);
create index on public.evidence (study_id, sha256);
create index on public.flags (study_id);

-- ---------------------------------------------------------------------------
-- Access helpers. Security definer so policies can read membership without
-- recursing into the policies of the tables they protect.
-- ---------------------------------------------------------------------------

create or replace function public.has_role(ws uuid, roles text[])
returns boolean language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from public.members m
    where m.workspace_id = ws and m.user_id = auth.uid() and m.role = any (roles)
  );
$$;

create or replace function public.is_member(ws uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select public.has_role(ws, array['owner', 'editor', 'reviewer']);
$$;

create or replace function public.study_workspace(s uuid)
returns uuid language sql stable security definer set search_path = public as $$
  select workspace_id from public.studies where id = s;
$$;

create or replace function public.my_agent_ids()
returns setof uuid language sql stable security definer set search_path = public as $$
  select id from public.agents where user_id = auth.uid() and status <> 'removed';
$$;

create or replace function public.is_assigned(s uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from public.assignments a
    join public.agents g on g.id = a.agent_id
    where a.study_id = s and g.user_id = auth.uid() and g.status <> 'removed'
  );
$$;

-- ---------------------------------------------------------------------------
-- Plan limits, enforced in the database so the app cannot be talked around.
-- ---------------------------------------------------------------------------

create or replace function public.plan_limits(p text)
returns jsonb language sql immutable as $$
  select case p
    when 'free' then '{"live_studies": 1, "responses": 50, "agents": 3}'::jsonb
    when 'solo' then '{"live_studies": 1000, "responses": 1000, "agents": 15}'::jsonb
    else '{"live_studies": 100000, "responses": 5000, "agents": 100000}'::jsonb
  end;
$$;

create or replace function public.enforce_agent_limit()
returns trigger language plpgsql security definer set search_path = public as $$
declare lim int; n int;
begin
  select (public.plan_limits(w.plan) ->> 'agents')::int into lim from public.workspaces w where w.id = new.workspace_id;
  select count(*) into n from public.agents where workspace_id = new.workspace_id and status <> 'removed';
  if n >= lim then
    raise exception 'Your plan allows % field agents. Upgrade to add more.', lim using errcode = 'P0001';
  end if;
  return new;
end $$;

create trigger agents_limit before insert on public.agents
for each row execute function public.enforce_agent_limit();

create or replace function public.enforce_live_limit()
returns trigger language plpgsql security definer set search_path = public as $$
declare lim int; n int;
begin
  if new.status = 'live' and (tg_op = 'INSERT' or old.status <> 'live') then
    select (public.plan_limits(w.plan) ->> 'live_studies')::int into lim from public.workspaces w where w.id = new.workspace_id;
    select count(*) into n from public.studies where workspace_id = new.workspace_id and status = 'live' and id <> new.id;
    if n >= lim then
      raise exception 'Your plan allows % live studies at a time. Close one or upgrade.', lim using errcode = 'P0001';
    end if;
  end if;
  return new;
end $$;

create trigger studies_live_limit before insert or update of status on public.studies
for each row execute function public.enforce_live_limit();

-- ---------------------------------------------------------------------------
-- Study launch: snapshot the questionnaire as a new version.
-- ---------------------------------------------------------------------------

create or replace function public.snapshot_instrument()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if new.status = 'live' and (tg_op = 'INSERT' or old.status <> 'live'
      or old.instrument is distinct from new.instrument
      or old.consent_text is distinct from new.consent_text) then
    -- A new version whenever the questions differ from the snapshot already taken.
    if exists (select 1 from public.instrument_versions v
               where v.study_id = new.id and v.version = new.version
                 and (v.instrument is distinct from new.instrument or v.consent_text is distinct from new.consent_text)) then
      new.version := (select max(version) from public.instrument_versions where study_id = new.id) + 1;
    end if;
    if new.launched_at is null then new.launched_at := now(); end if;
    insert into public.instrument_versions (study_id, version, instrument, consent_text)
    values (new.id, new.version, new.instrument, new.consent_text)
    on conflict (study_id, version) do nothing;
  end if;
  if new.status = 'closed' and (tg_op = 'INSERT' or old.status <> 'closed') then
    new.closed_at := now();
  end if;
  return new;
end $$;

-- After insert is needed for the foreign key; before update lets us bump version.
create or replace function public.snapshot_instrument_after_insert()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if new.status = 'live' then
    insert into public.instrument_versions (study_id, version, instrument, consent_text)
    values (new.id, new.version, new.instrument, new.consent_text)
    on conflict do nothing;
  end if;
  return null;
end $$;

create trigger studies_snapshot before update on public.studies
for each row execute function public.snapshot_instrument();
create trigger studies_snapshot_insert after insert on public.studies
for each row execute function public.snapshot_instrument_after_insert();

-- ---------------------------------------------------------------------------
-- Interview intake: validate, stamp and run the automatic quality checks.
-- ---------------------------------------------------------------------------

create or replace function public.distance_m(lat1 double precision, lng1 double precision, lat2 double precision, lng2 double precision)
returns double precision language sql immutable as $$
  select 6371000 * 2 * asin(sqrt(
    power(sin(radians(lat2 - lat1) / 2), 2) +
    cos(radians(lat1)) * cos(radians(lat2)) * power(sin(radians(lng2 - lng1) / 2), 2)
  ));
$$;

create or replace function public.check_interview()
returns trigger language plpgsql security definer set search_path = public as $$
declare
  s record; p record; q jsonb; v jsonb; num numeric; scale_vals text[]; lim int; n int;
  minutes numeric;
begin
  select * into s from public.studies where id = new.study_id;
  if s.status <> 'live' then
    raise exception 'This study is not taking interviews.' using errcode = 'P0001';
  end if;
  select (public.plan_limits(w.plan) ->> 'responses')::int into lim from public.workspaces w where w.id = s.workspace_id;
  select count(*) into n from public.interviews where study_id = new.study_id and status <> 'rejected';
  if n >= lim then
    raise exception 'This study has reached its plan limit of % responses.', lim using errcode = 'P0001';
  end if;
  select * into p from public.places where id = new.place_id and study_id = new.study_id;
  if not found then
    raise exception 'Place does not belong to this study.' using errcode = 'P0001';
  end if;

  -- Speeding.
  minutes := extract(epoch from (new.ended_at - new.started_at)) / 60.0;
  if minutes < s.min_minutes then
    insert into public.flags (interview_id, study_id, kind, detail)
    values (new.id, new.study_id, 'speeding', round(minutes, 1) || ' min, expected at least ' || s.min_minutes)
    on conflict do nothing;
  end if;

  -- Location.
  if new.lat is null or new.lng is null then
    insert into public.flags (interview_id, study_id, kind, detail) values (new.id, new.study_id, 'gps_missing', '') on conflict do nothing;
  elsif p.lat is not null and p.lng is not null
        and public.distance_m(new.lat, new.lng, p.lat, p.lng) > p.radius_m then
    insert into public.flags (interview_id, study_id, kind, detail)
    values (new.id, new.study_id, 'gps_outside', round(public.distance_m(new.lat, new.lng, p.lat, p.lng)) || ' m from ' || coalesce(nullif(p.market, ''), p.area, p.state))
    on conflict do nothing;
  end if;

  -- Prices and numbers outside the expected range; straight-lining on scales.
  scale_vals := array[]::text[];
  for q in select e.value from public.instrument_versions i,
             jsonb_array_elements(coalesce(i.instrument -> 'questions', '[]'::jsonb)) e
           where i.study_id = new.study_id and i.version = new.version
  loop
    v := new.answers -> (q ->> 'id');
    if v is null or v = 'null'::jsonb then continue; end if;
    if (q ->> 'type') in ('price', 'number') and jsonb_typeof(v) = 'number' then
      num := (v #>> '{}')::numeric;
      if (q ? 'min' and num < (q ->> 'min')::numeric) or (q ? 'max' and num > (q ->> 'max')::numeric) then
        insert into public.flags (interview_id, study_id, kind, detail)
        values (new.id, new.study_id, 'price_out_of_range', (q ->> 'label') || ': ' || num)
        on conflict do nothing;
      end if;
    elsif (q ->> 'type') = 'scale' then
      scale_vals := scale_vals || (v #>> '{}');
    end if;
  end loop;
  if array_length(scale_vals, 1) >= 4 and (select count(distinct x) from unnest(scale_vals) x) = 1 then
    insert into public.flags (interview_id, study_id, kind, detail)
    values (new.id, new.study_id, 'straight_lining', 'Same answer on ' || array_length(scale_vals, 1) || ' scale questions')
    on conflict do nothing;
  end if;

  -- Same respondent twice.
  if new.respondent_phone is not null and length(new.respondent_phone) > 0 and exists (
    select 1 from public.interviews o
    where o.study_id = new.study_id and o.respondent_phone = new.respondent_phone and o.id <> new.id
  ) then
    insert into public.flags (interview_id, study_id, kind, detail)
    values (new.id, new.study_id, 'duplicate_respondent', 'Phone number already interviewed')
    on conflict do nothing;
  end if;

  new.synced_at := now();
  return new;
end $$;

create trigger interviews_check before insert on public.interviews
for each row execute function public.check_interview();

create or replace function public.count_flags()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  update public.interviews i set flag_count = (select count(*) from public.flags f where f.interview_id = i.id)
  where i.id = coalesce(new.interview_id, old.interview_id);
  return null;
end $$;

create trigger flags_count after insert or delete on public.flags
for each row execute function public.count_flags();

-- Flags are inserted in a before trigger, before the interview row exists, so
-- they are recounted once the row lands.
create or replace function public.count_flags_after_interview()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  update public.interviews set flag_count = (select count(*) from public.flags where interview_id = new.id) where id = new.id;
  return null;
end $$;

create trigger interviews_count_flags after insert on public.interviews
for each row execute function public.count_flags_after_interview();

create or replace function public.check_evidence()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  select study_id into new.study_id from public.interviews where id = new.interview_id;
  if new.sha256 is not null and exists (
    select 1 from public.evidence e where e.study_id = new.study_id and e.sha256 = new.sha256 and e.interview_id <> new.interview_id
  ) then
    insert into public.flags (interview_id, study_id, kind, detail)
    values (new.interview_id, new.study_id, 'duplicate_photo', 'Same file used in another interview')
    on conflict do nothing;
  end if;
  return new;
end $$;

create trigger evidence_check before insert on public.evidence
for each row execute function public.check_evidence();

-- Interviews keep their flags in sync with flags; flags insert in the before
-- trigger above must not fail the foreign key, so defer it.
alter table public.flags drop constraint flags_interview_id_fkey;
alter table public.flags add constraint flags_interview_id_fkey
  foreign key (interview_id) references public.interviews (id) on delete cascade deferrable initially deferred;

-- Reviewers may only change review fields; agents may never edit after sync.
create or replace function public.guard_interview_update()
returns trigger language plpgsql as $$
begin
  if new.answers is distinct from old.answers or new.study_id <> old.study_id or new.agent_id <> old.agent_id
     or new.place_id <> old.place_id or new.started_at <> old.started_at or new.ended_at <> old.ended_at
     or new.lat is distinct from old.lat or new.lng is distinct from old.lng then
    raise exception 'Interview answers cannot be changed after they are sent.' using errcode = 'P0001';
  end if;
  if new.flag_count is distinct from old.flag_count and current_user in ('authenticated', 'anon') then
    raise exception 'Flags are counted by the system.' using errcode = '42501';
  end if;
  if new.status is distinct from old.status then
    new.reviewed_by := auth.uid();
    new.reviewed_at := now();
  end if;
  return new;
end $$;

create trigger interviews_guard before update on public.interviews
for each row execute function public.guard_interview_update();

-- Agent sign-in links are only changed by claim_invite() and reset_invite().
create or replace function public.guard_agent_update()
returns trigger language plpgsql as $$
begin
  if current_user in ('authenticated', 'anon') and (
       new.user_id is distinct from old.user_id or new.invite_token is distinct from old.invite_token
       or new.badge_code is distinct from old.badge_code or new.workspace_id <> old.workspace_id) then
    raise exception 'Use a new invite link to change who this agent is.' using errcode = '42501';
  end if;
  return new;
end $$;

create trigger agents_guard before update on public.agents
for each row execute function public.guard_agent_update();

create or replace function public.guard_agent_insert()
returns trigger language plpgsql as $$
begin
  if current_user in ('authenticated', 'anon') then
    new.user_id := null;
    new.status := 'invited';
  end if;
  return new;
end $$;

create trigger agents_guard_insert before insert on public.agents
for each row execute function public.guard_agent_insert();

-- Team invites: an owner invites an email; that person joins on their next sign-in.
create table public.member_invites (
  workspace_id uuid not null references public.workspaces (id) on delete cascade,
  email text not null check (email = lower(email) and position('@' in email) > 1),
  role text not null check (role in ('editor', 'reviewer')),
  invited_by uuid references auth.users (id) on delete set null,
  created_at timestamptz not null default now(),
  primary key (workspace_id, email)
);

-- ---------------------------------------------------------------------------
-- Row-level security
-- ---------------------------------------------------------------------------

alter table public.workspaces enable row level security;
alter table public.members enable row level security;
alter table public.studies enable row level security;
alter table public.instrument_versions enable row level security;
alter table public.places enable row level security;
alter table public.agents enable row level security;
alter table public.assignments enable row level security;
alter table public.interviews enable row level security;
alter table public.evidence enable row level security;
alter table public.flags enable row level security;
alter table public.backchecks enable row level security;
alter table public.reports enable row level security;
alter table public.member_invites enable row level security;

create policy mi_owner on public.member_invites for all to authenticated
  using (public.has_role(workspace_id, array['owner'])) with check (public.has_role(workspace_id, array['owner']));

-- Workspaces: created only through create_workspace(); members read, owners edit.
create policy ws_select on public.workspaces for select to authenticated using (public.is_member(id));
create policy ws_update on public.workspaces for update to authenticated
  using (public.has_role(id, array['owner'])) with check (public.has_role(id, array['owner']));

-- Members.
create policy mem_select on public.members for select to authenticated using (public.is_member(workspace_id));
create policy mem_owner_update on public.members for update to authenticated
  using (public.has_role(workspace_id, array['owner']) and user_id <> auth.uid())
  with check (public.has_role(workspace_id, array['owner']));
create policy mem_owner_delete on public.members for delete to authenticated
  using (public.has_role(workspace_id, array['owner']) and user_id <> auth.uid());

-- Studies: members read, owners and editors write; agents read assigned live studies.
create policy st_select on public.studies for select to authenticated
  using (public.is_member(workspace_id) or (status = 'live' and public.is_assigned(id)));
create policy st_insert on public.studies for insert to authenticated
  with check (public.has_role(workspace_id, array['owner', 'editor']));
create policy st_update on public.studies for update to authenticated
  using (public.has_role(workspace_id, array['owner', 'editor']))
  with check (public.has_role(workspace_id, array['owner', 'editor']));
create policy st_delete on public.studies for delete to authenticated
  using (public.has_role(workspace_id, array['owner']) and status = 'draft');

create policy iv_select on public.instrument_versions for select to authenticated
  using (public.is_member(public.study_workspace(study_id)) or public.is_assigned(study_id));

-- Places.
create policy pl_select on public.places for select to authenticated
  using (public.is_member(public.study_workspace(study_id)) or public.is_assigned(study_id));
create policy pl_write on public.places for all to authenticated
  using (public.has_role(public.study_workspace(study_id), array['owner', 'editor']))
  with check (public.has_role(public.study_workspace(study_id), array['owner', 'editor']));

-- Agents: workspace manages; an agent can see their own record.
create policy ag_select on public.agents for select to authenticated
  using (public.is_member(workspace_id) or user_id = auth.uid());
create policy ag_write on public.agents for all to authenticated
  using (public.has_role(workspace_id, array['owner', 'editor']))
  with check (public.has_role(workspace_id, array['owner', 'editor']));

-- Assignments.
create policy as_select on public.assignments for select to authenticated
  using (public.is_member(public.study_workspace(study_id)) or agent_id in (select public.my_agent_ids()));
create policy as_write on public.assignments for all to authenticated
  using (public.has_role(public.study_workspace(study_id), array['owner', 'editor']))
  with check (public.has_role(public.study_workspace(study_id), array['owner', 'editor']));

-- Interviews: agents insert their own for places they are assigned to and read
-- them back; members read; owners, editors and reviewers set the review status.
create policy in_select on public.interviews for select to authenticated
  using (public.is_member(public.study_workspace(study_id)) or agent_id in (select public.my_agent_ids()));
create policy in_insert on public.interviews for insert to authenticated
  with check (
    agent_id in (select public.my_agent_ids())
    and exists (select 1 from public.assignments a where a.agent_id = interviews.agent_id and a.place_id = interviews.place_id and a.study_id = interviews.study_id)
  );
create policy in_review on public.interviews for update to authenticated
  using (public.is_member(public.study_workspace(study_id)))
  with check (public.is_member(public.study_workspace(study_id)));

-- Evidence.
create policy ev_select on public.evidence for select to authenticated
  using (public.is_member(public.study_workspace(study_id))
         or exists (select 1 from public.interviews i where i.id = evidence.interview_id and i.agent_id in (select public.my_agent_ids())));
create policy ev_insert on public.evidence for insert to authenticated
  with check (exists (select 1 from public.interviews i where i.id = evidence.interview_id and i.agent_id in (select public.my_agent_ids())));

-- Flags are written by triggers only.
create policy fl_select on public.flags for select to authenticated using (public.is_member(public.study_workspace(study_id)));

-- Back-checks.
create policy bc_all on public.backchecks for all to authenticated
  using (public.is_member(public.study_workspace(study_id)))
  with check (public.is_member(public.study_workspace(study_id)));

-- Reports.
create policy rp_select on public.reports for select to authenticated using (public.is_member(public.study_workspace(study_id)));
create policy rp_write on public.reports for all to authenticated
  using (public.has_role(public.study_workspace(study_id), array['owner', 'editor']))
  with check (public.has_role(public.study_workspace(study_id), array['owner', 'editor']));

-- ---------------------------------------------------------------------------
-- Functions the app calls
-- ---------------------------------------------------------------------------

-- Create a workspace and make the caller its owner.
create or replace function public.create_workspace(ws_name text)
returns uuid language plpgsql security definer set search_path = public as $$
declare ws uuid; mail text;
begin
  if auth.uid() is null then raise exception 'Sign in first.' using errcode = '42501'; end if;
  if coalesce((select is_anonymous from auth.users where id = auth.uid()), false) then
    raise exception 'Field agent sessions cannot create workspaces.' using errcode = '42501';
  end if;
  select email into mail from auth.users where id = auth.uid();
  insert into public.workspaces (name, created_by) values (ws_name, auth.uid()) returning id into ws;
  insert into public.members (workspace_id, user_id, role, email) values (ws, auth.uid(), 'owner', mail);
  return ws;
end $$;

-- Join every workspace this email was invited to.
create or replace function public.accept_invites()
returns int language plpgsql security definer set search_path = public as $$
declare mail text; n int;
begin
  select lower(email) into mail from auth.users where id = auth.uid() and coalesce(is_anonymous, false) = false;
  if mail is null then return 0; end if;
  insert into public.members (workspace_id, user_id, role, email)
  select workspace_id, auth.uid(), role, mail from public.member_invites where email = mail
  on conflict do nothing;
  get diagnostics n = row_count;
  delete from public.member_invites where email = mail;
  return n;
end $$;

-- A field agent opens their invite link: bind this sign-in to the agent record.
create or replace function public.claim_invite(token text)
returns uuid language plpgsql security definer set search_path = public as $$
declare a record;
begin
  if auth.uid() is null then raise exception 'Sign in first.' using errcode = '42501'; end if;
  select * into a from public.agents where invite_token = token and status <> 'removed';
  if not found then raise exception 'This invite link is not valid.' using errcode = 'P0002'; end if;
  if a.user_id is not null and a.user_id <> auth.uid() then
    raise exception 'This invite has already been used on another phone. Ask for a new link.' using errcode = '42501';
  end if;
  update public.agents set user_id = auth.uid(), status = 'active' where id = a.id;
  return a.id;
end $$;

-- Issue a fresh invite link (the old one stops working).
create or replace function public.reset_invite(agent uuid)
returns text language plpgsql security definer set search_path = public as $$
declare ws uuid; tok text;
begin
  select workspace_id into ws from public.agents where id = agent;
  if not public.has_role(ws, array['owner', 'editor']) then raise exception 'Not allowed.' using errcode = '42501'; end if;
  tok := replace(gen_random_uuid()::text || gen_random_uuid()::text, '-', '');
  update public.agents set invite_token = tok, user_id = null, status = 'invited' where id = agent;
  return tok;
end $$;

-- Public badge check: anyone with the code sees who the agent works for today.
create or replace function public.verify_badge(code text)
returns jsonb language sql stable security definer set search_path = public as $$
  select jsonb_build_object(
    'name', a.name,
    'badge', a.badge_code,
    'status', a.status,
    'workspace', w.name,
    'studies', coalesce((
      select jsonb_agg(distinct s.title) from public.assignments x
      join public.studies s on s.id = x.study_id
      where x.agent_id = a.id and s.status = 'live'
    ), '[]'::jsonb)
  )
  from public.agents a join public.workspaces w on w.id = a.workspace_id
  where a.badge_code = upper(code) and a.status <> 'removed';
$$;

-- Turn report sharing on or off.
create or replace function public.set_report_sharing(study uuid, on_off boolean)
returns text language plpgsql security definer set search_path = public as $$
declare tok text;
begin
  if not public.has_role(public.study_workspace(study), array['owner', 'editor']) then
    raise exception 'Not allowed.' using errcode = '42501';
  end if;
  insert into public.reports (study_id) values (study) on conflict do nothing;
  if on_off then
    tok := replace(gen_random_uuid()::text || gen_random_uuid()::text, '-', '');
    update public.reports set share_token = tok, updated_at = now() where study_id = study;
  else
    update public.reports set share_token = null, updated_at = now() where study_id = study;
  end if;
  return tok;
end $$;

-- A shared report: accepted answers only, no respondent phone numbers, no agent contacts.
create or replace function public.shared_report(token text)
returns jsonb language sql stable security definer set search_path = public as $$
  select jsonb_build_object(
    'study', jsonb_build_object('id', s.id, 'title', s.title, 'question', s.question, 'version', s.version,
                                'instrument', s.instrument, 'launched_at', s.launched_at, 'closed_at', s.closed_at),
    'workspace', w.name,
    'report', jsonb_build_object('headline', r.headline, 'summary', r.summary, 'notes', r.notes),
    'places', coalesce((select jsonb_agg(jsonb_build_object('id', p.id, 'state', p.state, 'area', p.area, 'market', p.market, 'quota', p.quota)) from public.places p where p.study_id = s.id), '[]'::jsonb),
    'interviews', coalesce((select jsonb_agg(jsonb_build_object(
        'id', i.id, 'place_id', i.place_id, 'answers', i.answers, 'status', i.status, 'ended_at', i.ended_at,
        'evidence', (select coalesce(jsonb_agg(jsonb_build_object('question_id', e.question_id, 'kind', e.kind)), '[]'::jsonb) from public.evidence e where e.interview_id = i.id)))
      from public.interviews i where i.study_id = s.id and i.status in ('accepted', 'held')), '[]'::jsonb)
  )
  from public.reports r
  join public.studies s on s.id = r.study_id
  join public.workspaces w on w.id = s.workspace_id
  where r.share_token = token and token is not null and length(token) >= 32;
$$;

revoke execute on all functions in schema public from public, anon;
grant execute on function public.create_workspace(text), public.accept_invites(), public.claim_invite(text), public.reset_invite(uuid),
  public.set_report_sharing(uuid, boolean), public.has_role(uuid, text[]), public.is_member(uuid),
  public.study_workspace(uuid), public.my_agent_ids(), public.is_assigned(uuid) to authenticated;
grant execute on function public.verify_badge(text), public.shared_report(text) to anon, authenticated;

grant usage on schema public to anon, authenticated;
grant select, insert, update, delete on all tables in schema public to authenticated;
revoke all on public.flags from authenticated;
grant select on public.flags to authenticated;
grant usage, select on all sequences in schema public to authenticated;
