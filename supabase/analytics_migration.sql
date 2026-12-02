-- Analytics funnel events table + secure RPC (safe to run on top of schema.sql)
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
