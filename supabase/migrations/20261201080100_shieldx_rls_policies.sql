-- Migration 002: ShieldX Row Level Security, Admin Verification & Auth Provisioning

-- Secure helper to verify admin role without triggering RLS recursion
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.profiles
    where id = auth.uid()
      and role = 'admin'
      and account_status = 'active'
  );
$$;

-- Prevent regular users from escalating their own role or account_status
create or replace function public.guard_profile_privilege_fields()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if auth.uid() is not null and not public.is_admin() then
    new.role := old.role;
    new.account_status := old.account_status;
  end if;
  return new;
end;
$$;

drop trigger if exists trg_guard_profile_privileges on public.profiles;
create trigger trg_guard_profile_privileges
  before update on public.profiles
  for each row execute procedure public.guard_profile_privilege_fields();

-- Auto-create profile, primary device, free subscription, and welcome notification on auth signup
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_name text;
  v_device text;
begin
  v_name := coalesce(nullif(trim(new.raw_user_meta_data->>'full_name'), ''), split_part(new.email, '@', 1));
  v_device := coalesce(nullif(trim(new.raw_user_meta_data->>'device_name'), ''), split_part(v_name, ' ', 1) || '-PC');

  insert into public.profiles (id, full_name, email, role, device_name)
  values (new.id, v_name, new.email, 'user', v_device)
  on conflict (id) do nothing;

  insert into public.devices (user_id, device_name, os_type, protection_status)
  values (new.id, v_device, 'Workstation', 'protected')
  on conflict do nothing;

  insert into public.subscriptions (user_id, plan_id, billing_cycle, amount, status, start_date, renewal_date)
  values (new.id, 'FREE', 'monthly', 0, 'active', now(), now() + interval '30 days')
  on conflict do nothing;

  insert into public.notifications (user_id, title, message, notification_type)
  values (
    new.id,
    'Welcome to ShieldX Antivirus',
    'Real-time endpoint shields are active on ' || v_device || '.',
    'success'
  );

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- Enable RLS across all 10 tables
alter table public.profiles enable row level security;
alter table public.subscription_plans enable row level security;
alter table public.subscriptions enable row level security;
alter table public.payments enable row level security;
alter table public.invoices enable row level security;
alter table public.devices enable row level security;
alter table public.scan_history enable row level security;
alter table public.security_events enable row level security;
alter table public.support_tickets enable row level security;
alter table public.notifications enable row level security;

-- 1. PROFILES POLICIES
drop policy if exists "Users read own profile or admin reads all" on public.profiles;
create policy "Users read own profile or admin reads all"
  on public.profiles for select
  using (auth.uid() = id or public.is_admin());

drop policy if exists "Users insert own profile" on public.profiles;
create policy "Users insert own profile"
  on public.profiles for insert
  with check (auth.uid() = id and role = 'user');

drop policy if exists "Users update own profile or admin updates all" on public.profiles;
create policy "Users update own profile or admin updates all"
  on public.profiles for update
  using (auth.uid() = id or public.is_admin())
  with check (auth.uid() = id or public.is_admin());

-- 2. SUBSCRIPTION PLANS POLICIES
drop policy if exists "Anyone can view active plans" on public.subscription_plans;
create policy "Anyone can view active plans"
  on public.subscription_plans for select
  using (is_active = true or public.is_admin());

drop policy if exists "Admins manage plans" on public.subscription_plans;
create policy "Admins manage plans"
  on public.subscription_plans for all
  using (public.is_admin())
  with check (public.is_admin());

-- 3. SUBSCRIPTIONS POLICIES
drop policy if exists "Users read own subscriptions or admin reads all" on public.subscriptions;
create policy "Users read own subscriptions or admin reads all"
  on public.subscriptions for select
  using (auth.uid() = user_id or public.is_admin());

drop policy if exists "Users create own subscriptions" on public.subscriptions;
create policy "Users create own subscriptions"
  on public.subscriptions for insert
  with check (auth.uid() = user_id);

drop policy if exists "Users update own subscriptions or admin updates all" on public.subscriptions;
create policy "Users update own subscriptions or admin updates all"
  on public.subscriptions for update
  using (auth.uid() = user_id or public.is_admin())
  with check (auth.uid() = user_id or public.is_admin());

-- 4. PAYMENTS POLICIES (Users cannot verify live payments or alter verification_status)
drop policy if exists "Users read own payments or admin reads all" on public.payments;
create policy "Users read own payments or admin reads all"
  on public.payments for select
  using (auth.uid() = user_id or public.is_admin());

drop policy if exists "Users create unverified evaluation payment attempts only" on public.payments;
create policy "Users create unverified evaluation payment attempts only"
  on public.payments for insert
  with check (
    auth.uid() = user_id
    and payment_mode = 'evaluation'
    and verification_status = 'unverified'
    and status in ('pending', 'evaluation_approved', 'failed')
  );

drop policy if exists "Only admins update payments" on public.payments;
create policy "Only admins update payments"
  on public.payments for update
  using (public.is_admin())
  with check (public.is_admin());

-- 5. INVOICES POLICIES (Users cannot mark invoices settled)
drop policy if exists "Users read own invoices or admin reads all" on public.invoices;
create policy "Users read own invoices or admin reads all"
  on public.invoices for select
  using (auth.uid() = user_id or public.is_admin());

drop policy if exists "Users create non-settlement statements only" on public.invoices;
create policy "Users create non-settlement statements only"
  on public.invoices for insert
  with check (
    auth.uid() = user_id
    and statement_type = 'non_settlement'
    and is_settled = false
  );

drop policy if exists "Only admins update invoices" on public.invoices;
create policy "Only admins update invoices"
  on public.invoices for update
  using (public.is_admin())
  with check (public.is_admin());

-- 6. DEVICES POLICIES
drop policy if exists "Users read own devices or admin reads all" on public.devices;
create policy "Users read own devices or admin reads all"
  on public.devices for select
  using (auth.uid() = user_id or public.is_admin());

drop policy if exists "Users manage own devices" on public.devices;
create policy "Users manage own devices"
  on public.devices for insert
  with check (auth.uid() = user_id);

drop policy if exists "Users update own devices" on public.devices;
create policy "Users update own devices"
  on public.devices for update
  using (auth.uid() = user_id or public.is_admin())
  with check (auth.uid() = user_id or public.is_admin());

-- 7. SCAN HISTORY POLICIES
drop policy if exists "Users read own scan history or admin reads all" on public.scan_history;
create policy "Users read own scan history or admin reads all"
  on public.scan_history for select
  using (auth.uid() = user_id or public.is_admin());

drop policy if exists "Users insert own scan history" on public.scan_history;
create policy "Users insert own scan history"
  on public.scan_history for insert
  with check (auth.uid() = user_id);

drop policy if exists "Users update own scan history" on public.scan_history;
create policy "Users update own scan history"
  on public.scan_history for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "Users delete own scan history" on public.scan_history;
create policy "Users delete own scan history"
  on public.scan_history for delete
  using (auth.uid() = user_id);

-- 8. SECURITY EVENTS POLICIES
drop policy if exists "Users read own security events or admin reads all" on public.security_events;
create policy "Users read own security events or admin reads all"
  on public.security_events for select
  using (auth.uid() = user_id or public.is_admin());

drop policy if exists "Users insert own security events" on public.security_events;
create policy "Users insert own security events"
  on public.security_events for insert
  with check (auth.uid() = user_id);

drop policy if exists "Users update own security events" on public.security_events;
create policy "Users update own security events"
  on public.security_events for update
  using (auth.uid() = user_id or public.is_admin())
  with check (auth.uid() = user_id or public.is_admin());

-- 9. SUPPORT TICKETS POLICIES
drop policy if exists "Users read own tickets or admin reads all" on public.support_tickets;
create policy "Users read own tickets or admin reads all"
  on public.support_tickets for select
  using (auth.uid() = user_id or public.is_admin());

drop policy if exists "Authenticated or public contact can submit ticket" on public.support_tickets;
create policy "Authenticated or public contact can submit ticket"
  on public.support_tickets for insert
  with check (user_id is null or auth.uid() = user_id);

drop policy if exists "Only admins or owners update tickets" on public.support_tickets;
create policy "Only admins or owners update tickets"
  on public.support_tickets for update
  using (auth.uid() = user_id or public.is_admin())
  with check (auth.uid() = user_id or public.is_admin());

-- 10. NOTIFICATIONS POLICIES
drop policy if exists "Users read own notifications" on public.notifications;
create policy "Users read own notifications"
  on public.notifications for select
  using (auth.uid() = user_id);

drop policy if exists "Users insert own notifications" on public.notifications;
create policy "Users insert own notifications"
  on public.notifications for insert
  with check (auth.uid() = user_id);

drop policy if exists "Users update own notifications" on public.notifications;
create policy "Users update own notifications"
  on public.notifications for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);
