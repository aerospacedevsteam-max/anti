import React from 'react';

export const PrivacyPage: React.FC = () => {
  return (
    <div className="mx-auto max-w-4xl px-4 py-14 sm:px-6 lg:px-8 space-y-8">
      <div className="glass-card rounded-3xl p-6 sm:p-10 space-y-6">
        <div>
          <span className="text-xs font-bold uppercase tracking-widest text-blue-400">
            Data & Privacy
          </span>
          <h1
            className="mt-2 text-3xl font-extrabold text-white"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            Privacy Policy
          </h1>
          <p className="mt-1 text-xs text-slate-400">Last updated: December 1, 2026</p>
        </div>

        <section className="space-y-2 text-sm text-slate-300 leading-relaxed">
          <h2 className="text-base font-bold text-white">1. Information We Collect</h2>
          <p>
            ShieldX collects only the profile, device label, scan log, and subscription
            records necessary to operate your security dashboard and support requests.
          </p>
        </section>

        <section className="space-y-2 text-sm text-slate-300 leading-relaxed">
          <h2 className="text-base font-bold text-white">2. Zero Unnecessary File Collection</h2>
          <p>
            Personal documents and private media remain on your local machine. ShieldX stores
            scan summaries and security telemetry without uploading private file contents.
          </p>
        </section>

        <section className="space-y-2 text-sm text-slate-300 leading-relaxed">
          <h2 className="text-base font-bold text-white">3. Payment Privacy</h2>
          <p>
            Checkout interactions use tokenized payment references and never store raw card
            numbers, CVV security codes, UPI PINs, or online banking passwords.
          </p>
        </section>

        <section className="space-y-2 text-sm text-slate-300 leading-relaxed">
          <h2 className="text-base font-bold text-white">4. Data Isolation & Controls</h2>
          <p>
            Account records are isolated per user with Row Level Security policies and
            encrypted session storage. You may clear scan logs or update profile settings
            anytime from your dashboard.
          </p>
        </section>
      </div>
    </div>
  );
};
