-- Main Character: its own tables, beside Bloom Budget's. Nothing existing is changed.
create table public.hub_docs (
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  path text not null check (length(path) between 3 and 200),
  data jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now(),
  primary key (user_id, path)
);
create table public.hub_push (
  id bigint generated always as identity primary key,
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  endpoint text not null unique,
  sub jsonb not null,
  created_at timestamptz not null default now()
);
create index hub_push_user on public.hub_push(user_id);
create table public.hub_sent (user_id uuid not null references auth.users(id) on delete cascade, key text not null, sent_at timestamptz not null default now(), primary key (user_id, key));
create table public.hub_keys (user_id uuid primary key default auth.uid() references auth.users(id) on delete cascade, hash text not null unique, created_at timestamptz not null default now());
create table public.hub_texts (
  user_id uuid not null references auth.users(id) on delete cascade, handle text not null, last_in timestamptz, last_out timestamptz,
  urgent boolean not null default false, reason text not null default '', updated_at timestamptz not null default now(), primary key (user_id, handle)
);
alter table public.hub_docs enable row level security;
alter table public.hub_push enable row level security;
alter table public.hub_sent enable row level security;
alter table public.hub_keys enable row level security;
alter table public.hub_texts enable row level security;
create policy "own hub docs" on public.hub_docs for all to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "own hub push" on public.hub_push for all to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "own hub key" on public.hub_keys for all to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "read own hub texts" on public.hub_texts for select to authenticated using ((select auth.uid()) = user_id);
create policy "read own hub sent" on public.hub_sent for select to authenticated using ((select auth.uid()) = user_id);
revoke all on public.hub_docs, public.hub_push, public.hub_sent, public.hub_keys, public.hub_texts from anon;
-- adds one charge to one month without touching the others already there
create function public.hub_add_tx(p_ym text, p_id text, p_tx jsonb) returns void language sql security invoker set search_path = '' as $$
  insert into public.user_months(user_id, ym, items, updated_at) values ((select auth.uid()), p_ym, jsonb_build_object(p_id, p_tx), now())
  on conflict (user_id, ym) do update set items = public.user_months.items || excluded.items, updated_at = now();
$$;
revoke execute on function public.hub_add_tx(text, text, jsonb) from public, anon;
grant execute on function public.hub_add_tx(text, text, jsonb) to authenticated;
-- private files: each person can only reach their own folder
insert into storage.buckets(id, name, public, file_size_limit) values ('hub-files', 'hub-files', false, 26214400);
create policy "own hub files" on storage.objects for all to authenticated using (bucket_id = 'hub-files' and (storage.foldername(name))[1] = (select auth.uid())::text) with check (bucket_id = 'hub-files' and (storage.foldername(name))[1] = (select auth.uid())::text);
-- only the app's owner may use the AI helper, since it spends their credit
insert into private.app_config(key, value) select 'hub_owner', id::text from auth.users order by created_at limit 1;
-- reminders: every five minutes
select cron.schedule('main-character-reminders', '*/5 * * * *', $c$ select net.http_post(url := 'https://ayjmnlzyrwiydtyrlvym.supabase.co/functions/v1/hub-remind', headers := jsonb_build_object('Content-Type','application/json','x-cron-secret',(select value from private.app_config where key='cron_secret')), body := '{}'::jsonb, timeout_milliseconds := 30000) $c$);

-- ---------- calendars ----------
create table public.hub_cals (
  id uuid primary key default gen_random_uuid(), user_id uuid not null references auth.users(id) on delete cascade,
  kind text not null default '', name text not null default 'Calendar', color text not null default '#ff5fa8', area text not null default 'me', todo boolean not null default true,
  url text not null, events jsonb not null default '[]'::jsonb, sig text not null default '', error text not null default '', synced_at timestamptz not null default now(), created_at timestamptz not null default now(), unique (user_id, url)
);
alter table public.hub_cals enable row level security;
create policy "own hub calendars" on public.hub_cals for all to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
-- the private link is never sent back to a device: the app can read everything but that, rename or recolour, and remove
revoke all on public.hub_cals from anon, authenticated;
grant select (id, user_id, kind, name, color, area, todo, events, sig, error, synced_at, created_at), update (name, color, area, todo), delete on public.hub_cals to authenticated;
-- just the events around now, for reminders
create function public.hub_cal_near(p_user uuid) returns table (ev jsonb) language sql stable security invoker set search_path = '' as $$
  select e from public.hub_cals c, jsonb_array_elements(c.events) e where c.user_id = p_user and (case when e ? 'd' then (e->>'s')::date <= (now() + interval '1 day')::date and (e->>'e')::date >= (now() - interval '1 day')::date else (e->>'s')::timestamptz between now() - interval '1 day' and now() + interval '1 day' end)
$$;
revoke execute on function public.hub_cal_near(uuid) from public, anon, authenticated;
grant execute on function public.hub_cal_near(uuid) to service_role;
-- calendars are read again every 15 minutes; plans are checked every minute, but only on days that have one
select cron.schedule('main-character-calendars', '*/15 * * * *', $c$ select net.http_post(url := 'https://ayjmnlzyrwiydtyrlvym.supabase.co/functions/v1/hub-cal', headers := jsonb_build_object('Content-Type','application/json','x-cron-secret',(select value from private.app_config where key='cron_secret')), body := '{}'::jsonb, timeout_milliseconds := 60000) where exists (select 1 from public.hub_cals) $c$);
select cron.schedule('main-character-plan', '* * * * *', $c$ select net.http_post(url := 'https://ayjmnlzyrwiydtyrlvym.supabase.co/functions/v1/hub-remind', headers := jsonb_build_object('Content-Type','application/json','x-cron-secret',(select value from private.app_config where key='cron_secret')), body := '{"blocks":true}'::jsonb, timeout_milliseconds := 30000) where exists (select 1 from public.hub_docs d join public.hub_push p using (user_id) where d.path in ('block/' || to_char(now() - interval '1 day', 'YYYY-MM-DD'), 'block/' || to_char(now(), 'YYYY-MM-DD'), 'block/' || to_char(now() + interval '1 day', 'YYYY-MM-DD'))) $c$);
