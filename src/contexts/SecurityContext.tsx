import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  AdminManagedUser,
  AppNotification,
  BillingCycle,
  DemoTransaction,
  PaymentMethodType,
  PlanId,
  ProtectionModules,
  ScanRecord,
  SupportTicket,
  UserSubscription,
} from '../types';
import { useAuth } from './AuthContext';
import { PLAN_MAP, calculateYearlyTotal } from '../data/plans';
import { DEFAULT_PROTECTION_MODULES } from '../data/mockData';
import {
  clearUserScanHistory,
  fetchAdminUsers,
  fetchNotifications,
  fetchPrimaryDevice,
  fetchScanHistory,
  fetchSupportTickets,
  fetchTransactions,
  fetchUserSubscription,
  insertCheckoutPaymentAndStatement,
  insertNotification,
  insertScanHistory,
  insertSupportTicket,
  markAllNotificationsReadDb,
  markNotificationReadDb,
  saveUserSubscription,
  updateAdminUserPlanDb,
  updateAdminUserStatusDb,
  updateScanFindings,
  upsertDeviceModules,
} from '../services/supabaseService';

interface SecurityContextValue {
  dataLoading: boolean;
  subscription: UserSubscription;
  scanHistory: ScanRecord[];
  transactions: DemoTransaction[];
  notifications: AppNotification[];
  protectionModules: ProtectionModules;
  tickets: SupportTicket[];
  adminUsers: AdminManagedUser[];
  unreadCount: number;
  daysRemaining: number;
  addScanRecord: (record: ScanRecord) => void;
  updateThreatStatus: (
    scanId: string,
    threatId: string,
    status: 'Quarantined' | 'Ignored'
  ) => void;
  clearScanHistory: () => void;
  completeDemoCheckout: (params: {
    planId: PlanId;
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
    simulateOutcome?: 'success' | 'failure';
    failureReason?: string;
  }) => Promise<DemoTransaction>;
  switchPlanDirect: (planId: PlanId, billingCycle: BillingCycle) => void;
  cancelSubscription: () => void;
  toggleProtectionModule: (key: keyof ProtectionModules) => void;
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;
  pushNotification: (title: string, message: string, type?: AppNotification['type']) => void;
  createSupportTicket: (params: {
    name: string;
    email: string;
    subject: string;
    message: string;
  }) => Promise<SupportTicket>;
  updateAdminUserStatus: (id: string, status: 'active' | 'suspended') => void;
  updateAdminUserPlan: (id: string, planName: PlanId) => void;
  refreshData: () => Promise<void>;
}

const SecurityContext = createContext<SecurityContextValue | undefined>(undefined);

function createDefaultSubscription(userId: string): UserSubscription {
  const now = new Date();
  const renewal = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);
  return {
    id: `sub-${userId}`,
    userId,
    planName: 'FREE',
    billingCycle: 'monthly',
    amount: 0,
    status: 'active',
    startDate: now.toISOString(),
    renewalDate: renewal.toISOString(),
  };
}

export const SecurityProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user } = useAuth();
  const activeUserId = user?.id || '';

  const [dataLoading, setDataLoading] = useState(false);
  const [subscription, setSubscription] = useState<UserSubscription>(() =>
    createDefaultSubscription('guest')
  );
  const [scanHistory, setScanHistory] = useState<ScanRecord[]>([]);
  const [transactions, setTransactions] = useState<DemoTransaction[]>([]);
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const [protectionModules, setProtectionModules] = useState<ProtectionModules>(
    DEFAULT_PROTECTION_MODULES
  );
  const [tickets, setTickets] = useState<SupportTicket[]>([]);
  const [adminUsers, setAdminUsers] = useState<AdminManagedUser[]>([]);

  const refreshData = useCallback(async () => {
    if (!user) {
      setSubscription(createDefaultSubscription('guest'));
      setScanHistory([]);
      setTransactions([]);
      setNotifications([]);
      setProtectionModules(DEFAULT_PROTECTION_MODULES);
      setTickets([]);
      setAdminUsers([]);
      return;
    }

    setDataLoading(true);
    try {
      const [sub, scans, txs, notifs, device, userTickets, managedUsers] =
        await Promise.all([
          fetchUserSubscription(user.id),
          fetchScanHistory(user.id),
          fetchTransactions(user.id),
          fetchNotifications(user.id),
          fetchPrimaryDevice(user.id),
          fetchSupportTickets(user.id, user.role === 'admin'),
          user.role === 'admin' ? fetchAdminUsers() : Promise.resolve([]),
        ]);

      setSubscription(sub || createDefaultSubscription(user.id));
      setScanHistory(scans);
      setTransactions(txs);
      setNotifications(notifs);
      setProtectionModules(device.modules);
      setTickets(userTickets);
      setAdminUsers(managedUsers);
    } finally {
      setDataLoading(false);
    }
  }, [user]);

  useEffect(() => {
    void refreshData();
  }, [refreshData]);

  const pushNotification = useCallback(
    (title: string, message: string, type: AppNotification['type'] = 'info') => {
      if (!activeUserId) return;
      void insertNotification(activeUserId, title, message, type).then((created) => {
        const next: AppNotification = created || {
          id: `notif-${Date.now()}`,
          title,
          message,
          type,
          read: false,
          createdAt: new Date().toISOString(),
        };
        setNotifications((prev) => [next, ...prev].slice(0, 25));
      });
    },
    [activeUserId]
  );

  const addScanRecord = useCallback(
    (record: ScanRecord) => {
      if (!activeUserId) return;
      const limit = subscription.planName === 'FREE' ? 5 : 50;

      setScanHistory((prev) => [record, ...prev].slice(0, limit));

      void insertScanHistory(activeUserId, record).then((saved) => {
        setScanHistory((prev) =>
          prev.map((item) => (item.id === record.id ? saved : item))
        );
      });

      pushNotification(
        `${record.scanType} Completed`,
        `Scanned ${record.filesScanned.toLocaleString()} items • ${record.threatsDetected} threat${record.threatsDetected === 1 ? '' : 's'} detected.`,
        record.threatsDetected > 0 ? 'warning' : 'success'
      );
    },
    [activeUserId, pushNotification, subscription.planName]
  );

  const updateThreatStatus = useCallback(
    (scanId: string, threatId: string, status: 'Quarantined' | 'Ignored') => {
      setScanHistory((prev) =>
        prev.map((scan) => {
          if (scan.id !== scanId) return scan;
          const updatedFindings = scan.threats.map((t) =>
            t.id === threatId ? { ...t, status } : t
          );
          void updateScanFindings(scanId, updatedFindings);
          return {
            ...scan,
            threats: updatedFindings,
          };
        })
      );
    },
    []
  );

  const clearScanHistory = useCallback(() => {
    setScanHistory([]);
    if (activeUserId) {
      void clearUserScanHistory(activeUserId);
    }
  }, [activeUserId]);

  const completeDemoCheckout = useCallback(
    async (params: {
      planId: PlanId;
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
      simulateOutcome?: 'success' | 'failure';
      failureReason?: string;
    }): Promise<DemoTransaction> => {
      const now = new Date();
      const dateStamp = now.toISOString().slice(0, 10).replace(/-/g, '');
      const randomSuffix = Math.random().toString(36).substring(2, 8).toUpperCase();
      const transactionRef = `SHX-TXN-${dateStamp}-${randomSuffix}`;
      const isFailure = params.simulateOutcome === 'failure';
      let activeSubId: string | undefined;

      if (!isFailure && activeUserId) {
        const days = params.billingCycle === 'yearly' ? 365 : 30;
        const renewalDate = new Date(now.getTime() + days * 24 * 60 * 60 * 1000);

        const savedSub = await saveUserSubscription({
          userId: activeUserId,
          planId: params.planId,
          billingCycle: params.billingCycle,
          amount: params.total,
          status: 'active',
          startDate: now.toISOString(),
          renewalDate: renewalDate.toISOString(),
        });

        const nextSub: UserSubscription = savedSub || {
          id: subscription.id,
          userId: activeUserId,
          planName: params.planId,
          billingCycle: params.billingCycle,
          amount: params.total,
          status: 'active',
          startDate: now.toISOString(),
          renewalDate: renewalDate.toISOString(),
        };
        activeSubId = nextSub.id;
        setSubscription(nextSub);

        pushNotification(
          `Subscription Activated: ${PLAN_MAP[params.planId].name}`,
          `Ref ${transactionRef} • ${params.billingCycle} billing active until ${renewalDate.toLocaleDateString()}.`,
          'success'
        );
      } else if (isFailure) {
        pushNotification(
          `Payment Attempt Declined (${transactionRef})`,
          params.failureReason || 'Payment authorization was declined. You can retry anytime.',
          'warning'
        );
      }

      if (activeUserId) {
        await insertCheckoutPaymentAndStatement({
          userId: activeUserId,
          subscriptionId: activeSubId,
          transactionRef,
          planId: params.planId,
          billingCycle: params.billingCycle,
          paymentMethod: params.paymentMethod,
          paymentMethodLabel: params.paymentMethodLabel,
          subtotal: params.subtotal,
          discount: params.discount,
          taxAmount: params.taxAmount ?? 0,
          total: params.total,
          couponCode: params.couponCode,
          customerName: params.customerName,
          customerEmail: params.customerEmail,
          billingAddress: params.billingAddress,
          billingCity: params.billingCity,
          billingCountry: params.billingCountry,
          isFailure,
          failureReason: params.failureReason,
        });
      }

      const tx: DemoTransaction = {
        id: transactionRef,
        transactionRef,
        userId: activeUserId,
        planName: params.planId,
        billingCycle: params.billingCycle,
        subtotal: params.subtotal,
        discount: params.discount,
        taxAmount: params.taxAmount ?? 0,
        total: params.total,
        couponCode: params.couponCode,
        paymentMethod: params.paymentMethod,
        paymentMethodLabel: params.paymentMethodLabel,
        customerName: params.customerName,
        customerEmail: params.customerEmail,
        billingAddress: params.billingAddress,
        billingCity: params.billingCity,
        billingCountry: params.billingCountry,
        status: isFailure ? 'FAILED' : 'SUCCESS',
        failureReason: isFailure
          ? params.failureReason || 'Payment authorization declined by issuer (AUTH_DECLINED).'
          : undefined,
        createdAt: now.toISOString(),
      };

      setTransactions((prev) => [tx, ...prev]);
      return tx;
    },
    [activeUserId, pushNotification, subscription.id]
  );

  const switchPlanDirect = useCallback(
    (planId: PlanId, billingCycle: BillingCycle) => {
      if (!activeUserId) return;
      const plan = PLAN_MAP[planId];
      const now = new Date();
      const days = billingCycle === 'yearly' ? 365 : 30;
      const renewalDate = new Date(now.getTime() + days * 24 * 60 * 60 * 1000);
      const amount =
        billingCycle === 'yearly'
          ? calculateYearlyTotal(plan.monthlyPrice)
          : plan.monthlyPrice;

      const updated: UserSubscription = {
        ...subscription,
        planName: planId,
        billingCycle,
        amount,
        status: 'active',
        startDate: now.toISOString(),
        renewalDate: renewalDate.toISOString(),
      };
      setSubscription(updated);

      void saveUserSubscription({
        userId: activeUserId,
        planId,
        billingCycle,
        amount,
        status: 'active',
        startDate: now.toISOString(),
        renewalDate: renewalDate.toISOString(),
      });

      pushNotification(
        `Plan Changed to ${plan.name}`,
        `Your subscription is now active on the ${plan.name} (${billingCycle}).`,
        'info'
      );
    },
    [activeUserId, pushNotification, subscription]
  );

  const cancelSubscription = useCallback(() => {
    if (!activeUserId) return;
    const updated: UserSubscription = {
      ...subscription,
      status: 'cancelled',
    };
    setSubscription(updated);

    void saveUserSubscription({
      userId: activeUserId,
      planId: subscription.planName,
      billingCycle: subscription.billingCycle,
      amount: subscription.amount,
      status: 'cancelled',
      startDate: subscription.startDate,
      renewalDate: subscription.renewalDate,
    });

    pushNotification(
      'Subscription Cancelled',
      'Your plan remains active until the end of the current billing period.',
      'warning'
    );
  }, [activeUserId, pushNotification, subscription]);

  const toggleProtectionModule = useCallback(
    (key: keyof ProtectionModules) => {
      setProtectionModules((prev) => {
        const updated = { ...prev, [key]: !prev[key] };
        if (activeUserId) {
          void upsertDeviceModules(
            activeUserId,
            user?.deviceName || 'Workstation-01',
            updated
          );
        }
        return updated;
      });
    },
    [activeUserId, user?.deviceName]
  );

  const markNotificationRead = useCallback((id: string) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, read: true } : n))
    );
    void markNotificationReadDb(id);
  }, []);

  const markAllNotificationsRead = useCallback(() => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
    if (activeUserId) {
      void markAllNotificationsReadDb(activeUserId);
    }
  }, [activeUserId]);

  const createSupportTicket = useCallback(
    async (params: {
      name: string;
      email: string;
      subject: string;
      message: string;
    }): Promise<SupportTicket> => {
      const ticket = await insertSupportTicket({
        userId: user?.id || null,
        name: params.name,
        email: params.email,
        subject: params.subject,
        message: params.message,
      });

      setTickets((prev) => [ticket, ...prev]);

      if (user?.id) {
        pushNotification(
          `Support Ticket ${ticket.id} Created`,
          `Our support team received your inquiry: "${ticket.subject}".`,
          'info'
        );
      }
      return ticket;
    },
    [pushNotification, user?.id]
  );

  const updateAdminUserStatus = useCallback(
    (id: string, status: 'active' | 'suspended') => {
      setAdminUsers((prev) =>
        prev.map((u) => (u.id === id ? { ...u, status } : u))
      );
      void updateAdminUserStatusDb(id, status);
    },
    []
  );

  const updateAdminUserPlan = useCallback((id: string, planName: PlanId) => {
    setAdminUsers((prev) =>
      prev.map((u) => (u.id === id ? { ...u, planName } : u))
    );
    void updateAdminUserPlanDb(id, planName, PLAN_MAP[planName].monthlyPrice);
  }, []);

  const unreadCount = notifications.filter((n) => !n.read).length;
  const daysRemaining = Math.max(
    0,
    Math.ceil(
      (new Date(subscription.renewalDate).getTime() - Date.now()) /
        (1000 * 60 * 60 * 24)
    )
  );

  return (
    <SecurityContext.Provider
      value={{
        dataLoading,
        subscription,
        scanHistory,
        transactions,
        notifications,
        protectionModules,
        tickets,
        adminUsers,
        unreadCount,
        daysRemaining,
        addScanRecord,
        updateThreatStatus,
        clearScanHistory,
        completeDemoCheckout,
        switchPlanDirect,
        cancelSubscription,
        toggleProtectionModule,
        markNotificationRead,
        markAllNotificationsRead,
        pushNotification,
        createSupportTicket,
        updateAdminUserStatus,
        updateAdminUserPlan,
        refreshData,
      }}
    >
      {children}
    </SecurityContext.Provider>
  );
};

export function useSecurity() {
  const ctx = useContext(SecurityContext);
  if (!ctx) throw new Error('useSecurity must be used within SecurityProvider');
  return ctx;
}
