export type PlanId = 'FREE' | 'PERSONAL' | 'PREMIUM' | 'FAMILY';
export type BillingCycle = 'monthly' | 'yearly';
export type UserRole = 'user' | 'admin';

export interface UserProfile {
  id: string;
  fullName: string;
  email: string;
  role: UserRole;
  deviceName: string;
  createdAt: string;
  avatarInitials?: string;
}

export interface SubscriptionPlan {
  id: PlanId;
  name: string;
  tagline: string;
  monthlyPrice: number;
  yearlyMonthlyEquivalent: number;
  yearlyTotal: number;
  recommended?: boolean;
  maxProfiles: number;
  features: string[];
  badgeColor: string;
}

export interface UserSubscription {
  id: string;
  userId: string;
  planName: PlanId;
  billingCycle: BillingCycle;
  amount: number;
  status: 'active' | 'cancelled' | 'expired';
  startDate: string;
  renewalDate: string;
}

export type ScanType = 'Quick Scan' | 'Full Scan' | 'Custom Scan';

export interface DemoThreat {
  id: string;
  name: string;
  severity: 'Low' | 'Medium' | 'High';
  path: string;
  category: string;
  status: 'Quarantined' | 'Detected' | 'Ignored';
}

export interface ScanRecord {
  id: string;
  userId: string;
  scanType: ScanType;
  filesScanned: number;
  threatsDetected: number;
  safeFiles: number;
  durationSeconds: number;
  scanStatus: 'completed' | 'threats_found' | 'cancelled';
  targetPaths?: string[];
  threats: DemoThreat[];
  isSimulated: true;
  createdAt: string;
}

export type PaymentMethodType = 'credit_card' | 'debit_card' | 'upi' | 'net_banking';

export interface DemoTransaction {
  id: string;
  transactionRef: string;
  userId: string;
  planName: PlanId;
  billingCycle: BillingCycle;
  subtotal: number;
  discount: number;
  taxAmount?: number;
  total: number;
  couponCode?: string;
  paymentMethod: PaymentMethodType;
  paymentMethodLabel: string;
  customerName: string;
  customerEmail: string;
  billingAddress?: string;
  billingCity: string;
  billingCountry: string;
  status: 'SUCCESS' | 'FAILED' | 'DEMO_PAID';
  failureReason?: string;
  createdAt: string;
}

export interface SupportTicket {
  id: string;
  userId: string | null;
  name: string;
  email: string;
  subject: string;
  message: string;
  status: 'open' | 'in_progress' | 'resolved';
  createdAt: string;
}

export interface AppNotification {
  id: string;
  title: string;
  message: string;
  type: 'info' | 'success' | 'warning';
  read: boolean;
  createdAt: string;
}

export interface ProtectionModules {
  realTimeGuard: boolean;
  webShield: boolean;
  ransomwareShield: boolean;
  firewallMonitor: boolean;
  cloudHeuristics: boolean;
  usbInspector: boolean;
}

export interface ToastMessage {
  id: string;
  title: string;
  description?: string;
  variant: 'success' | 'info' | 'warning' | 'error';
}

export interface AdminManagedUser {
  id: string;
  fullName: string;
  email: string;
  planName: PlanId;
  billingCycle: BillingCycle;
  status: 'active' | 'suspended';
  totalScans: number;
  lastActive: string;
  joinedAt: string;
}
