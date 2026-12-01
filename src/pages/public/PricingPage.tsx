import React, { useState } from 'react';
import { Check, Minus } from 'lucide-react';
import { BillingCycle } from '../../types';
import { PricingSection } from '../../components/common/PricingSection';
import { PLAN_COMPARISON_ROWS } from '../../data/plans';

export const PricingPage: React.FC = () => {
  const [billingCycle, setBillingCycle] = useState<BillingCycle>('monthly');

  const renderCell = (val: string | boolean) => {
    if (typeof val === 'boolean') {
      return val ? (
        <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-emerald-500/15 text-emerald-400">
          <Check className="h-3.5 w-3.5" />
        </span>
      ) : (
        <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-slate-800/80 text-slate-500">
          <Minus className="h-3.5 w-3.5" />
        </span>
      );
    }
    return <span className="text-xs sm:text-sm font-medium text-slate-200">{val}</span>;
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 space-y-16">
      <div className="mx-auto max-w-2xl text-center space-y-3">
        <span className="text-xs font-bold uppercase tracking-widest text-blue-400">
          Transparent Pricing
        </span>
        <h1
          className="text-3xl sm:text-5xl font-extrabold text-white"
          style={{ fontFamily: 'var(--font-display)' }}
        >
          Security Plans for Every Need
        </h1>
        <p className="text-slate-300 text-base">
          Switch to Yearly billing for an instant 20% discount across all paid plans.
        </p>
      </div>

      <PricingSection
        billingCycle={billingCycle}
        onBillingCycleChange={setBillingCycle}
      />

      {/* Plan Comparison Table */}
      <div className="space-y-6">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-white">Plan Comparison Matrix</h2>
          <p className="mt-1 text-sm text-slate-400">
            Detailed feature breakdown across all four ShieldX protection tiers
          </p>
        </div>

        <div className="glass-card overflow-hidden rounded-2xl">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-800 bg-slate-900/70">
                  <th className="px-5 py-4 text-xs font-bold uppercase tracking-wider text-slate-400">
                    Capability
                  </th>
                  <th className="px-4 py-4 text-center text-xs font-bold uppercase tracking-wider text-slate-300">
                    Free
                  </th>
                  <th className="px-4 py-4 text-center text-xs font-bold uppercase tracking-wider text-slate-300">
                    Personal
                  </th>
                  <th className="px-4 py-4 text-center text-xs font-bold uppercase tracking-wider text-blue-400 bg-blue-950/30">
                    Premium
                  </th>
                  <th className="px-4 py-4 text-center text-xs font-bold uppercase tracking-wider text-emerald-400">
                    Family
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/70">
                {PLAN_COMPARISON_ROWS.map((row) => (
                  <tr key={row.feature} className="hover:bg-slate-900/40 transition">
                    <td className="px-5 py-3.5 text-sm font-medium text-slate-200">
                      {row.feature}
                    </td>
                    <td className="px-4 py-3.5 text-center">{renderCell(row.FREE)}</td>
                    <td className="px-4 py-3.5 text-center">{renderCell(row.PERSONAL)}</td>
                    <td className="px-4 py-3.5 text-center bg-blue-950/15">
                      {renderCell(row.PREMIUM)}
                    </td>
                    <td className="px-4 py-3.5 text-center">{renderCell(row.FAMILY)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};
