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
  select exists (
    select 1
    from private.app_secrets
    where id = 'server_rpc'
      and secret = p_secret
  );
$$;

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

  if v_rank_new > v_rank_cur then
    insert into public.research_orders (scan_id, from_tier, to_tier, amount_eur, email, mode)
    values (p_scan_id, v_current.tier, v_final_tier, greatest(0, p_amount_eur), nullif(trim(p_email), ''), 'demo');
  end if;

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
