import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Check, Sparkles, ArrowUpRight, ArrowDownRight } from 'lucide-react';
import { BillingCycle, PlanId } from '../../types';
import { SUBSCRIPTION_PLANS } from '../../data/plans';
import { useAuth } from '../../contexts/AuthContext';
import { useSecurity } from '../../contexts/SecurityContext';

interface PricingSectionProps {
  billingCycle: BillingCycle;
  onBillingCycleChange: (cycle: BillingCycle) => void;
}

const PLAN_ORDER: Record<PlanId, number> = {
  FREE: 0,
  PERSONAL: 1,
  PREMIUM: 2,
  FAMILY: 3,
};

export const PricingSection: React.FC<PricingSectionProps> = ({
  billingCycle,
  onBillingCycleChange,
}) => {
  const { user } = useAuth();
  const { subscription } = useSecurity();
  const navigate = useNavigate();

  const currentPlanId: PlanId | null = user ? subscription.planName : null;

  const handleSelectPlan = (planId: PlanId) => {
    if (!user) {
      navigate(`/register?plan=${planId}&cycle=${billingCycle}`);
      return;
    }
    navigate(`/checkout?plan=${planId}&cycle=${billingCycle}`);
  };

  return (
    <div>
      {/* Monthly / Yearly Toggle */}
      <div className="flex flex-col items-center justify-center gap-3 mb-10">
        <div className="inline-flex items-center rounded-2xl border border-slate-800 bg-[#0A1224] p-1.5 shadow-inner">
          <button
            type="button"
            onClick={() => onBillingCycleChange('monthly')}
            className={`rounded-xl px-5 py-2 text-sm font-semibold transition ${
              billingCycle === 'monthly'
                ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/25'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            Monthly Billing
          </button>
          <button
            type="button"
            onClick={() => onBillingCycleChange('yearly')}
            className={`inline-flex items-center gap-2 rounded-xl px-5 py-2 text-sm font-semibold transition ${
              billingCycle === 'yearly'
                ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/25'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            Yearly Billing
            <span className="rounded-full bg-emerald-500/20 border border-emerald-500/30 px-2 py-0.5 text-[11px] font-bold text-emerald-300">
              Save 20%
            </span>
          </button>
        </div>
        <p className="text-xs text-slate-400">
          All prices shown in INR (₹). Instant activation with flexible monthly or annual billing.
        </p>
      </div>

      {/* Cards Grid */}
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-4">
        {SUBSCRIPTION_PLANS.map((plan) => {
          const isCurrent =
            currentPlanId === plan.id && subscription.billingCycle === billingCycle;
          const isSameTierDifferentCycle =
            currentPlanId === plan.id && subscription.billingCycle !== billingCycle;

          const displayPrice =
            billingCycle === 'yearly'
              ? plan.yearlyMonthlyEquivalent
              : plan.monthlyPrice;

          let actionLabel = 'Choose Plan';
          let ActionIcon = ArrowUpRight;

          if (isCurrent) {
            actionLabel = 'Current Plan';
          } else if (isSameTierDifferentCycle) {
            actionLabel = `Switch to ${billingCycle === 'yearly' ? 'Yearly' : 'Monthly'}`;
          } else if (currentPlanId) {
            if (PLAN_ORDER[plan.id] > PLAN_ORDER[currentPlanId]) {
              actionLabel = 'Upgrade Plan';
              ActionIcon = ArrowUpRight;
            } else {
              actionLabel = 'Downgrade Plan';
              ActionIcon = ArrowDownRight;
            }
          } else if (plan.id === 'FREE') {
            actionLabel = 'Get Started Free';
          } else {
            actionLabel = `Get ${plan.name.replace(' Plan', '')}`;
          }

          return (
            <div
              key={plan.id}
              className={`relative flex flex-col rounded-2xl p-6 transition-all ${
                plan.recommended
                  ? 'border-2 border-blue-500 bg-gradient-to-b from-blue-950/55 via-[#0B152C] to-[#081022] shadow-2xl shadow-blue-600/15'
                  : 'glass-card glass-card-hover'
              }`}
            >
              {plan.recommended && (
                <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-blue-600 to-sky-500 px-3.5 py-1 text-xs font-bold text-white shadow-lg">
                  <Sparkles className="h-3.5 w-3.5" />
                  Recommended
                </div>
              )}

              <div className="flex items-start justify-between gap-2">
                <div>
                  <h3 className="text-lg font-bold text-white">{plan.name}</h3>
                  <p className="mt-1 text-xs text-slate-400 leading-relaxed min-h-[34px]">
                    {plan.tagline}
                  </p>
                </div>
                {currentPlanId === plan.id && (
                  <span className="shrink-0 rounded-full border border-emerald-500/40 bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-300">
                    Active
                  </span>
                )}
              </div>

              <div className="mt-5 pb-5 border-b border-slate-800/80">
                <div className="flex items-baseline gap-1.5">
                  <span className="text-3xl font-extrabold text-white tracking-tight">
                    ₹{displayPrice}
                  </span>
                  <span className="text-sm text-slate-400">/month</span>
                </div>
                {billingCycle === 'yearly' && plan.monthlyPrice > 0 ? (
                  <p className="mt-1 text-xs text-emerald-400 font-medium">
                    ₹{plan.yearlyTotal}/year billed annually (20% off)
                  </p>
                ) : (
                  <p className="mt-1 text-xs text-slate-500">
                    {plan.monthlyPrice === 0
                      ? 'Free forever • No card required'
                      : 'Billed monthly • Cancel anytime'}
                  </p>
                )}
              </div>

              <ul className="mt-5 flex-1 space-y-3 text-sm">
                {plan.features.map((feat) => (
                  <li key={feat} className="flex items-start gap-2.5 text-slate-300">
                    <span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-emerald-500/15 text-emerald-400">
                      <Check className="h-3 w-3" />
                    </span>
                    <span className="text-xs sm:text-sm leading-snug">{feat}</span>
                  </li>
                ))}
              </ul>

              <button
                type="button"
                onClick={() => handleSelectPlan(plan.id)}
                className={`mt-6 inline-flex w-full items-center justify-center gap-1.5 rounded-xl px-4 py-2.5 text-sm font-semibold transition ${
                  isCurrent
                    ? 'border border-emerald-500/40 bg-emerald-500/15 text-emerald-300 hover:bg-emerald-500/25'
                    : plan.recommended
                    ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/30 hover:bg-blue-500'
                    : 'border border-slate-700 bg-slate-900/90 text-white hover:border-blue-500/50 hover:bg-slate-800'
                }`}
              >
                {actionLabel}
                {!isCurrent && <ActionIcon className="h-4 w-4" />}
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
};
