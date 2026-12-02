-- Roots Radar — Security Hardening Migration (Idempotent)
-- Run in Supabase Dashboard -> SQL Editor -> New query
-- Safe to apply on top of existing schema.sql + lava_migration.sql without downtime.

-- 1. Harden secret verification function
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

-- 2. Prevent duplicate 'demo' orders during Lava upgrades (keep exact RPC signature)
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

-- 3. Auto-purge abandoned pending user_context (>24h) and prevent overwriting settled sessions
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

-- 4. Atomic pending -> paid | failed transition; wipe user_context on BOTH paid & failed; prevent duplicate orders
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

-- 5. Clean up any existing failed or stale pending user_context rows immediately
update public.payment_sessions
set user_context = null
where user_context is not null
  and (status in ('paid', 'failed') or created_at < now() - interval '24 hours');

-- 6. Explicit REVOKE FROM PUBLIC + least-privilege EXECUTE grants on ALL RPC functions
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
