-- Make copied cards useless and gaming visible.
--
-- 1. Today's words: every valid check shows two words that change every
--    10 minutes. The real agent's field app shows the same words (it keeps
--    a week of them, so it works offline). A photocopied card or a screenshot
--    of a valid result cannot produce them.
-- 2. Clone alerts: one card checked far apart within an hour, one card
--    checked too often in a day, or one phone typing many wrong codes.
-- Every alert is kept in check_alerts (shown in Studio) and emailed.

-- ---------------------------------------------------------------------------
-- Today's words
-- ---------------------------------------------------------------------------

alter table public.cards
  add column word_secret text not null
  default replace(gen_random_uuid()::text, '-', '') || replace(gen_random_uuid()::text, '-', '');

-- Two of 64 x 64 plain words, from a keyed hash of the card secret and the
-- 10-minute window. The secret never leaves the database.
create or replace function public.card_words(secret text, win bigint)
returns text language sql immutable as $$
  select (array['Blue','Red','Green','Gold','Silver','Brown','Pink','Purple','Yellow','White','Black','Happy','Quick','Brave','Calm','Sweet','Fresh','Bright','Big','Small','Tall','Strong','Lucky','Clever','Kind','Proud','Sharp','Soft','Warm','Cool','Early','Busy','Fine','Grand','Neat','Smart','Royal','Sunny','Rainy','Golden','Shiny','Gentle','Bold','Wise','Young','Lively','Steady','Jolly','Noble','Quiet','Loud','Swift','True','Silky','Spicy','Rich','Clean','Merry','Mighty','Cheerful','Honest','Friendly','Glad','Lovely'])[1 + get_byte(h, 0) % 64]
      || ' ' ||
      (array['Mango','Pepper','Yam','Plantain','Banana','Coconut','Cashew','Okra','Tomato','Onion','Garri','Beans','Rice','Bread','Akara','Moimoi','Suya','Chinchin','Kola','Palm','Iroko','River','Lagoon','Market','Bus','Keke','Okada','Ferry','Drum','Gong','Bead','Cloth','Ankara','Gele','Basket','Tray','Pot','Kettle','Lantern','Radio','Wallet','Ticket','Lion','Eagle','Parrot','Goat','Tortoise','Elephant','Leopard','Falcon','Star','Moon','Sun','Cloud','Rain','Hill','Bridge','Road','Gate','Garden','Lemon','Pawpaw','Melon','Guava'])[1 + get_byte(h, 1) % 64]
  from (select sha256(convert_to(secret || ':' || win, 'UTF8')) as h) x;
$$;

create or replace function public.word_window()
returns bigint language sql stable as $$
  select floor(extract(epoch from now()) / 600)::bigint;
$$;

-- The signed-in agent's words for the next 7 days, with the server time so
-- the phone can correct its own clock.
create or replace function public.my_card_words()
returns jsonb language sql stable security definer set search_path = public as $$
  select jsonb_build_object(
    'now', extract(epoch from now()),
    'step', 600,
    'card', k.code,
    'market', a.home_market,
    'words', (select jsonb_agg(jsonb_build_array(w * 600, public.card_words(k.word_secret, w)) order by w)
              from generate_series(public.word_window(), public.word_window() + 1008) w))
  from public.agents a
  join public.cards k on k.agent_id = a.id and k.lost_at is null
  where a.user_id = auth.uid() and a.card_status = 'active' and a.status <> 'removed';
$$;

-- ---------------------------------------------------------------------------
-- Alerts: one table, one email path
-- ---------------------------------------------------------------------------

create table public.check_alerts (
  id uuid primary key default gen_random_uuid(),
  at timestamptz not null default now(),
  kind text not null check (kind in ('invalid_card', 'report', 'far_apart', 'busy_card', 'wrong_codes')),
  code text not null,
  agent_id uuid references public.agents (id) on delete set null,
  detail text not null
);
create index on public.check_alerts (at desc);

alter table public.check_alerts enable row level security;
create policy check_alerts_admin on public.check_alerts for select to authenticated using (public.is_eri_admin());
revoke all on public.check_alerts from anon, authenticated;
grant select on public.check_alerts to authenticated;

create or replace function public.email_alert()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  perform public.send_check_alert(
    'Eri check: ' || case new.kind
      when 'invalid_card' then 'a card that is not valid was checked'
      when 'report' then 'report from the public'
      when 'far_apart' then 'card checked in two places far apart'
      when 'busy_card' then 'card checked unusually often today'
      else 'many wrong codes from one phone'
    end || ' (' || new.code || ')',
    new.detail || E'\n\n'
    || 'Card: ' || new.code || E'\n'
    || 'Agent: ' || public.agent_label(new.agent_id) || E'\n'
    || 'Time: ' || to_char(new.at at time zone 'Africa/Lagos', 'DD Mon YYYY, HH24:MI') || ' Lagos time' || E'\n\n'
    || 'All checks and alerts: https://www.useeri.com/studio/agents/checks');
  return new;
end $$;

create trigger check_alerts_email after insert on public.check_alerts
for each row execute function public.email_alert();

-- The existing triggers now write an alert row instead of emailing directly.
create or replace function public.alert_on_check()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if new.result in ('revoked', 'card_lost') then
    insert into public.check_alerts (kind, code, agent_id, detail)
    values ('invalid_card', new.code, new.agent_id,
            'Someone just checked a ' || replace(new.result, '_', ' ') || ' card.');
  end if;
  return new;
end $$;

create or replace function public.alert_on_report()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.check_alerts (kind, code, agent_id, detail)
  values ('report', new.code, new.agent_id,
          'Someone reported an Eri agent from the check page.' || E'\n'
          || 'Message: ' || coalesce(new.message, '(none)') || E'\n'
          || 'Phone: ' || coalesce(new.phone, '(not given)'));
  return new;
end $$;

-- ---------------------------------------------------------------------------
-- The public check, now with today's words and clone alerts
-- ---------------------------------------------------------------------------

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
  n int;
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

  -- One card checked more than 30 times today (Lagos time): alert once.
  if k.code is not null then
    select count(*) into n from public.check_log
    where agent_id = aid and at >= (date_trunc('day', now() at time zone 'Africa/Lagos') at time zone 'Africa/Lagos');
    if n = 31 then
      insert into public.check_alerts (kind, code, agent_id, detail)
      values ('busy_card', c, aid, 'This card has been checked 31 times today. It may have been copied.');
    end if;
  end if;

  -- Five wrong codes from one phone in 10 minutes: alert once.
  if res = 'not_found' and client is not null then
    insert into public.check_hits (key) values ('nf:' || md5(client));
    select count(*) into n from public.check_hits where key = 'nf:' || md5(client) and at > now() - interval '10 minutes';
    if n = 5 then
      insert into public.check_alerts (kind, code, detail)
      values ('wrong_codes', c, 'One phone typed 5 codes that do not exist in 10 minutes. Someone may be guessing codes.');
    end if;
  end if;

  if res = 'active' then
    return jsonb_build_object('result', 'agent', 'check', cid, 'first_name', split_part(a.name, ' ', 1),
                              'market', a.home_market, 'photo', a.photo,
                              'words', public.card_words(k.word_secret, public.word_window()));
  elsif res = 'researcher' then
    return jsonb_build_object('result', 'researcher', 'check', cid, 'first_name', split_part(a.name, ' ', 1),
                              'workspace', ws);
  end if;
  return jsonb_build_object('result', 'invalid', 'check', cid);
end $$;

-- Adding an area can reveal a clone: the same card checked more than 20 km
-- away within the hour.
create or replace function public.add_check_area(p_check uuid, p_lat double precision, p_lng double precision)
returns void language plpgsql security definer set search_path = public as $$
declare
  r public.check_log;
  far numeric;
begin
  update public.check_log
  set lat = round(p_lat::numeric, 2), lng = round(p_lng::numeric, 2)
  where id = p_check and at > now() - interval '15 minutes' and lat is null
    and p_lat between -90 and 90 and p_lng between -180 and 180
  returning * into r;
  if r.id is null or r.agent_id is null then return; end if;

  select max(6371 * 2 * asin(sqrt(
           power(sin(radians(o.lat - r.lat) / 2), 2)
           + cos(radians(r.lat)) * cos(radians(o.lat)) * power(sin(radians(o.lng - r.lng) / 2), 2))))
  into far
  from public.check_log o
  where o.agent_id = r.agent_id and o.id <> r.id and o.lat is not null and o.at > now() - interval '1 hour';

  if far > 20 and not exists (
       select 1 from public.check_alerts
       where kind = 'far_apart' and agent_id = r.agent_id and at > now() - interval '1 hour') then
    insert into public.check_alerts (kind, code, agent_id, detail)
    values ('far_apart', r.code, r.agent_id,
            'This card was checked about ' || round(far) || ' km apart within an hour. One of them may be a copy.');
  end if;
end $$;

revoke execute on function public.card_words(text, bigint), public.word_window(), public.my_card_words(),
  public.email_alert(), public.check_agent(text, text, text), public.add_check_area(uuid, double precision, double precision)
  from public, anon, authenticated;
grant execute on function public.check_agent(text, text, text), public.add_check_area(uuid, double precision, double precision)
  to anon, authenticated;
grant execute on function public.my_card_words() to authenticated;
