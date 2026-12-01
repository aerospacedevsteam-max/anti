import React, { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import {
  ShieldCheck,
  Tag,
  CheckCircle2,
  Lock,
  ArrowRight,
  ArrowLeft,
  CreditCard,
  Smartphone,
  Building2,
  Download,
  RotateCcw,
  XCircle,
  Loader2,
  Check,
  Receipt,
  ChevronDown,
} from 'lucide-react';
import {
  BillingCycle,
  DemoTransaction,
  PaymentMethodType,
  PlanId,
} from '../../types';
import {
  DEMO_COUPONS,
  PLAN_MAP,
  SUBSCRIPTION_PLANS,
  calculateYearlyTotal,
} from '../../data/plans';
import { useAuth } from '../../contexts/AuthContext';
import { useSecurity } from '../../contexts/SecurityContext';
import { useToast } from '../../contexts/ToastContext';
import { downloadSampleInvoice } from '../../utils/invoiceGenerator';

const CREDIT_CARD_PRESETS = [
  {
    id: 'visa-ok',
    label: 'Visa •••• 4242 (Express Token)',
    maskedNumber: '4242 •••• •••• 4242',
    expiry: '08/29',
    network: 'VISA',
    outcome: 'success' as const,
  },
  {
    id: 'mc-ok',
    label: 'Mastercard •••• 5555 (Express Token)',
    maskedNumber: '5555 •••• •••• 5555',
    expiry: '11/28',
    network: 'MASTERCARD',
    outcome: 'success' as const,
  },
  {
    id: 'card-fail',
    label: 'Visa •••• 0002 (Declined Card Profile)',
    maskedNumber: '4000 •••• •••• 0002',
    expiry: '04/27',
    network: 'VISA',
    outcome: 'failure' as const,
    failureReason: 'Card issuer declined authorization (AUTH_DECLINED).',
  },
];

const DEBIT_CARD_PRESETS = [
  {
    id: 'rupay-ok',
    label: 'RuPay Debit •••• 8811 (Express Token)',
    maskedNumber: '6070 •••• •••• 8811',
    expiry: '09/29',
    network: 'RUPAY DEBIT',
    outcome: 'success' as const,
  },
  {
    id: 'visa-debit-ok',
    label: 'Visa Debit •••• 3100 (Express Token)',
    maskedNumber: '4111 •••• •••• 3100',
    expiry: '06/30',
    network: 'VISA DEBIT',
    outcome: 'success' as const,
  },
  {
    id: 'debit-fail',
    label: 'RuPay Debit •••• 0004 (Insufficient Balance Profile)',
    maskedNumber: '6070 •••• •••• 0004',
    expiry: '02/28',
    network: 'RUPAY DEBIT',
    outcome: 'failure' as const,
    failureReason: 'Insufficient funds reported by issuing bank (ERR_NSF).',
  },
];

const UPI_APPS = ['Google Pay', 'PhonePe', 'Paytm', 'BHIM UPI'];

const NET_BANKS = [
  { id: 'hdfc', name: 'HDFC Bank' },
  { id: 'icici', name: 'ICICI Bank' },
  { id: 'sbi', name: 'State Bank of India' },
  { id: 'axis', name: 'Axis Bank' },
  { id: 'kotak', name: 'Kotak Mahindra Bank' },
];

const PROCESSING_STEPS = [
  'Establishing encrypted checkout session',
  'Verifying tokenized payment method',
  'Confirming subscription authorization',
  'Activating ShieldX protection license',
];

export const CheckoutPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { completeDemoCheckout } = useSecurity();
  const { addToast } = useToast();

  const initialPlanParam = (searchParams.get('plan')?.toUpperCase() || 'PREMIUM') as PlanId;
  const initialCycleParam = (searchParams.get('cycle') === 'yearly'
    ? 'yearly'
    : 'monthly') as BillingCycle;

  const [selectedPlanId, setSelectedPlanId] = useState<PlanId>(
    PLAN_MAP[initialPlanParam] ? initialPlanParam : 'PREMIUM'
  );
  const [billingCycle, setBillingCycle] = useState<BillingCycle>(initialCycleParam);

  // Customer & Billing
  const [customerName, setCustomerName] = useState(user?.fullName || '');
  const [customerEmail, setCustomerEmail] = useState(user?.email || '');
  const [billingAddress, setBillingAddress] = useState('42 Cyber Park, Whitefield');
  const [billingCity, setBillingCity] = useState('Bengaluru');
  const [billingCountry, setBillingCountry] = useState('India');

  // Payment method state (tokenized profiles only — never collects raw PAN, CVV, PIN, or passwords)
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethodType>('credit_card');
  const [creditPresetId, setCreditPresetId] = useState('visa-ok');
  const [debitPresetId, setDebitPresetId] = useState('rupay-ok');
  const [cardHolderName, setCardHolderName] = useState(user?.fullName || 'Aarav Sharma');
  const [upiApp, setUpiApp] = useState('Google Pay');
  const [upiId, setUpiId] = useState('aarav.sharma@okaxis');
  const [selectedBank, setSelectedBank] = useState('hdfc');

  // Optional gateway verification mode (for retry flow)
  const [showVerificationOptions, setShowVerificationOptions] = useState(false);
  const [authOutcome, setAuthOutcome] = useState<'success' | 'failure'>('success');

  // Coupon
  const [couponInput, setCouponInput] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState<string | null>(null);

  // Processing & Result States
  const [isProcessing, setIsProcessing] = useState(false);
  const [processingStep, setProcessingStep] = useState(0);
  const [resultTx, setResultTx] = useState<DemoTransaction | null>(null);

  const selectedPlan = PLAN_MAP[selectedPlanId];

  useEffect(() => {
    if (user?.fullName && !customerName) setCustomerName(user.fullName);
    if (user?.email && !customerEmail) setCustomerEmail(user.email);
  }, [customerEmail, customerName, user]);

  const pricing = useMemo(() => {
    const subtotal =
      billingCycle === 'yearly'
        ? calculateYearlyTotal(selectedPlan.monthlyPrice)
        : selectedPlan.monthlyPrice;
    const couponInfo = appliedCoupon ? DEMO_COUPONS[appliedCoupon] : null;
    const discount = couponInfo
      ? Math.round((subtotal * couponInfo.discountPercent) / 100)
      : 0;
    const total = Math.max(0, subtotal - discount);
    const yearlySavings =
      billingCycle === 'yearly' && selectedPlan.monthlyPrice > 0
        ? selectedPlan.monthlyPrice * 12 - calculateYearlyTotal(selectedPlan.monthlyPrice)
        : 0;
    return { subtotal, discount, total, couponInfo, yearlySavings };
  }, [appliedCoupon, billingCycle, selectedPlan.monthlyPrice]);

  const activeCreditPreset =
    CREDIT_CARD_PRESETS.find((p) => p.id === creditPresetId) || CREDIT_CARD_PRESETS[0];
  const activeDebitPreset =
    DEBIT_CARD_PRESETS.find((p) => p.id === debitPresetId) || DEBIT_CARD_PRESETS[0];

  const handleApplyCoupon = () => {
    const code = couponInput.trim().toUpperCase();
    if (!code) return;

    if (DEMO_COUPONS[code]) {
      setAppliedCoupon(code);
      addToast({
        title: `Promo code ${code} applied`,
        description: DEMO_COUPONS[code].label,
        variant: 'success',
      });
    } else {
      addToast({
        title: 'Invalid promo code',
        description: 'Please verify your promo code and try again.',
        variant: 'warning',
      });
    }
  };

  const resolveMethodDetails = (): {
    label: string;
    outcome: 'success' | 'failure';
    failureReason?: string;
  } => {
    if (paymentMethod === 'credit_card') {
      const outcome =
        authOutcome === 'failure' ? 'failure' : activeCreditPreset.outcome;
      return {
        label: `Credit Card • ${activeCreditPreset.maskedNumber}`,
        outcome,
        failureReason:
          activeCreditPreset.outcome === 'failure'
            ? activeCreditPreset.failureReason
            : 'Card authorization was declined by the issuing bank (AUTH_DECLINED).',
      };
    }

    if (paymentMethod === 'debit_card') {
      const outcome =
        authOutcome === 'failure' ? 'failure' : activeDebitPreset.outcome;
      return {
        label: `Debit Card • ${activeDebitPreset.maskedNumber}`,
        outcome,
        failureReason:
          activeDebitPreset.outcome === 'failure'
            ? activeDebitPreset.failureReason
            : 'Debit card authorization could not be completed (ERR_DEBIT_DECLINED).',
      };
    }

    if (paymentMethod === 'upi') {
      const isDeclinedVpa = upiId.trim().toLowerCase().startsWith('declined@');
      const outcome =
        authOutcome === 'failure' || isDeclinedVpa ? 'failure' : 'success';
      return {
        label: `UPI (${upiApp}) • ${upiId.trim() || 'aarav.sharma@okaxis'}`,
        outcome,
        failureReason: isDeclinedVpa
          ? 'UPI collect request was declined by the payer handle (ERR_UPI_DECLINED).'
          : 'UPI authorization request timed out (ERR_UPI_TIMEOUT).',
      };
    }

    const bankName =
      NET_BANKS.find((b) => b.id === selectedBank)?.name || 'HDFC Bank';
    return {
      label: `Net Banking • ${bankName}`,
      outcome: authOutcome,
      failureReason: 'Net Banking authorization session timed out (ERR_NB_TIMEOUT).',
    };
  };

  const handlePayNow = (e: React.FormEvent) => {
    e.preventDefault();

    if (!customerName.trim() || !customerEmail.trim()) {
      addToast({
        title: 'Billing information required',
        description: 'Please enter your full name and billing email address.',
        variant: 'warning',
      });
      return;
    }

    if (paymentMethod === 'upi' && !upiId.includes('@')) {
      addToast({
        title: 'Enter a valid UPI ID',
        description: 'Example: name@okaxis or name@upi',
        variant: 'warning',
      });
      return;
    }

    const details = resolveMethodDetails();
    setResultTx(null);
    setIsProcessing(true);
    setProcessingStep(0);

    window.setTimeout(() => setProcessingStep(1), 650);
    window.setTimeout(() => setProcessingStep(2), 1350);
    window.setTimeout(() => setProcessingStep(3), 2050);

    window.setTimeout(() => {
      void (async () => {
        const tx = await completeDemoCheckout({
          planId: selectedPlanId,
          billingCycle,
          subtotal: pricing.subtotal,
          discount: pricing.discount,
          taxAmount: 0,
          total: pricing.total,
          couponCode: appliedCoupon || undefined,
          paymentMethod,
          paymentMethodLabel: details.label,
          customerName: customerName.trim(),
          customerEmail: customerEmail.trim(),
          billingAddress: billingAddress.trim(),
          billingCity: billingCity.trim() || 'Bengaluru',
          billingCountry: billingCountry.trim() || 'India',
          simulateOutcome: details.outcome,
          failureReason: details.failureReason,
        });

        setIsProcessing(false);
        setResultTx(tx);

        if (tx.status === 'FAILED') {
          addToast({
            title: 'Payment declined',
            description: tx.failureReason,
            variant: 'error',
          });
        } else {
          addToast({
            title: 'Subscription Activated!',
            description: `ShieldX ${selectedPlan.name} is now active on your account.`,
            variant: 'success',
          });
        }
      })();
    }, 2650);
  };

  const handleRetryPayment = () => {
    setResultTx(null);
    setAuthOutcome('success');
    if (creditPresetId === 'card-fail') setCreditPresetId('visa-ok');
    if (debitPresetId === 'debit-fail') setDebitPresetId('rupay-ok');
    if (upiId.toLowerCase().startsWith('declined@')) setUpiId('aarav.sharma@okaxis');
  };

  // Processing Screen
  if (isProcessing) {
    return (
      <div className="mx-auto max-w-lg px-4 py-16">
        <div className="glass-card rounded-3xl p-8 text-center space-y-6 border border-blue-500/30">
          <div className="relative mx-auto flex h-20 w-20 items-center justify-center">
            <span className="absolute inset-0 rounded-full bg-blue-500/20 animate-pulse-ring" />
            <div className="relative flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-600/20 border border-blue-400/40 text-blue-400">
              <Loader2 className="h-8 w-8 animate-spin" />
            </div>
          </div>

          <div className="space-y-1.5">
            <span className="inline-block rounded-full bg-blue-500/15 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-blue-300">
              ShieldX Secure Checkout
            </span>
            <h2 className="text-2xl font-extrabold text-white">
              Processing Authorization...
            </h2>
            <p className="text-xs text-slate-400">
              Confirming ₹{pricing.total.toLocaleString('en-IN')} for ShieldX{' '}
              {selectedPlan.name} ({billingCycle})
            </p>
          </div>

          <div className="space-y-2.5 text-left rounded-2xl border border-slate-800 bg-slate-900/80 p-4">
            {PROCESSING_STEPS.map((step, idx) => {
              const done = idx < processingStep;
              const current = idx === processingStep;
              return (
                <div key={step} className="flex items-center gap-3 text-xs">
                  {done ? (
                    <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-emerald-500/20 text-emerald-400">
                      <Check className="h-3.5 w-3.5" />
                    </span>
                  ) : current ? (
                    <Loader2 className="h-5 w-5 shrink-0 animate-spin text-blue-400" />
                  ) : (
                    <span className="h-5 w-5 shrink-0 rounded-full border border-slate-700" />
                  )}
                  <span
                    className={
                      done
                        ? 'text-emerald-300 font-medium'
                        : current
                        ? 'text-white font-semibold'
                        : 'text-slate-500'
                    }
                  >
                    {step}
                  </span>
                </div>
              );
            })}
          </div>

          <p className="text-[11px] text-slate-500">
            Please wait while we finalize your subscription license...
          </p>
        </div>
      </div>
    );
  }

  // Payment Failed & Retry Screen
  if (resultTx && resultTx.status === 'FAILED') {
    return (
      <div className="mx-auto max-w-xl px-4 py-12">
        <div className="glass-card rounded-3xl p-8 text-center space-y-6 border border-rose-500/40">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-rose-500/15 border border-rose-400/40 text-rose-400">
            <XCircle className="h-9 w-9" />
          </div>

          <div className="space-y-2">
            <span className="inline-block rounded-full bg-rose-500/15 px-3 py-1 text-xs font-bold uppercase tracking-wider text-rose-300">
              Authorization Declined
            </span>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white">
              Payment Could Not Be Completed
            </h1>
            <p className="text-sm text-slate-300">{resultTx.failureReason}</p>
          </div>

          <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-4 text-left text-xs space-y-2">
            <div className="flex justify-between">
              <span className="text-slate-400">Reference ID</span>
              <span className="font-mono font-bold text-rose-300">
                {resultTx.transactionRef}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Payment Method</span>
              <span className="text-slate-200">{resultTx.paymentMethodLabel}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Plan Selected</span>
              <span className="text-white font-semibold capitalize">
                {PLAN_MAP[resultTx.planName].name} ({resultTx.billingCycle})
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Subscription Status</span>
              <span className="text-amber-300 font-semibold">Unchanged (Not Activated)</span>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-3 justify-center pt-1">
            <button
              type="button"
              onClick={handleRetryPayment}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 hover:bg-blue-500 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-blue-600/25 transition"
            >
              <RotateCcw className="h-4 w-4" />
              Retry Payment
            </button>
            <button
              type="button"
              onClick={() => {
                setResultTx(null);
                setAuthOutcome('success');
              }}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-700 bg-slate-900 hover:bg-slate-800 px-5 py-3 text-sm font-semibold text-slate-200 transition"
            >
              Change Payment Method
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Order Confirmation Screen
  if (resultTx && (resultTx.status === 'SUCCESS' || resultTx.status === 'DEMO_PAID')) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-10">
        <div className="glass-card rounded-3xl p-8 text-center space-y-6 border border-emerald-500/40">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-500/15 border border-emerald-400/40 text-emerald-400">
            <CheckCircle2 className="h-9 w-9" />
          </div>

          <div className="space-y-2">
            <span className="inline-block rounded-full bg-emerald-500/15 border border-emerald-500/30 px-3 py-1 text-xs font-bold uppercase tracking-wider text-emerald-300">
              Order Confirmed
            </span>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white">
              Your ShieldX Subscription is Active!
            </h1>
            <p className="text-sm text-slate-300">
              Your account is now protected under{' '}
              <strong className="text-white">{PLAN_MAP[resultTx.planName].name}</strong>{' '}
              ({resultTx.billingCycle} billing).
            </p>
          </div>

          <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-5 text-left text-xs space-y-2.5">
            <div className="flex justify-between gap-2">
              <span className="text-slate-400">Transaction Reference</span>
              <span className="font-mono font-bold text-blue-300">
                {resultTx.transactionRef || resultTx.id}
              </span>
            </div>
            <div className="flex justify-between gap-2">
              <span className="text-slate-400">Subscriber</span>
              <span className="text-white font-medium">
                {resultTx.customerName} ({resultTx.customerEmail})
              </span>
            </div>
            <div className="flex justify-between gap-2">
              <span className="text-slate-400">Active Plan</span>
              <span className="text-white font-semibold capitalize">
                {PLAN_MAP[resultTx.planName].name} • {resultTx.billingCycle}
              </span>
            </div>
            <div className="flex justify-between gap-2">
              <span className="text-slate-400">Payment Method</span>
              <span className="text-slate-200">{resultTx.paymentMethodLabel}</span>
            </div>
            <div className="flex justify-between gap-2">
              <span className="text-slate-400">Plan Rate</span>
              <span className="text-emerald-400 font-bold">
                ₹{resultTx.total.toLocaleString('en-IN')} (Non-Settlement Statement)
              </span>
            </div>
            <div className="flex justify-between gap-2">
              <span className="text-slate-400">Activated On</span>
              <span className="text-slate-300">
                {new Date(resultTx.createdAt).toLocaleString()}
              </span>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row flex-wrap gap-3 justify-center pt-2">
            <button
              type="button"
              onClick={() => downloadSampleInvoice(resultTx)}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-emerald-600/20 transition"
            >
              <Download className="h-4 w-4" />
              Download Billing Statement
            </button>
            <button
              type="button"
              onClick={() => navigate('/dashboard')}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 hover:bg-blue-500 px-5 py-3 text-sm font-semibold text-white transition"
            >
              Go to Dashboard
              <ArrowRight className="h-4 w-4" />
            </button>
            <Link
              to="/dashboard/subscription"
              className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-700 px-5 py-3 text-sm font-semibold text-slate-200 hover:bg-slate-800 transition"
            >
              <Receipt className="h-4 w-4" />
              Billing History
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // Main Commercial Checkout View
  const methodTabs: Array<{
    id: PaymentMethodType;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
  }> = [
    { id: 'credit_card', label: 'Credit Card', icon: CreditCard },
    { id: 'debit_card', label: 'Debit Card', icon: CreditCard },
    { id: 'upi', label: 'UPI', icon: Smartphone },
    { id: 'net_banking', label: 'Net Banking', icon: Building2 },
  ];

  return (
    <div className="mx-auto max-w-6xl space-y-6 py-2">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <Link
            to="/dashboard/subscription"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-400 hover:text-blue-300 mb-2"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Subscription Plans
          </Link>
          <div className="flex flex-wrap items-center gap-3">
            <h1
              className="text-2xl sm:text-3xl font-extrabold text-white"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              Secure Subscription Checkout
            </h1>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-xs font-semibold text-emerald-300">
              <Lock className="h-3 w-3" />
              256-Bit TLS Encrypted
            </span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Left Checkout Gateway Form */}
        <form
          onSubmit={handlePayNow}
          className="lg:col-span-7 glass-card rounded-2xl p-6 sm:p-8 space-y-6"
        >
          {/* 1. Plan & Billing Cycle */}
          <div className="space-y-3">
            <h2 className="text-sm font-bold uppercase tracking-wider text-slate-300">
              1. Plan & Billing Cycle
            </h2>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                  Subscription Plan
                </label>
                <select
                  value={selectedPlanId}
                  onChange={(e) => setSelectedPlanId(e.target.value as PlanId)}
                  className="w-full rounded-xl border border-slate-700 bg-slate-900 px-3.5 py-2.5 text-sm text-white focus:border-blue-500 focus:outline-none"
                >
                  {SUBSCRIPTION_PLANS.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name} (₹{p.monthlyPrice}/mo)
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                  Billing Cycle
                </label>
                <div className="grid grid-cols-2 gap-2 rounded-xl border border-slate-700 bg-slate-900 p-1">
                  <button
                    type="button"
                    onClick={() => setBillingCycle('monthly')}
                    className={`rounded-lg py-1.5 text-xs font-semibold transition ${
                      billingCycle === 'monthly'
                        ? 'bg-blue-600 text-white'
                        : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    Monthly
                  </button>
                  <button
                    type="button"
                    onClick={() => setBillingCycle('yearly')}
                    className={`rounded-lg py-1.5 text-xs font-semibold transition ${
                      billingCycle === 'yearly'
                        ? 'bg-blue-600 text-white'
                        : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    Yearly (-20%)
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* 2. Customer & Billing Details */}
          <div className="space-y-3 border-t border-slate-800 pt-5">
            <h2 className="text-sm font-bold uppercase tracking-wider text-slate-300">
              2. Billing Information
            </h2>
            <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                  Full Name
                </label>
                <input
                  type="text"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="Aarav Sharma"
                  className="w-full rounded-xl border border-slate-700 bg-slate-900/90 px-3.5 py-2.5 text-sm text-white focus:border-blue-500 focus:outline-none"
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                  Billing Email
                </label>
                <input
                  type="email"
                  value={customerEmail}
                  onChange={(e) => setCustomerEmail(e.target.value)}
                  placeholder="you@company.com"
                  className="w-full rounded-xl border border-slate-700 bg-slate-900/90 px-3.5 py-2.5 text-sm text-white focus:border-blue-500 focus:outline-none"
                  required
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-3">
              <div className="sm:col-span-1">
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                  City
                </label>
                <input
                  type="text"
                  value={billingCity}
                  onChange={(e) => setBillingCity(e.target.value)}
                  className="w-full rounded-xl border border-slate-700 bg-slate-900/90 px-3.5 py-2.5 text-sm text-white focus:border-blue-500 focus:outline-none"
                  required
                />
              </div>
              <div className="sm:col-span-1">
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                  Country
                </label>
                <input
                  type="text"
                  value={billingCountry}
                  onChange={(e) => setBillingCountry(e.target.value)}
                  className="w-full rounded-xl border border-slate-700 bg-slate-900/90 px-3.5 py-2.5 text-sm text-white focus:border-blue-500 focus:outline-none"
                  required
                />
              </div>
              <div className="sm:col-span-1">
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                  Street Address
                </label>
                <input
                  type="text"
                  value={billingAddress}
                  onChange={(e) => setBillingAddress(e.target.value)}
                  className="w-full rounded-xl border border-slate-700 bg-slate-900/90 px-3.5 py-2.5 text-sm text-white focus:border-blue-500 focus:outline-none"
                  required
                />
              </div>
            </div>
          </div>

          {/* 3. Payment Method Selection */}
          <div className="space-y-4 border-t border-slate-800 pt-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-sm font-bold uppercase tracking-wider text-slate-300">
                3. Payment Method
              </h2>
              <span className="text-[11px] text-slate-400">
                Tokenized express authorization
              </span>
            </div>

            {/* Method Selector Tabs */}
            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
              {methodTabs.map((tab) => {
                const Icon = tab.icon;
                const active = paymentMethod === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setPaymentMethod(tab.id)}
                    className={`flex flex-col items-center justify-center gap-1.5 rounded-xl border px-3 py-3 text-xs font-semibold transition ${
                      active
                        ? 'border-blue-500 bg-blue-600/20 text-white shadow-lg shadow-blue-600/15'
                        : 'border-slate-800 bg-slate-900/70 text-slate-400 hover:border-slate-700 hover:text-slate-200'
                    }`}
                  >
                    <Icon className={`h-4 w-4 ${active ? 'text-blue-400' : ''}`} />
                    {tab.label}
                  </button>
                );
              })}
            </div>

            {/* Credit / Debit Card Form */}
            {(paymentMethod === 'credit_card' || paymentMethod === 'debit_card') && (
              <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-4 sm:p-5 space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                    Saved {paymentMethod === 'credit_card' ? 'Credit' : 'Debit'} Card Profile
                  </label>
                  <select
                    value={paymentMethod === 'credit_card' ? creditPresetId : debitPresetId}
                    onChange={(e) =>
                      paymentMethod === 'credit_card'
                        ? setCreditPresetId(e.target.value)
                        : setDebitPresetId(e.target.value)
                    }
                    className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-white focus:border-blue-500 focus:outline-none"
                  >
                    {(paymentMethod === 'credit_card'
                      ? CREDIT_CARD_PRESETS
                      : DEBIT_CARD_PRESETS
                    ).map((preset) => (
                      <option key={preset.id} value={preset.id}>
                        {preset.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                      Cardholder Name
                    </label>
                    <input
                      type="text"
                      value={cardHolderName}
                      onChange={(e) => setCardHolderName(e.target.value)}
                      placeholder="Name on card"
                      className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-white focus:border-blue-500 focus:outline-none"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <div className="flex items-center justify-between mb-1.5">
                      <label className="text-xs font-semibold text-slate-300">
                        Tokenized Card Number
                      </label>
                      <span className="text-[10px] font-bold uppercase text-sky-400">
                        {(paymentMethod === 'credit_card'
                          ? activeCreditPreset
                          : activeDebitPreset
                        ).network}
                      </span>
                    </div>
                    <input
                      type="text"
                      readOnly
                      value={
                        (paymentMethod === 'credit_card'
                          ? activeCreditPreset
                          : activeDebitPreset
                        ).maskedNumber
                      }
                      className="w-full rounded-xl border border-slate-800 bg-slate-950/90 px-3.5 py-2.5 font-mono text-sm text-slate-200 cursor-default"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                      Expiry
                    </label>
                    <input
                      type="text"
                      readOnly
                      value={
                        (paymentMethod === 'credit_card'
                          ? activeCreditPreset
                          : activeDebitPreset
                        ).expiry
                      }
                      className="w-full rounded-xl border border-slate-800 bg-slate-950/90 px-3.5 py-2.5 font-mono text-sm text-slate-200 cursor-default"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                      Security Verification
                    </label>
                    <div className="flex items-center gap-2 rounded-xl border border-slate-800 bg-slate-950/90 px-3.5 py-2.5 text-xs text-emerald-300">
                      <Lock className="h-3.5 w-3.5 shrink-0" />
                      <span>Express Token Verified</span>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* UPI Form */}
            {paymentMethod === 'upi' && (
              <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-4 sm:p-5 space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-2">
                    Select UPI App
                  </label>
                  <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                    {UPI_APPS.map((app) => (
                      <button
                        key={app}
                        type="button"
                        onClick={() => setUpiApp(app)}
                        className={`rounded-xl border px-2.5 py-2 text-xs font-semibold transition ${
                          upiApp === app
                            ? 'border-blue-500 bg-blue-600/20 text-white'
                            : 'border-slate-800 bg-slate-950 text-slate-400 hover:text-white'
                        }`}
                      >
                        {app}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="text-xs font-semibold text-slate-300">
                      UPI ID (VPA)
                    </label>
                    <div className="flex gap-2 text-[11px]">
                      <button
                        type="button"
                        onClick={() => setUpiId('aarav.sharma@okaxis')}
                        className="text-emerald-400 hover:underline"
                      >
                        Primary VPA
                      </button>
                      <button
                        type="button"
                        onClick={() => setUpiId('declined@upi')}
                        className="text-slate-400 hover:text-amber-300 hover:underline"
                      >
                        Declined VPA
                      </button>
                    </div>
                  </div>
                  <input
                    type="text"
                    value={upiId}
                    onChange={(e) => setUpiId(e.target.value)}
                    placeholder="name@okaxis"
                    className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm font-mono text-white focus:border-blue-500 focus:outline-none"
                  />
                  <p className="mt-1.5 text-[11px] text-slate-400">
                    One-tap VPA verification — no UPI PIN entry needed on this screen.
                  </p>
                </div>
              </div>
            )}

            {/* Net Banking Form */}
            {paymentMethod === 'net_banking' && (
              <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-4 sm:p-5 space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-2">
                    Select Bank
                  </label>
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                    {NET_BANKS.map((bank) => (
                      <button
                        key={bank.id}
                        type="button"
                        onClick={() => setSelectedBank(bank.id)}
                        className={`flex items-center justify-between rounded-xl border px-3.5 py-2.5 text-xs font-semibold transition ${
                          selectedBank === bank.id
                            ? 'border-blue-500 bg-blue-600/20 text-white'
                            : 'border-slate-800 bg-slate-950 text-slate-400 hover:text-white'
                        }`}
                      >
                        <span>{bank.name}</span>
                        {selectedBank === bank.id && (
                          <CheckCircle2 className="h-4 w-4 text-blue-400" />
                        )}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="rounded-xl border border-slate-800 bg-slate-950/90 p-3 text-xs text-slate-400">
                  Authorized Retail Token: <span className="font-mono text-slate-200">NB-AUTH-7401</span>
                </div>
              </div>
            )}

            {/* Collapsible Authorization Options (for failure/retry check without clutter) */}
            <div className="rounded-xl border border-slate-800/80 bg-slate-900/40 px-4 py-2.5">
              <button
                type="button"
                onClick={() => setShowVerificationOptions((v) => !v)}
                className="flex w-full items-center justify-between text-xs text-slate-400 hover:text-slate-200 transition"
              >
                <span>Authorization Options</span>
                <ChevronDown
                  className={`h-3.5 w-3.5 transition-transform ${
                    showVerificationOptions ? 'rotate-180' : ''
                  }`}
                />
              </button>
              {showVerificationOptions && (
                <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-slate-800 pt-3">
                  <span className="text-xs text-slate-300">Gateway Response:</span>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => setAuthOutcome('success')}
                      className={`rounded-lg px-3 py-1 text-xs font-semibold transition ${
                        authOutcome === 'success'
                          ? 'bg-emerald-600/25 border border-emerald-500/40 text-emerald-300'
                          : 'border border-slate-700 text-slate-400 hover:text-white'
                      }`}
                    >
                      Approve
                    </button>
                    <button
                      type="button"
                      onClick={() => setAuthOutcome('failure')}
                      className={`rounded-lg px-3 py-1 text-xs font-semibold transition ${
                        authOutcome === 'failure'
                          ? 'bg-rose-600/25 border border-rose-500/40 text-rose-300'
                          : 'border border-slate-700 text-slate-400 hover:text-white'
                      }`}
                    >
                      Decline
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>

          <button
            type="submit"
            className="inline-flex w-full items-center justify-center gap-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-emerald-600 hover:from-blue-500 hover:to-emerald-500 py-4 text-base font-bold text-white shadow-xl shadow-blue-600/25 transition"
          >
            <ShieldCheck className="h-5 w-5" />
            {pricing.total === 0
              ? `Activate ${selectedPlan.name}`
              : `Pay Now • ₹${pricing.total.toLocaleString('en-IN')}`}
          </button>
        </form>

        {/* Right Order Summary */}
        <div className="lg:col-span-5 space-y-5">
          <div className="glass-card rounded-2xl p-6 space-y-5 sticky top-24">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h2 className="text-base font-bold text-white">Order Summary</h2>
              <span className="rounded-full bg-blue-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-blue-300 capitalize">
                {billingCycle}
              </span>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-base font-bold text-white">
                  ShieldX {selectedPlan.name}
                </span>
                <span className="text-sm font-bold text-white">
                  ₹{pricing.subtotal.toLocaleString('en-IN')}
                </span>
              </div>
              <p className="text-xs text-slate-400">{selectedPlan.tagline}</p>
              {pricing.yearlySavings > 0 && (
                <p className="text-xs font-semibold text-emerald-400">
                  Includes 20% annual billing discount (saving ₹
                  {pricing.yearlySavings.toLocaleString('en-IN')}/yr)
                </p>
              )}
            </div>

            <ul className="space-y-2 border-t border-slate-800 pt-4">
              {selectedPlan.features.slice(0, 4).map((feat) => (
                <li
                  key={feat}
                  className="flex items-center gap-2 text-xs text-slate-300"
                >
                  <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-400" />
                  <span>{feat}</span>
                </li>
              ))}
            </ul>

            {/* Promo Coupon */}
            <div className="space-y-2 border-t border-slate-800 pt-4">
              <label className="block text-xs font-semibold text-slate-300">
                Promo / Coupon Code
              </label>
              <div className="flex gap-2">
                <div className="relative flex-1">
                  <Tag className="absolute left-3 top-2.5 h-4 w-4 text-slate-500" />
                  <input
                    type="text"
                    value={couponInput}
                    onChange={(e) => setCouponInput(e.target.value)}
                    placeholder="SHIELD20, WELCOME50"
                    className="w-full rounded-xl border border-slate-700 bg-slate-900 pl-9 pr-3 py-2 text-xs text-white placeholder-slate-500 focus:border-blue-500 focus:outline-none uppercase"
                  />
                </div>
                <button
                  type="button"
                  onClick={handleApplyCoupon}
                  className="rounded-xl border border-blue-500/40 bg-blue-600/20 px-4 py-2 text-xs font-semibold text-blue-300 hover:bg-blue-600/30 transition"
                >
                  Apply
                </button>
              </div>
              <p className="text-[11px] text-slate-500">
                Available offers: <code className="text-slate-300">SHIELD20</code>,{' '}
                <code className="text-slate-300">WELCOME50</code>,{' '}
                <code className="text-slate-300">FREE100</code>
              </p>
            </div>

            {/* Breakdown */}
            <div className="space-y-2.5 border-t border-slate-800 pt-4 text-sm">
              <div className="flex justify-between text-slate-300">
                <span>Subtotal</span>
                <span>₹{pricing.subtotal.toLocaleString('en-IN')}</span>
              </div>
              {pricing.couponInfo && (
                <div className="flex justify-between text-emerald-400 text-xs font-semibold">
                  <span>Promo ({appliedCoupon})</span>
                  <span>-₹{pricing.discount.toLocaleString('en-IN')}</span>
                </div>
              )}
              <div className="flex justify-between text-slate-400 text-xs">
                <span>Taxes & Fees</span>
                <span>Included (₹0)</span>
              </div>
              <div className="flex justify-between border-t border-slate-800 pt-3 text-base font-extrabold text-white">
                <span>Total Payable</span>
                <span className="text-emerald-400">
                  ₹{pricing.total.toLocaleString('en-IN')}
                </span>
              </div>
            </div>

            <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-3 text-[11px] text-slate-400 leading-relaxed">
              Instant plan activation upon confirmation. Downloadable billing statement
              included with every order.
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
