-- Roots Radar — Supabase Schema & Secure Server RPCs
-- Run once in Supabase Dashboard -> SQL Editor -> New query
-- After running this file, insert your SUPABASE_RPC_SECRET:
--   insert into private.app_secrets (id, secret)
--   values ('server_rpc', '<YOUR_SUPABASE_RPC_SECRET>')
--   on conflict (id) do update set secret = excluded.secret;

create schema if not exists private;
revoke all on schema private from public;

create table if not exists private.app_secrets (
  id text primary key,
  secret text not null,
  created_at timestamptz not null default now()
);
revoke all on table private.app_secrets from public;

create table if not exists public.tree_scans (
  scan_id uuid primary key,
  locale text not null default 'en' check (locale in ('en', 'ru', 'uk')),
  tier text not null default 'locked' check (tier in ('locked', 'basic', 'deep_archive', 'full_dossier')),
  unlocked boolean not null default false,
  email text,
  tree jsonb not null,
  teaser jsonb not null,
  full_report jsonb not null,
  deep_job jsonb not null,
  deep_archive_addon jsonb,
  full_dossier_addon jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_tree_scans_created_at on public.tree_scans (created_at desc);
create index if not exists idx_tree_scans_email on public.tree_scans (email) where email is not null;

create table if not exists public.research_orders (
  id uuid primary key default gen_random_uuid(),
  scan_id uuid not null references public.tree_scans(scan_id) on delete cascade,
  from_tier text not null,
  to_tier text not null,
  amount_eur integer not null default 0,
  email text,
  mode text not null default 'demo',
  created_at timestamptz not null default now()
);

create index if not exists idx_research_orders_scan_id on public.research_orders (scan_id);

alter table public.tree_scans enable row level security;
alter table public.research_orders enable row level security;

create or replace function private.verify_rpc_secret(p_secret text)
returns boolean
language sql
security definer
set search_path = private
as $$
  select p_secret is not null
    and length(p_secret) >= 16
    and exists (
      select 1
      from private.app_secrets
      where id = 'server_rpc'
        and secret = p_secret
    );
$$;

revoke all on function private.verify_rpc_secret(text) from public;

create or replace function public.rpc_save_tree_scan(
  p_secret text,
  p_scan_id uuid,
  p_locale text,
  p_tier text,
  p_unlocked boolean,
  p_tree jsonb,
  p_teaser jsonb,
  p_full_report jsonb,
  p_deep_job jsonb
)
returns public.tree_scans
language plpgsql
security definer
set search_path = public, private
as $$
declare
  v_row public.tree_scans;
begin
  if not private.verify_rpc_secret(p_secret) then
    raise exception 'unauthorized' using errcode = '42501';
  end if;

  insert into public.tree_scans (
    scan_id, locale, tier, unlocked, tree, teaser, full_report, deep_job
  ) values (
    p_scan_id, p_locale, p_tier, p_unlocked, p_tree, p_teaser, p_full_report, p_deep_job
  )
  on conflict (scan_id) do update set
    locale = excluded.locale,
    tier = excluded.tier,
    unlocked = excluded.unlocked,
    tree = excluded.tree,
    teaser = excluded.teaser,
    full_report = excluded.full_report,
    deep_job = excluded.deep_job,
    updated_at = now()
  returning * into v_row;

  return v_row;
end;
$$;

create or replace function public.rpc_get_tree_scan(
  p_secret text,
  p_scan_id uuid
)
returns setof public.tree_scans
language plpgsql
security definer
set search_path = public, private
as $$
begin
  if not private.verify_rpc_secret(p_secret) then
    raise exception 'unauthorized' using errcode = '42501';
  end if;

  return query
  select * from public.tree_scans where scan_id = p_scan_id limit 1;
end;
$$;

create or replace function public.rpc_upgrade_tree_scan(
  p_secret text,
  p_scan_id uuid,
  p_target_tier text,
  p_amount_eur integer,
  p_email text default null
)
returns setof public.tree_scans
language plpgsql
security definer
set search_path = public, private
as $$
declare
  v_current public.tree_scans;
  v_updated public.tree_scans;
  v_rank_cur integer;
  v_rank_new integer;
  v_final_tier text;
begin
  if not private.verify_rpc_secret(p_secret) then
    raise exception 'unauthorized' using errcode = '42501';
  end if;

  select * into v_current from public.tree_scans where scan_id = p_scan_id;
  if not found then
    return;
  end if;

  v_rank_cur := case v_current.tier
    when 'locked' then 0
    when 'basic' then 1
    when 'deep_archive' then 2
    when 'full_dossier' then 3
    else 0
  end;

  v_rank_new := case p_target_tier
    when 'basic' then 1
    when 'deep_archive' then 2
    when 'full_dossier' then 3
    else 1
  end;

  v_final_tier := case when v_rank_new > v_rank_cur then p_target_tier else v_current.tier end;

  update public.tree_scans
  set
    unlocked = true,
    tier = v_final_tier,
    email = coalesce(nullif(trim(p_email), ''), email),
    updated_at = now()
  where scan_id = p_scan_id
  returning * into v_updated;

  return next v_updated;
end;
$$;

create or replace function public.rpc_update_deep_job(
  p_secret text,
  p_scan_id uuid,
  p_deep_job jsonb
)
returns void
language plpgsql
security definer
set search_path = public, private
as $$
begin
  if not private.verify_rpc_secret(p_secret) then
    raise exception 'unauthorized' using errcode = '42501';
  end if;

  update public.tree_scans
  set
    deep_job = p_deep_job,
    updated_at = now()
  where scan_id = p_scan_id;
end;
$$;

create or replace function public.rpc_attach_deep_archive(
  p_secret text,
  p_scan_id uuid,
  p_addon jsonb
)
returns void
language plpgsql
security definer
set search_path = public, private
as $$
begin
  if not private.verify_rpc_secret(p_secret) then
    raise exception 'unauthorized' using errcode = '42501';
  end if;

  update public.tree_scans
  set
    deep_archive_addon = p_addon,
    updated_at = now()
  where scan_id = p_scan_id;
end;
$$;

create or replace function public.rpc_attach_full_dossier(
  p_secret text,
  p_scan_id uuid,
  p_addon jsonb
)
returns void
language plpgsql
security definer
set search_path = public, private
as $$
begin
  if not private.verify_rpc_secret(p_secret) then
    raise exception 'unauthorized' using errcode = '42501';
  end if;

  update public.tree_scans
  set
    full_dossier_addon = p_addon,
    updated_at = now()
  where scan_id = p_scan_id;
end;
$$;

-- First-party funnel analytics events (immune to AdBlock; strict RLS)
create table if not exists public.analytics_events (
  id bigint generated always as identity primary key,
  session_id text not null,
  event_name text not null,
  path text,
  locale text,
  referrer text,
  utm_source text,
  utm_medium text,
  utm_campaign text,
  scan_id uuid,
  props jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create index if not exists idx_analytics_events_created_at on public.analytics_events (created_at desc);
create index if not exists idx_analytics_events_name on public.analytics_events (event_name, created_at desc);
create index if not exists idx_analytics_events_session on public.analytics_events (session_id);

alter table public.analytics_events enable row level security;

create or replace function public.rpc_track_event(
  p_secret text,
  p_session_id text,
  p_event_name text,
  p_path text default null,
  p_locale text default null,
  p_referrer text default null,
  p_utm_source text default null,
  p_utm_medium text default null,
  p_utm_campaign text default null,
  p_scan_id uuid default null,
  p_props jsonb default '{}'::jsonb
)
returns void
language plpgsql
security definer
set search_path = public, private
as $$
begin
  if not private.verify_rpc_secret(p_secret) then
    raise exception 'unauthorized' using errcode = '42501';
  end if;

  insert into public.analytics_events (
    session_id,
    event_name,
    path,
    locale,
    referrer,
    utm_source,
    utm_medium,
    utm_campaign,
    scan_id,
    props
  ) values (
    p_session_id,
    p_event_name,
    p_path,
    p_locale,
    p_referrer,
    p_utm_source,
    p_utm_medium,
    p_utm_campaign,
    p_scan_id,
    coalesce(p_props, '{}'::jsonb)
  );
end;
$$;

-- ============================================================================
-- Lava.top Payment Sessions (Pending -> Paid / Failed)
-- ============================================================================

create table if not exists public.payment_sessions (
  contract_id text primary key,
  scan_id uuid not null references public.tree_scans(scan_id) on delete cascade,
  from_tier text not null,
  target_tier text not null check (target_tier in ('deep_archive', 'full_dossier')),
  amount_eur integer not null default 0,
  currency text not null default 'EUR',
  email text not null,
  status text not null default 'pending' check (status in ('pending', 'paid', 'failed')),
  user_context jsonb,
  created_at timestamptz not null default now(),
  paid_at timestamptz
);

create index if not exists idx_payment_sessions_scan_id
  on public.payment_sessions (scan_id, created_at desc);

alter table public.payment_sessions enable row level security;

create or replace function public.rpc_create_payment_session(
  p_secret text,
  p_contract_id text,
  p_scan_id uuid,
  p_from_tier text,
  p_target_tier text,
  p_amount_eur integer,
  p_currency text,
  p_email text,
  p_user_context jsonb default null
)
returns public.payment_sessions
language plpgsql
security definer
set search_path = public, private
as $$
declare
  v_row public.payment_sessions;
begin
  if not private.verify_rpc_secret(p_secret) then
    raise exception 'unauthorized' using errcode = '42501';
  end if;

  -- Opportunistic PII cleanup: wipe uploaded certificates from abandoned pending checkouts (>24h)
  update public.payment_sessions
  set user_context = null
  where status = 'pending'
    and user_context is not null
    and created_at < now() - interval '24 hours';

  insert into public.payment_sessions (
    contract_id, scan_id, from_tier, target_tier,
    amount_eur, currency, email, status, user_context
  )
  values (
    p_contract_id, p_scan_id, p_from_tier, p_target_tier,
    greatest(0, p_amount_eur), coalesce(nullif(trim(p_currency), ''), 'EUR'),
    trim(p_email), 'pending', p_user_context
  )
  on conflict (contract_id) do update set
    status = public.payment_sessions.status
  returning * into v_row;

  return v_row;
end;
$$;

create or replace function public.rpc_get_payment_session(
  p_secret text,
  p_contract_id text
)
returns setof public.payment_sessions
language plpgsql
security definer
set search_path = public, private
as $$
begin
  if not private.verify_rpc_secret(p_secret) then
    raise exception 'unauthorized' using errcode = '42501';
  end if;

  return query
  select * from public.payment_sessions where contract_id = p_contract_id;
end;
$$;

create or replace function public.rpc_mark_payment_session_status(
  p_secret text,
  p_contract_id text,
  p_status text
)
returns setof public.payment_sessions
language plpgsql
security definer
set search_path = public, private
as $$
declare
  v_row public.payment_sessions;
begin
  if not private.verify_rpc_secret(p_secret) then
    raise exception 'unauthorized' using errcode = '42501';
  end if;

  if p_status not in ('paid', 'failed') then
    raise exception 'invalid_status' using errcode = '22023';
  end if;

  update public.payment_sessions
  set
    status = p_status,
    paid_at = case when p_status = 'paid' then coalesce(paid_at, now()) else paid_at end,
    user_context = null
  where contract_id = p_contract_id
    and status = 'pending'
  returning * into v_row;

  if not found then
    return;
  end if;

  if p_status = 'paid' then
    insert into public.research_orders (scan_id, from_tier, to_tier, amount_eur, email, mode)
    values (v_row.scan_id, v_row.from_tier, v_row.target_tier, v_row.amount_eur, v_row.email, 'lava');
  end if;

  return next v_row;
end;
$$;

revoke all on function public.rpc_save_tree_scan(text, uuid, text, text, boolean, jsonb, jsonb, jsonb, jsonb) from public;
revoke all on function public.rpc_get_tree_scan(text, uuid) from public;
revoke all on function public.rpc_upgrade_tree_scan(text, uuid, text, integer, text) from public;
revoke all on function public.rpc_update_deep_job(text, uuid, jsonb) from public;
revoke all on function public.rpc_attach_deep_archive(text, uuid, jsonb) from public;
revoke all on function public.rpc_attach_full_dossier(text, uuid, jsonb) from public;
revoke all on function public.rpc_track_event(text, text, text, text, text, text, text, text, text, uuid, jsonb) from public;
revoke all on function public.rpc_create_payment_session(text, text, uuid, text, text, integer, text, text, jsonb) from public;
revoke all on function public.rpc_get_payment_session(text, text) from public;
revoke all on function public.rpc_mark_payment_session_status(text, text, text) from public;

grant execute on function public.rpc_save_tree_scan(text, uuid, text, text, boolean, jsonb, jsonb, jsonb, jsonb) to anon, authenticated, service_role;
grant execute on function public.rpc_get_tree_scan(text, uuid) to anon, authenticated, service_role;
grant execute on function public.rpc_upgrade_tree_scan(text, uuid, text, integer, text) to anon, authenticated, service_role;
grant execute on function public.rpc_update_deep_job(text, uuid, jsonb) to anon, authenticated, service_role;
grant execute on function public.rpc_attach_deep_archive(text, uuid, jsonb) to anon, authenticated, service_role;
grant execute on function public.rpc_attach_full_dossier(text, uuid, jsonb) to anon, authenticated, service_role;
grant execute on function public.rpc_track_event(text, text, text, text, text, text, text, text, text, uuid, jsonb) to anon, authenticated, service_role;
grant execute on function public.rpc_create_payment_session(text, text, uuid, text, text, integer, text, text, jsonb) to anon, authenticated, service_role;
grant execute on function public.rpc_get_payment_session(text, text) to anon, authenticated, service_role;
grant execute on function public.rpc_mark_payment_session_status(text, text, text) to anon, authenticated, service_role;

-- ============================================================================
-- Lifecycle Emails & Lead Persistence RPCs
-- ============================================================================

create or replace function public.rpc_save_scan_email(
  p_secret text,
  p_scan_id uuid,
  p_email text
)
returns void
language plpgsql
security definer
set search_path = public, private
as $$
declare
  v_clean_email text;
begin
  if not private.verify_rpc_secret(p_secret) then
    raise exception 'unauthorized' using errcode = '42501';
  end if;

  v_clean_email := nullif(trim(p_email), '');
  if v_clean_email is null or length(v_clean_email) > 254 then
    return;
  end if;

  update public.tree_scans
  set
    email = coalesce(nullif(trim(email), ''), v_clean_email),
    updated_at = now()
  where scan_id = p_scan_id;
end;
$$;

create or replace function public.rpc_list_abandoned_checkouts(
  p_secret text,
  p_min_age_minutes integer default 90,
  p_max_age_hours integer default 48
)
returns table (
  contract_id text,
  scan_id uuid,
  target_tier text,
  amount_eur integer,
  currency text,
  email text,
  locale text,
  created_at timestamptz
)
language plpgsql
security definer
set search_path = public, private
as $$
begin
  if not private.verify_rpc_secret(p_secret) then
    raise exception 'unauthorized' using errcode = '42501';
  end if;

  return query
  select
    ps.contract_id,
    ps.scan_id,
    ps.target_tier,
    ps.amount_eur,
    ps.currency,
    ps.email,
    coalesce(ts.locale, 'ru') as locale,
    ps.created_at
  from public.payment_sessions ps
  join public.tree_scans ts on ts.scan_id = ps.scan_id
  where ps.status = 'pending'
    and ps.created_at <= now() - make_interval(mins => greatest(15, p_min_age_minutes))
    and ps.created_at >= now() - make_interval(hours => greatest(1, p_max_age_hours))
    and ts.tier in ('locked', 'basic')
    and not exists (
      select 1
      from public.payment_sessions paid
      where paid.scan_id = ps.scan_id
        and paid.status = 'paid'
    )
  order by ps.created_at desc
  limit 100;
end;
$$;

revoke all on function public.rpc_save_scan_email(text, uuid, text) from public;
revoke all on function public.rpc_list_abandoned_checkouts(text, integer, integer) from public;

grant execute on function public.rpc_save_scan_email(text, uuid, text) to anon, authenticated, service_role;
grant execute on function public.rpc_list_abandoned_checkouts(text, integer, integer) to anon, authenticated, service_role;
