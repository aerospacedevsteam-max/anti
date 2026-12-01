import { supabase } from '../lib/supabase';
import {
  AdminManagedUser,
  AppNotification,
  BillingCycle,
  DemoThreat,
  DemoTransaction,
  PaymentMethodType,
  PlanId,
  ProtectionModules,
  ScanRecord,
  SupportTicket,
  UserSubscription,
} from '../types';
import { DEFAULT_PROTECTION_MODULES } from '../data/mockData';

export async function fetchUserSubscription(
  userId: string
): Promise<UserSubscription | null> {
  const { data, error } = await supabase
    .from('subscriptions')
    .select('id, user_id, plan_id, billing_cycle, amount, status, start_date, renewal_date')
    .eq('user_id', userId)
    .order('created_at', { ascending: false })
    .limit(1)
    .maybeSingle();

  if (error || !data) return null;

  return {
    id: data.id,
    userId: data.user_id,
    planName: data.plan_id as PlanId,
    billingCycle: data.billing_cycle as BillingCycle,
    amount: Number(data.amount),
    status: data.status as UserSubscription['status'],
    startDate: data.start_date,
    renewalDate: data.renewal_date,
  };
}

export async function saveUserSubscription(params: {
  userId: string;
  planId: PlanId;
  billingCycle: BillingCycle;
  amount: number;
  status: UserSubscription['status'];
  startDate: string;
  renewalDate: string;
}): Promise<UserSubscription | null> {
  const { data: existing } = await supabase
    .from('subscriptions')
    .select('id')
    .eq('user_id', params.userId)
    .order('created_at', { ascending: false })
    .limit(1)
    .maybeSingle();

  if (existing) {
    const { data, error } = await supabase
      .from('subscriptions')
      .update({
        plan_id: params.planId,
        billing_cycle: params.billingCycle,
        amount: params.amount,
        status: params.status,
        start_date: params.startDate,
        renewal_date: params.renewalDate,
        cancelled_at: params.status === 'cancelled' ? new Date().toISOString() : null,
      })
      .eq('id', existing.id)
      .select('id, user_id, plan_id, billing_cycle, amount, status, start_date, renewal_date')
      .single();

    if (error || !data) return null;
    return {
      id: data.id,
      userId: data.user_id,
      planName: data.plan_id as PlanId,
      billingCycle: data.billing_cycle as BillingCycle,
      amount: Number(data.amount),
      status: data.status as UserSubscription['status'],
      startDate: data.start_date,
      renewalDate: data.renewal_date,
    };
  }

  const { data, error } = await supabase
    .from('subscriptions')
    .insert({
      user_id: params.userId,
      plan_id: params.planId,
      billing_cycle: params.billingCycle,
      amount: params.amount,
      status: params.status,
      start_date: params.startDate,
      renewal_date: params.renewalDate,
    })
    .select('id, user_id, plan_id, billing_cycle, amount, status, start_date, renewal_date')
    .single();

  if (error || !data) return null;
  return {
    id: data.id,
    userId: data.user_id,
    planName: data.plan_id as PlanId,
    billingCycle: data.billing_cycle as BillingCycle,
    amount: Number(data.amount),
    status: data.status as UserSubscription['status'],
    startDate: data.start_date,
    renewalDate: data.renewal_date,
  };
}

export async function fetchPrimaryDevice(userId: string): Promise<{
  id: string | null;
  modules: ProtectionModules;
}> {
  const { data, error } = await supabase
    .from('devices')
    .select('id, modules')
    .eq('user_id', userId)
    .order('created_at', { ascending: true })
    .limit(1)
    .maybeSingle();

  if (error || !data) {
    return { id: null, modules: DEFAULT_PROTECTION_MODULES };
  }

  return {
    id: data.id,
    modules: {
      ...DEFAULT_PROTECTION_MODULES,
      ...(data.modules as Partial<ProtectionModules>),
    },
  };
}

export async function upsertDeviceModules(
  userId: string,
  deviceName: string,
  modules: ProtectionModules
): Promise<void> {
  const protectionStatus = modules.realTimeGuard ? 'protected' : 'paused';
  const { data: existing } = await supabase
    .from('devices')
    .select('id')
    .eq('user_id', userId)
    .limit(1)
    .maybeSingle();

  if (existing) {
    await supabase
      .from('devices')
      .update({
        device_name: deviceName,
        modules,
        protection_status: protectionStatus,
        last_seen_at: new Date().toISOString(),
      })
      .eq('id', existing.id);
  } else {
    await supabase.from('devices').insert({
      user_id: userId,
      device_name: deviceName,
      os_type: 'Workstation',
      modules,
      protection_status: protectionStatus,
    });
  }
}

export async function fetchScanHistory(userId: string): Promise<ScanRecord[]> {
  const { data, error } = await supabase
    .from('scan_history')
    .select(
      'id, user_id, scan_type, files_scanned, threats_detected, safe_files, duration_seconds, scan_status, target_paths, findings, created_at'
    )
    .eq('user_id', userId)
    .order('created_at', { ascending: false })
    .limit(50);

  if (error || !data) return [];

  return data.map((row) => ({
    id: row.id,
    userId: row.user_id,
    scanType: row.scan_type as ScanRecord['scanType'],
    filesScanned: row.files_scanned,
    threatsDetected: row.threats_detected,
    safeFiles: row.safe_files,
    durationSeconds: row.duration_seconds,
    scanStatus: row.scan_status as ScanRecord['scanStatus'],
    targetPaths: (row.target_paths as string[]) || [],
    threats: ((row.findings as DemoThreat[]) || []).map((t) => ({ ...t })),
    isSimulated: true,
    createdAt: row.created_at,
  }));
}

export async function insertScanHistory(
  userId: string,
  record: ScanRecord
): Promise<ScanRecord> {
  const { data, error } = await supabase
    .from('scan_history')
    .insert({
      user_id: userId,
      scan_type: record.scanType,
      files_scanned: record.filesScanned,
      threats_detected: record.threatsDetected,
      safe_files: record.safeFiles,
      duration_seconds: record.durationSeconds,
      scan_status: record.scanStatus,
      target_paths: record.targetPaths || [],
      findings: record.threats,
    })
    .select('id, created_at')
    .single();

  const savedId = !error && data ? data.id : record.id;

  if (!error && data && record.threats.length > 0) {
    await supabase.from('security_events').insert(
      record.threats.map((threat) => ({
        user_id: userId,
        scan_id: data.id,
        event_type: threat.category,
        severity: threat.severity.toLowerCase(),
        title: threat.name,
        file_path: threat.path,
        action_taken: threat.status.toLowerCase(),
      }))
    );
  }

  return {
    ...record,
    id: savedId,
    createdAt: !error && data ? data.created_at : record.createdAt,
  };
}

export async function updateScanFindings(
  scanId: string,
  findings: DemoThreat[]
): Promise<void> {
  await supabase
    .from('scan_history')
    .update({ findings })
    .eq('id', scanId);
}

export async function clearUserScanHistory(userId: string): Promise<void> {
  await supabase.from('scan_history').delete().eq('user_id', userId);
}

export async function fetchTransactions(userId: string): Promise<DemoTransaction[]> {
  const { data, error } = await supabase
    .from('payments')
    .select(
      'id, user_id, plan_id, transaction_ref, billing_cycle, payment_method, payment_method_label, subtotal, discount, tax_amount, total_amount, coupon_code, status, failure_reason, customer_name, customer_email, billing_address, billing_city, billing_country, created_at'
    )
    .eq('user_id', userId)
    .order('created_at', { ascending: false })
    .limit(50);

  if (error || !data) return [];

  return data.map((row) => ({
    id: row.id,
    transactionRef: row.transaction_ref,
    userId: row.user_id,
    planName: row.plan_id as PlanId,
    billingCycle: row.billing_cycle as BillingCycle,
    subtotal: Number(row.subtotal),
    discount: Number(row.discount),
    taxAmount: Number(row.tax_amount),
    total: Number(row.total_amount),
    couponCode: row.coupon_code || undefined,
    paymentMethod: row.payment_method as PaymentMethodType,
    paymentMethodLabel: row.payment_method_label,
    customerName: row.customer_name,
    customerEmail: row.customer_email,
    billingAddress: row.billing_address || undefined,
    billingCity: row.billing_city || 'Bengaluru',
    billingCountry: row.billing_country || 'India',
    status: row.status === 'failed' ? 'FAILED' : 'SUCCESS',
    failureReason: row.failure_reason || undefined,
    createdAt: row.created_at,
  }));
}

export async function insertCheckoutPaymentAndStatement(params: {
  userId: string;
  subscriptionId?: string;
  transactionRef: string;
  planId: PlanId;
  billingCycle: BillingCycle;
  paymentMethod: PaymentMethodType;
  paymentMethodLabel: string;
  subtotal: number;
  discount: number;
  taxAmount: number;
  total: number;
  couponCode?: string;
  customerName: string;
  customerEmail: string;
  billingAddress?: string;
  billingCity: string;
  billingCountry: string;
  isFailure: boolean;
  failureReason?: string;
}): Promise<string | null> {
  // Always inserts with payment_mode = 'evaluation' and verification_status = 'unverified'
  // matching RLS policy (users cannot self-verify live payments).
  const { data: paymentRow, error: payError } = await supabase
    .from('payments')
    .insert({
      user_id: params.userId,
      subscription_id: params.subscriptionId || null,
      plan_id: params.planId,
      transaction_ref: params.transactionRef,
      billing_cycle: params.billingCycle,
      payment_method: params.paymentMethod,
      payment_method_label: params.paymentMethodLabel,
      subtotal: params.subtotal,
      discount: params.discount,
      tax_amount: params.taxAmount,
      total_amount: params.total,
      coupon_code: params.couponCode || null,
      payment_mode: 'evaluation',
      status: params.isFailure ? 'failed' : 'evaluation_approved',
      verification_status: 'unverified',
      failure_reason: params.isFailure ? params.failureReason || null : null,
      customer_name: params.customerName,
      customer_email: params.customerEmail,
      billing_address: params.billingAddress || null,
      billing_city: params.billingCity,
      billing_country: params.billingCountry,
    })
    .select('id')
    .single();

  if (payError || !paymentRow) return null;

  if (!params.isFailure) {
    await supabase.from('invoices').insert({
      user_id: params.userId,
      payment_id: paymentRow.id,
      invoice_number: `STMT-${params.transactionRef}`,
      statement_type: 'non_settlement',
      is_settled: false,
      amount: params.total,
      currency: 'INR',
    });
  }

  return paymentRow.id;
}

export async function fetchNotifications(userId: string): Promise<AppNotification[]> {
  const { data, error } = await supabase
    .from('notifications')
    .select('id, title, message, notification_type, is_read, created_at')
    .eq('user_id', userId)
    .order('created_at', { ascending: false })
    .limit(25);

  if (error || !data) return [];

  return data.map((row) => ({
    id: row.id,
    title: row.title,
    message: row.message,
    type: row.notification_type as AppNotification['type'],
    read: row.is_read,
    createdAt: row.created_at,
  }));
}

export async function insertNotification(
  userId: string,
  title: string,
  message: string,
  type: AppNotification['type']
): Promise<AppNotification | null> {
  const { data, error } = await supabase
    .from('notifications')
    .insert({
      user_id: userId,
      title,
      message,
      notification_type: type,
      is_read: false,
    })
    .select('id, title, message, notification_type, is_read, created_at')
    .single();

  if (error || !data) return null;

  return {
    id: data.id,
    title: data.title,
    message: data.message,
    type: data.notification_type as AppNotification['type'],
    read: data.is_read,
    createdAt: data.created_at,
  };
}

export async function markNotificationReadDb(id: string): Promise<void> {
  await supabase.from('notifications').update({ is_read: true }).eq('id', id);
}

export async function markAllNotificationsReadDb(userId: string): Promise<void> {
  await supabase
    .from('notifications')
    .update({ is_read: true })
    .eq('user_id', userId)
    .eq('is_read', false);
}

export async function fetchSupportTickets(
  userId: string | null,
  isAdmin: boolean
): Promise<SupportTicket[]> {
  if (!userId && !isAdmin) return [];

  let query = supabase
    .from('support_tickets')
    .select('id, ticket_code, user_id, name, email, subject, message, status, created_at')
    .order('created_at', { ascending: false })
    .limit(50);

  if (!isAdmin && userId) {
    query = query.eq('user_id', userId);
  }

  const { data, error } = await query;
  if (error || !data) return [];

  return data.map((row) => ({
    id: row.ticket_code || row.id,
    userId: row.user_id,
    name: row.name,
    email: row.email,
    subject: row.subject,
    message: row.message,
    status: row.status as SupportTicket['status'],
    createdAt: row.created_at,
  }));
}

export async function insertSupportTicket(params: {
  userId: string | null;
  name: string;
  email: string;
  subject: string;
  message: string;
}): Promise<SupportTicket> {
  const ticketCode = `TKT-${Math.floor(1050 + Math.random() * 8900)}`;

  const { data, error } = await supabase
    .from('support_tickets')
    .insert({
      ticket_code: ticketCode,
      user_id: params.userId,
      name: params.name,
      email: params.email,
      subject: params.subject,
      message: params.message,
      status: 'open',
    })
    .select('id, ticket_code, user_id, name, email, subject, message, status, created_at')
    .single();

  if (error || !data) {
    return {
      id: ticketCode,
      userId: params.userId,
      name: params.name,
      email: params.email,
      subject: params.subject,
      message: params.message,
      status: 'open',
      createdAt: new Date().toISOString(),
    };
  }

  return {
    id: data.ticket_code,
    userId: data.user_id,
    name: data.name,
    email: data.email,
    subject: data.subject,
    message: data.message,
    status: data.status as SupportTicket['status'],
    createdAt: data.created_at,
  };
}

export async function fetchAdminUsers(): Promise<AdminManagedUser[]> {
  const { data: profiles, error } = await supabase
    .from('profiles')
    .select('id, full_name, email, account_status, created_at, updated_at')
    .order('created_at', { ascending: false });

  if (error || !profiles) return [];

  const { data: subs } = await supabase
    .from('subscriptions')
    .select('user_id, plan_id, billing_cycle, created_at')
    .order('created_at', { ascending: false });

  const { data: scans } = await supabase
    .from('scan_history')
    .select('user_id');

  const subByUser = new Map<string, { plan_id: PlanId; billing_cycle: BillingCycle }>();
  for (const s of subs || []) {
    if (!subByUser.has(s.user_id)) {
      subByUser.set(s.user_id, {
        plan_id: s.plan_id as PlanId,
        billing_cycle: s.billing_cycle as BillingCycle,
      });
    }
  }

  const scanCountByUser = new Map<string, number>();
  for (const sc of scans || []) {
    scanCountByUser.set(sc.user_id, (scanCountByUser.get(sc.user_id) || 0) + 1);
  }

  return profiles.map((p) => {
    const sub = subByUser.get(p.id);
    return {
      id: p.id,
      fullName: p.full_name,
      email: p.email,
      planName: sub?.plan_id || 'FREE',
      billingCycle: sub?.billing_cycle || 'monthly',
      status: p.account_status === 'suspended' ? 'suspended' : 'active',
      totalScans: scanCountByUser.get(p.id) || 0,
      lastActive: new Date(p.updated_at || p.created_at).toLocaleDateString(),
      joinedAt: new Date(p.created_at).toLocaleDateString(),
    };
  });
}

export async function updateAdminUserStatusDb(
  userId: string,
  status: 'active' | 'suspended'
): Promise<void> {
  await supabase
    .from('profiles')
    .update({ account_status: status })
    .eq('id', userId);
}

export async function updateAdminUserPlanDb(
  userId: string,
  planName: PlanId,
  amount: number
): Promise<void> {
  const { data: existing } = await supabase
    .from('subscriptions')
    .select('id')
    .eq('user_id', userId)
    .order('created_at', { ascending: false })
    .limit(1)
    .maybeSingle();

  if (existing) {
    await supabase
      .from('subscriptions')
      .update({ plan_id: planName, amount, status: 'active' })
      .eq('id', existing.id);
  } else {
    await supabase.from('subscriptions').insert({
      user_id: userId,
      plan_id: planName,
      billing_cycle: 'monthly',
      amount,
      status: 'active',
    });
  }
}
