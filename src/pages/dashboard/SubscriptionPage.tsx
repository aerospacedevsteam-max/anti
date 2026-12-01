import React, { useState } from 'react';
import { CreditCard, CalendarDays, Receipt, XCircle, Download } from 'lucide-react';
import { useSecurity } from '../../contexts/SecurityContext';
import { useToast } from '../../contexts/ToastContext';
import { PLAN_MAP } from '../../data/plans';
import { BillingCycle } from '../../types';
import { PricingSection } from '../../components/common/PricingSection';
import { downloadSampleInvoice } from '../../utils/invoiceGenerator';

export const SubscriptionPage: React.FC = () => {
  const { subscription, transactions, cancelSubscription, daysRemaining } = useSecurity();
  const { addToast } = useToast();
  const [billingCycle, setBillingCycle] = useState<BillingCycle>(
    subscription.billingCycle
  );

  const currentPlan = PLAN_MAP[subscription.planName];

  const handleCancel = () => {
    cancelSubscription();
    addToast({
      title: 'Subscription cancelled',
      description: 'Status updated to cancelled until the end of the billing cycle.',
      variant: 'warning',
    });
  };

  return (
    <div className="space-y-8">
      <div>
        <h1
          className="text-2xl font-extrabold text-white"
          style={{ fontFamily: 'var(--font-display)' }}
        >
          Subscription & Billing
        </h1>
        <p className="mt-1 text-sm text-slate-400">
          Manage your active ShieldX plan, renewal schedule, and billing statements.
        </p>
      </div>

      {/* Active Subscription Banner */}
      <div className="glass-card rounded-2xl p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="rounded-full bg-blue-600/20 border border-blue-500/30 px-3 py-1 text-xs font-bold text-blue-300">
              {currentPlan.name}
            </span>
            <span
              className={`rounded-full px-2.5 py-0.5 text-xs font-semibold uppercase ${
                subscription.status === 'active'
                  ? 'bg-emerald-500/15 text-emerald-300'
                  : 'bg-amber-500/15 text-amber-300'
              }`}
            >
              {subscription.status}
            </span>
          </div>
          <p className="text-sm text-slate-300">{currentPlan.tagline}</p>
          <div className="flex flex-wrap items-center gap-4 pt-1 text-xs text-slate-400">
            <span className="inline-flex items-center gap-1.5">
              <CreditCard className="h-3.5 w-3.5 text-blue-400" />
              Billing: <strong className="text-white capitalize">{subscription.billingCycle}</strong>{' '}
              (₹{subscription.amount})
            </span>
            <span className="inline-flex items-center gap-1.5">
              <CalendarDays className="h-3.5 w-3.5 text-emerald-400" />
              Renews on{' '}
              <strong className="text-white">
                {new Date(subscription.renewalDate).toLocaleDateString()}
              </strong>{' '}
              ({daysRemaining} days left)
            </span>
          </div>
        </div>

        {subscription.planName !== 'FREE' && subscription.status === 'active' && (
          <button
            type="button"
            onClick={handleCancel}
            className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-rose-500/35 bg-rose-500/10 px-4 py-2.5 text-xs font-semibold text-rose-300 hover:bg-rose-500/20 transition shrink-0"
          >
            <XCircle className="h-4 w-4" />
            Cancel Subscription
          </button>
        )}
      </div>

      {/* Upgrade / Downgrade Section */}
      <div className="space-y-4">
        <h2 className="text-lg font-bold text-white">Change Subscription Plan</h2>
        <PricingSection
          billingCycle={billingCycle}
          onBillingCycleChange={setBillingCycle}
        />
      </div>

      {/* Billing History */}
      <div className="glass-card rounded-2xl p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Receipt className="h-5 w-5 text-blue-400" />
            <h2 className="text-base font-bold text-white">Billing History</h2>
          </div>
        </div>

        {transactions.length === 0 ? (
          <p className="text-xs text-slate-400 py-4">
            No transactions recorded yet. Select a plan above to complete checkout.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-slate-800 text-slate-400 uppercase">
                  <th className="py-2.5 pr-4">Transaction Ref</th>
                  <th className="py-2.5 pr-4">Plan & Cycle</th>
                  <th className="py-2.5 pr-4">Payment Method</th>
                  <th className="py-2.5 pr-4">Status</th>
                  <th className="py-2.5 pr-4">Amount</th>
                  <th className="py-2.5 pr-4">Date</th>
                  <th className="py-2.5 text-right">Statement</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/70 text-slate-200">
                {transactions.map((tx) => {
                  const isSuccess = tx.status !== 'FAILED';
                  return (
                    <tr key={tx.id}>
                      <td className="py-3 pr-4 font-mono text-blue-300">
                        {tx.transactionRef || tx.id}
                      </td>
                      <td className="py-3 pr-4">
                        <span className="font-semibold">{tx.planName}</span>{' '}
                        <span className="text-slate-400 capitalize">
                          ({tx.billingCycle})
                        </span>
                      </td>
                      <td className="py-3 pr-4 text-slate-300 max-w-[210px] truncate">
                        {tx.paymentMethodLabel}
                      </td>
                      <td className="py-3 pr-4">
                        <span
                          className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${
                            isSuccess
                              ? 'bg-emerald-500/15 text-emerald-300'
                              : 'bg-rose-500/15 text-rose-300'
                          }`}
                        >
                          {isSuccess ? 'Confirmed' : 'Declined'}
                        </span>
                      </td>
                      <td className="py-3 pr-4 font-bold">
                        ₹{tx.total.toLocaleString('en-IN')}
                      </td>
                      <td className="py-3 pr-4 text-slate-400">
                        {new Date(tx.createdAt).toLocaleString()}
                      </td>
                      <td className="py-3 text-right">
                        {isSuccess ? (
                          <button
                            type="button"
                            onClick={() => downloadSampleInvoice(tx)}
                            className="inline-flex items-center gap-1 rounded-lg border border-slate-700 px-2.5 py-1 text-[11px] font-semibold text-slate-200 hover:border-blue-500/50 hover:text-white transition"
                          >
                            <Download className="h-3 w-3" />
                            Statement
                          </button>
                        ) : (
                          <span className="text-[11px] text-slate-500">—</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
