-- Roots Radar — Lifecycle Emails & Lead Capture Migration (Idempotent)
-- Run in Supabase Dashboard -> SQL Editor -> New query
-- Safe to apply on top of schema.sql + security_hardening_migration.sql without downtime.

-- 1. Persist email submitted via "Send free report to email" on tree_scans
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

-- 2. Query abandoned pending checkouts (for scheduled recovery automation)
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
