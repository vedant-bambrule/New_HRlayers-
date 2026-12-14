-- HRlayers database schema. Paste into Supabase > SQL Editor > Run.

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text,
  plan text not null default 'free' check (plan in ('free','starter','team','enterprise')),
  seats int not null default 1,
  paypal_subscription_id text,
  api_key_hash text unique,
  created_at timestamptz not null default now()
);

alter table public.profiles
  add column if not exists paypal_subscription_id text;

create unique index if not exists profiles_paypal_subscription_id_idx
  on public.profiles(paypal_subscription_id)
  where paypal_subscription_id is not null;

create table if not exists public.memos (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null,
  doc_type text not null default 'termination'
    check (doc_type in ('termination','pip','investigation','review','other')),
  body text not null default '',
  status text not null default 'draft' check (status in ('draft','reviewed','cleared')),
  score int,
  signed_off_by text,
  signed_off_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.findings (
  id uuid primary key default gen_random_uuid(),
  memo_id uuid references public.memos(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  source text not null check (source in ('ai','rule')),
  rule_id text,
  severity text not null check (severity in ('high','medium','low')),
  tier text not null check (tier in ('must_fix','should_fix')),
  category text not null,
  quote text not null,
  start_idx int not null default 0,
  end_idx int not null default 0,
  explanation text,
  citation text,
  rewrite text,
  resolution text not null default 'open' check (resolution in ('open','accepted','ignored')),
  ignore_reason text,
  created_at timestamptz not null default now()
);

create table if not exists public.audit_log (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  memo_id uuid,
  action text not null,
  detail jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create index if not exists memos_user_idx on public.memos(user_id, updated_at desc);
create index if not exists findings_memo_idx on public.findings(memo_id);
create index if not exists audit_user_action_idx on public.audit_log(user_id, action, created_at);

-- Auto-create a profile when a user signs up
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, email) values (new.id, new.email);
  return new;
end; $$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

-- Row Level Security: users only see their own rows
alter table public.profiles enable row level security;
alter table public.memos enable row level security;
alter table public.findings enable row level security;
alter table public.audit_log enable row level security;

drop policy if exists "own profile read" on public.profiles;
drop policy if exists "own memos" on public.memos;
drop policy if exists "own findings" on public.findings;
drop policy if exists "own audit read" on public.audit_log;

create policy "own profile read" on public.profiles for select using (auth.uid() = id);
create policy "own memos" on public.memos for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "own findings" on public.findings for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "own audit read" on public.audit_log for select using (auth.uid() = user_id);
-- Profiles (plan, seats, PayPal subscription id, API key) and audit inserts are only written
-- by the server using the service role key, so users cannot upgrade themselves.
