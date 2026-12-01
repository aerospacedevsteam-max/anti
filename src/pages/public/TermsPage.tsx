import React from 'react';

export const TermsPage: React.FC = () => {
  return (
    <div className="mx-auto max-w-4xl px-4 py-14 sm:px-6 lg:px-8 space-y-8">
      <div className="glass-card rounded-3xl p-6 sm:p-10 space-y-6">
        <div>
          <span className="text-xs font-bold uppercase tracking-widest text-blue-400">
            Legal Documentation
          </span>
          <h1
            className="mt-2 text-3xl font-extrabold text-white"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            Terms & Conditions
          </h1>
          <p className="mt-1 text-xs text-slate-400">Last updated: December 1, 2026</p>
        </div>

        <section className="space-y-2 text-sm text-slate-300 leading-relaxed">
          <h2 className="text-base font-bold text-white">1. Service Agreement</h2>
          <p>
            By accessing ShieldX Antivirus, you agree to abide by these Terms & Conditions
            governing use of the ShieldX web console, subscription plans, and endpoint
            protection tools.
          </p>
        </section>

        <section className="space-y-2 text-sm text-slate-300 leading-relaxed">
          <h2 className="text-base font-bold text-white">2. Subscriptions & Renewals</h2>
          <p>
            Paid plans (Personal, Premium, and Family) are billed on a monthly or annual
            cycle according to your selection at checkout. Annual plans receive a 20%
            discount. You may upgrade, downgrade, or cancel at any time from your
            Subscription & Billing dashboard.
          </p>
        </section>

        <section className="space-y-2 text-sm text-slate-300 leading-relaxed">
          <h2 className="text-base font-bold text-white">3. Account Responsibility</h2>
          <p>
            Subscribers are responsible for safeguarding account credentials and managing
            authorized device profiles allocated under their active tier.
          </p>
        </section>

        <section className="space-y-2 text-sm text-slate-300 leading-relaxed">
          <h2 className="text-base font-bold text-white">4. Support & Availability</h2>
          <p>
            ShieldX provides continuous cloud telemetry access and ticket-based support,
            with priority queue handling for Premium and Family plan holders.
          </p>
        </section>
      </div>
    </div>
  );
};
