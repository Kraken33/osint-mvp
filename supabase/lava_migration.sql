-- Roots Radar — Lava.top Payment Sessions Migration
-- Run once in Supabase Dashboard -> SQL Editor -> New query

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
    status = excluded.status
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

  update public.payment_sessions
  set
    status = p_status,
    paid_at = case when p_status = 'paid' then coalesce(paid_at, now()) else paid_at end,
    user_context = case when p_status = 'paid' then null else user_context end
  where contract_id = p_contract_id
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

revoke all on function public.rpc_create_payment_session(text, text, uuid, text, text, integer, text, text, jsonb) from public;
revoke all on function public.rpc_get_payment_session(text, text) from public;
revoke all on function public.rpc_mark_payment_session_status(text, text, text) from public;

grant execute on function public.rpc_create_payment_session(text, text, uuid, text, text, integer, text, text, jsonb) to anon, authenticated;
grant execute on function public.rpc_get_payment_session(text, text) to anon, authenticated;
grant execute on function public.rpc_mark_payment_session_status(text, text, text) to anon, authenticated;
