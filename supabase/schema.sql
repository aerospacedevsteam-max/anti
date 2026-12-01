-- ShieldX Antivirus SaaS - Supabase PostgreSQL Schema & RLS Policies
-- Note: Demonstration schema for academic & SaaS prototype usage.

-- Enable UUID generation
create extension if not exists "pgcrypto";

-- 1. PROFILES TABLE
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null,
  email text not null unique,
  role text not null default 'user' check (role in ('user', 'admin')),
  device_name text default 'Workstation-PC',
  created_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

create policy "Users can view own profile"
  on public.profiles for select
  using (auth.uid() = id);

create policy "Users can update own profile"
  on public.profiles for update
  using (auth.uid() = id)
  with check (auth.uid() = id);

create policy "Users can insert own profile"
  on public.profiles for insert
  with check (auth.uid() = id);

-- Trigger to auto-create profile on signup
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (id, full_name, email)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'full_name', split_part(new.email, '@', 1)),
    new.email
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- 2. SUBSCRIPTIONS TABLE
create table if not exists public.subscriptions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  plan_name text not null check (plan_name in ('FREE', 'PERSONAL', 'PREMIUM', 'FAMILY')),
  billing_cycle text not null check (billing_cycle in ('monthly', 'yearly')),
  amount numeric(10, 2) not null default 0,
  status text not null default 'active' check (status in ('active', 'cancelled', 'expired')),
  start_date timestamptz not null default now(),
  renewal_date timestamptz not null default (now() + interval '30 days')
);

create index if not exists idx_subscriptions_user_id on public.subscriptions(user_id);

alter table public.subscriptions enable row level security;

create policy "Users can view own subscriptions"
  on public.subscriptions for select
  using (auth.uid() = user_id);

create policy "Users can insert own subscriptions"
  on public.subscriptions for insert
  with check (auth.uid() = user_id);

create policy "Users can update own subscriptions"
  on public.subscriptions for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- 3. SCAN HISTORY TABLE
create table if not exists public.scan_history (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  scan_type text not null check (scan_type in ('Quick Scan', 'Full Scan', 'Custom Scan')),
  files_scanned integer not null default 0,
  threats_detected integer not null default 0,
  scan_status text not null default 'completed' check (scan_status in ('completed', 'cancelled', 'threats_found')),
  duration_seconds integer not null default 0,
  target_paths text[] default '{}',
  created_at timestamptz not null default now()
);

create index if not exists idx_scan_history_user_id on public.scan_history(user_id);
create index if not exists idx_scan_history_created_at on public.scan_history(created_at desc);

alter table public.scan_history enable row level security;

create policy "Users can view own scan history"
  on public.scan_history for select
  using (auth.uid() = user_id);

create policy "Users can insert own scan history"
  on public.scan_history for insert
  with check (auth.uid() = user_id);

create policy "Users can delete own scan history"
  on public.scan_history for delete
  using (auth.uid() = user_id);

-- 4. SUPPORT TICKETS TABLE
create table if not exists public.support_tickets (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.profiles(id) on delete set null,
  subject text not null,
  message text not null,
  status text not null default 'open' check (status in ('open', 'in_progress', 'resolved')),
  created_at timestamptz not null default now()
);

create index if not exists idx_support_tickets_user_id on public.support_tickets(user_id);

alter table public.support_tickets enable row level security;

create policy "Users can view own support tickets"
  on public.support_tickets for select
  using (auth.uid() = user_id);

create policy "Users can create support tickets"
  on public.support_tickets for insert
  with check (auth.uid() = user_id or user_id is null);

create policy "Users can update own support tickets"
  on public.support_tickets for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);
