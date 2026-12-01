-- Migration 001: ShieldX Antivirus Core 10-Table Schema
-- Non-destructive migration: uses IF NOT EXISTS and ON CONFLICT DO NOTHING.

create extension if not exists "pgcrypto";

-- Shared updated_at trigger helper
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- 1. PROFILES
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null,
  email text not null unique,
  role text not null default 'user' check (role in ('user', 'admin')),
  device_name text not null default 'Workstation-01',
  account_status text not null default 'active' check (account_status in ('active', 'suspended')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_profiles_email on public.profiles(email);
create index if not exists idx_profiles_role on public.profiles(role);

drop trigger if exists trg_profiles_updated_at on public.profiles;
create trigger trg_profiles_updated_at
  before update on public.profiles
  for each row execute procedure public.set_updated_at();

-- 2. SUBSCRIPTION PLANS (Catalog)
create table if not exists public.subscription_plans (
  id text primary key check (id in ('FREE', 'PERSONAL', 'PREMIUM', 'FAMILY')),
  name text not null,
  tagline text not null,
  monthly_price numeric(10, 2) not null default 0,
  yearly_discount_percent numeric(5, 2) not null default 20,
  max_profiles integer not null default 1,
  is_recommended boolean not null default false,
  is_active boolean not null default true,
  features jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

drop trigger if exists trg_subscription_plans_updated_at on public.subscription_plans;
create trigger trg_subscription_plans_updated_at
  before update on public.subscription_plans
  for each row execute procedure public.set_updated_at();

-- Seed canonical 4 subscription plans safely
insert into public.subscription_plans (id, name, tagline, monthly_price, yearly_discount_percent, max_profiles, is_recommended, features)
values
  ('FREE', 'Free Plan', 'Essential endpoint protection for a single personal device.', 0, 20, 1, false, '["Essential system scan","Recent scan history (last 5 scans)","Security status dashboard","Real-time threat alerts","Knowledge base access"]'::jsonb),
  ('PERSONAL', 'Personal Plan', 'Complete malware defense & telemetry for everyday browsing.', 199, 20, 1, false, '["Unlimited system & custom scans","Full scan history archive","Detailed security reports","Custom folder scan selector","Email & ticket support"]'::jsonb),
  ('PREMIUM', 'Premium Plan', 'Advanced heuristics, multi-profile telemetry & priority support.', 399, 20, 3, true, '["Everything in Personal","Advanced threat analytics & reports","Priority 24/7 support response","Multiple protection profiles","Ransomware vault & web shield"]'::jsonb),
  ('FAMILY', 'Family Plan', 'Centralized cloud security for up to 5 household profiles.', 699, 20, 5, false, '["Up to 5 user profiles","Family security dashboard","Advanced threat analytics & reports","Priority 24/7 support","Unlimited scans across all devices"]'::jsonb)
on conflict (id) do nothing;

-- 3. SUBSCRIPTIONS
create table if not exists public.subscriptions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  plan_id text not null references public.subscription_plans(id) on delete restrict,
  billing_cycle text not null default 'monthly' check (billing_cycle in ('monthly', 'yearly')),
  amount numeric(10, 2) not null default 0,
  status text not null default 'active' check (status in ('active', 'cancelled', 'expired')),
  start_date timestamptz not null default now(),
  renewal_date timestamptz not null default (now() + interval '30 days'),
  cancelled_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_subscriptions_user_id on public.subscriptions(user_id);
create index if not exists idx_subscriptions_status on public.subscriptions(status);
create index if not exists idx_subscriptions_created_at on public.subscriptions(created_at desc);

drop trigger if exists trg_subscriptions_updated_at on public.subscriptions;
create trigger trg_subscriptions_updated_at
  before update on public.subscriptions
  for each row execute procedure public.set_updated_at();

-- 4. PAYMENTS
-- Note: Never stores raw card PAN, CVV, UPI PIN, or banking passwords.
-- Users cannot self-verify live payments; verification_status is restricted.
create table if not exists public.payments (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  subscription_id uuid references public.subscriptions(id) on delete set null,
  plan_id text not null references public.subscription_plans(id) on delete restrict,
  transaction_ref text not null unique,
  billing_cycle text not null check (billing_cycle in ('monthly', 'yearly')),
  payment_method text not null check (payment_method in ('credit_card', 'debit_card', 'upi', 'net_banking')),
  payment_method_label text not null,
  subtotal numeric(10, 2) not null default 0,
  discount numeric(10, 2) not null default 0,
  tax_amount numeric(10, 2) not null default 0,
  total_amount numeric(10, 2) not null default 0,
  coupon_code text,
  payment_mode text not null default 'evaluation' check (payment_mode in ('evaluation', 'live')),
  status text not null default 'pending' check (status in ('pending', 'evaluation_approved', 'completed', 'failed')),
  verification_status text not null default 'unverified' check (verification_status in ('unverified', 'verified', 'declined')),
  failure_reason text,
  customer_name text not null,
  customer_email text not null,
  billing_address text,
  billing_city text,
  billing_country text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_payments_user_id on public.payments(user_id);
create index if not exists idx_payments_transaction_ref on public.payments(transaction_ref);
create index if not exists idx_payments_created_at on public.payments(created_at desc);

drop trigger if exists trg_payments_updated_at on public.payments;
create trigger trg_payments_updated_at
  before update on public.payments
  for each row execute procedure public.set_updated_at();

-- 5. INVOICES (Statements / Non-Settlement Records)
create table if not exists public.invoices (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  payment_id uuid not null references public.payments(id) on delete cascade,
  invoice_number text not null unique,
  statement_type text not null default 'non_settlement' check (statement_type in ('non_settlement', 'tax_invoice')),
  is_settled boolean not null default false,
  amount numeric(10, 2) not null default 0,
  currency text not null default 'INR',
  issued_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_invoices_user_id on public.invoices(user_id);
create index if not exists idx_invoices_payment_id on public.invoices(payment_id);

drop trigger if exists trg_invoices_updated_at on public.invoices;
create trigger trg_invoices_updated_at
  before update on public.invoices
  for each row execute procedure public.set_updated_at();

-- 6. DEVICES
create table if not exists public.devices (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  device_name text not null,
  os_type text not null default 'Windows',
  protection_status text not null default 'protected' check (protection_status in ('protected', 'paused', 'attention')),
  modules jsonb not null default '{"realTimeGuard":true,"webShield":true,"ransomwareShield":true,"firewallMonitor":true,"cloudHeuristics":true,"usbInspector":false}'::jsonb,
  last_seen_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_devices_user_id on public.devices(user_id);

drop trigger if exists trg_devices_updated_at on public.devices;
create trigger trg_devices_updated_at
  before update on public.devices
  for each row execute procedure public.set_updated_at();

-- 7. SCAN HISTORY
create table if not exists public.scan_history (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  device_id uuid references public.devices(id) on delete set null,
  scan_type text not null check (scan_type in ('Quick Scan', 'Full Scan', 'Custom Scan')),
  files_scanned integer not null default 0,
  threats_detected integer not null default 0,
  safe_files integer not null default 0,
  duration_seconds integer not null default 0,
  scan_status text not null default 'completed' check (scan_status in ('completed', 'threats_found', 'cancelled')),
  target_paths text[] not null default '{}',
  findings jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_scan_history_user_id on public.scan_history(user_id);
create index if not exists idx_scan_history_created_at on public.scan_history(created_at desc);

drop trigger if exists trg_scan_history_updated_at on public.scan_history;
create trigger trg_scan_history_updated_at
  before update on public.scan_history
  for each row execute procedure public.set_updated_at();

-- 8. SECURITY EVENTS
create table if not exists public.security_events (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  device_id uuid references public.devices(id) on delete set null,
  scan_id uuid references public.scan_history(id) on delete set null,
  event_type text not null,
  severity text not null default 'low' check (severity in ('low', 'medium', 'high', 'critical')),
  title text not null,
  file_path text,
  action_taken text not null default 'detected' check (action_taken in ('detected', 'quarantined', 'ignored', 'resolved')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_security_events_user_id on public.security_events(user_id);
create index if not exists idx_security_events_created_at on public.security_events(created_at desc);

drop trigger if exists trg_security_events_updated_at on public.security_events;
create trigger trg_security_events_updated_at
  before update on public.security_events
  for each row execute procedure public.set_updated_at();

-- 9. SUPPORT TICKETS
create table if not exists public.support_tickets (
  id uuid primary key default gen_random_uuid(),
  ticket_code text not null unique,
  user_id uuid references public.profiles(id) on delete set null,
  name text not null,
  email text not null,
  subject text not null,
  message text not null,
  status text not null default 'open' check (status in ('open', 'in_progress', 'resolved')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_support_tickets_user_id on public.support_tickets(user_id);
create index if not exists idx_support_tickets_created_at on public.support_tickets(created_at desc);

drop trigger if exists trg_support_tickets_updated_at on public.support_tickets;
create trigger trg_support_tickets_updated_at
  before update on public.support_tickets
  for each row execute procedure public.set_updated_at();

-- 10. NOTIFICATIONS
create table if not exists public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  title text not null,
  message text not null,
  notification_type text not null default 'info' check (notification_type in ('info', 'success', 'warning')),
  is_read boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_notifications_user_id on public.notifications(user_id);
create index if not exists idx_notifications_created_at on public.notifications(created_at desc);

drop trigger if exists trg_notifications_updated_at on public.notifications;
create trigger trg_notifications_updated_at
  before update on public.notifications
  for each row execute procedure public.set_updated_at();
