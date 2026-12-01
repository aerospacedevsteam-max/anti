import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ShieldCheck,
  Zap,
  Radar,
  Lock,
  Activity,
  Cpu,
  ChevronDown,
  ArrowRight,
  CheckCircle2,
  FolderSearch,
  Sparkles,
  UserCheck,
} from 'lucide-react';
import { PricingSection } from '../../components/common/PricingSection';
import { BillingCycle } from '../../types';
import { FAQ_ITEMS, FICTIONAL_TESTIMONIALS } from '../../data/mockData';

const overviewFeatures = [
  {
    icon: Radar,
    title: 'Multi-Stage Threat Engine',
    desc: 'Run high-speed Quick Scans, deep 4-stage Full System Scans, or targeted Custom Folder Scans with live progress telemetry.',
  },
  {
    icon: Activity,
    title: 'Real-Time Security Dashboard',
    desc: 'Monitor device health, quarantine logs, active shields, and weekly protection metrics from one unified console.',
  },
  {
    icon: Lock,
    title: 'Flexible SaaS Subscriptions',
    desc: 'Choose Free, Personal, Premium, or Family tiers with automatic 20% annual savings and instant plan activation.',
  },
  {
    icon: Cpu,
    title: 'Granular Shield Controls',
    desc: 'Configure Web Shield, Ransomware Vault, Firewall Monitor, and USB Inspector directly from your dashboard.',
  },
];

const howItWorks = [
  {
    step: '01',
    title: 'Create Your ShieldX Account',
    desc: 'Sign up in seconds and enroll your personal workstation or household devices into unified cloud protection.',
  },
  {
    step: '02',
    title: 'Run Deep System Scans',
    desc: 'Launch Quick, Full, or Custom Folder scans to inspect processes, startup entries, and critical directories.',
  },
  {
    step: '03',
    title: 'Monitor & Manage Effortlessly',
    desc: 'Review threat quarantine logs, weekly telemetry charts, and upgrade or adjust your plan anytime.',
  },
];

export const HomePage: React.FC = () => {
  const [billingCycle, setBillingCycle] = useState<BillingCycle>('monthly');
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  return (
    <div className="overflow-hidden">
      {/* Hero Section */}
      <section className="relative bg-cyber-grid pt-14 pb-20 lg:pt-24 lg:pb-28">
        <div className="pointer-events-none absolute -top-28 left-1/2 h-96 w-[640px] -translate-x-1/2 rounded-full bg-blue-600/20 blur-[120px]" />

        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
            {/* Hero Copy */}
            <div className="lg:col-span-6 space-y-6 text-center lg:text-left">
              <div className="inline-flex items-center gap-2 rounded-full border border-blue-500/30 bg-blue-500/10 px-3.5 py-1.5 text-xs font-semibold text-blue-300">
                <Sparkles className="h-3.5 w-3.5 text-sky-400" />
                Next-Gen Cloud Cybersecurity Platform
              </div>

              <h1
                className="text-4xl font-extrabold tracking-tight text-white sm:text-5xl lg:text-6xl leading-[1.08]"
                style={{ fontFamily: 'var(--font-display)' }}
              >
                Your Digital World.{' '}
                <span className="bg-gradient-to-r from-sky-400 via-blue-400 to-emerald-400 bg-clip-text text-transparent">
                  Protected.
                </span>
              </h1>

              <p className="mx-auto max-w-2xl text-base sm:text-lg text-slate-300 leading-relaxed lg:mx-0">
                ShieldX Antivirus delivers always-on malware defense, cloud heuristic
                intelligence, ransomware vault protection, and effortless multi-device
                management in one streamlined SaaS suite.
              </p>

              <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-3.5 pt-2">
                <Link
                  to="/register"
                  className="inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-xl bg-blue-600 px-6 py-3.5 text-sm font-semibold text-white shadow-xl shadow-blue-600/30 hover:bg-blue-500 transition"
                >
                  Get Started
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  to="/pricing"
                  className="inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-xl border border-slate-700 bg-slate-900/80 px-6 py-3.5 text-sm font-semibold text-slate-100 hover:border-blue-500/50 hover:bg-slate-800 transition"
                >
                  View Plans
                </Link>
              </div>

              <div className="flex flex-wrap items-center justify-center lg:justify-start gap-x-6 gap-y-2 pt-3 text-xs text-slate-400">
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                  Quick, Full & Custom Scans
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                  20% Off Annual Plans
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                  Zero Performance Drag
                </span>
              </div>
            </div>

            {/* Antivirus Dashboard Preview */}
            <div className="lg:col-span-6">
              <div className="relative rounded-3xl border border-blue-500/25 bg-[#081126]/95 p-5 sm:p-6 shadow-2xl shadow-blue-950/70">
                <div className="flex items-center justify-between border-b border-slate-800/80 pb-4">
                  <div className="flex items-center gap-2.5">
                    <span className="flex h-3 w-3 rounded-full bg-emerald-400 shadow-[0_0_10px_#34d399]" />
                    <span className="text-xs font-semibold uppercase tracking-wider text-slate-300">
                      ShieldX Endpoint Console
                    </span>
                  </div>
                  <span className="rounded-full bg-blue-500/15 border border-blue-500/30 px-2.5 py-0.5 text-[11px] font-semibold text-blue-300">
                    Premium Tier
                  </span>
                </div>

                {/* Central Shield Status Card */}
                <div className="mt-5 flex flex-col sm:flex-row items-center gap-5 rounded-2xl border border-emerald-500/25 bg-gradient-to-br from-emerald-950/35 to-slate-900/80 p-5">
                  <div className="relative flex h-20 w-20 shrink-0 items-center justify-center">
                    <span className="absolute inset-0 rounded-full bg-emerald-500/20 animate-pulse-ring" />
                    <div className="relative flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-500/15 border border-emerald-400/40">
                      <ShieldCheck className="h-9 w-9 text-emerald-400" />
                    </div>
                  </div>
                  <div className="text-center sm:text-left">
                    <span className="inline-block rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-300">
                      SYSTEM STATUS: PROTECTED
                    </span>
                    <h3 className="mt-1.5 text-lg font-bold text-white">
                      Your Device is Protected
                    </h3>
                    <p className="mt-0.5 text-xs text-slate-400">
                      Last scan: 18,420 items checked • 0 active threats
                    </p>
                  </div>
                </div>

                {/* Mini Metrics */}
                <div className="mt-4 grid grid-cols-3 gap-3">
                  <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-3">
                    <p className="text-[11px] text-slate-400">Protection</p>
                    <p className="mt-1 text-sm font-bold text-emerald-400">Active</p>
                  </div>
                  <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-3">
                    <p className="text-[11px] text-slate-400">Files Checked</p>
                    <p className="mt-1 text-sm font-bold text-white">167,040</p>
                  </div>
                  <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-3">
                    <p className="text-[11px] text-slate-400">Quarantined</p>
                    <p className="mt-1 text-sm font-bold text-blue-400">2 Isolated</p>
                  </div>
                </div>

                {/* Quick Scan Buttons Preview */}
                <div className="mt-4 flex flex-wrap gap-2.5">
                  <Link
                    to="/dashboard"
                    className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl bg-blue-600/90 hover:bg-blue-500 px-3 py-2.5 text-xs font-semibold text-white transition"
                  >
                    <Zap className="h-3.5 w-3.5" />
                    Launch Quick Scan
                  </Link>
                  <Link
                    to="/dashboard"
                    className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-700 bg-slate-900 hover:border-blue-500/40 px-3 py-2.5 text-xs font-semibold text-slate-200 transition"
                  >
                    <FolderSearch className="h-3.5 w-3.5" />
                    Open Dashboard
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Overview */}
      <section className="py-20 border-t border-slate-800/70 bg-[#060D1E]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <span className="text-xs font-bold uppercase tracking-widest text-blue-400">
              Platform Capabilities
            </span>
            <h2
              className="mt-2 text-3xl font-bold text-white sm:text-4xl"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              Enterprise-Grade Endpoint Defense
            </h2>
            <p className="mt-3 text-sm sm:text-base text-slate-400">
              Comprehensive protection layers engineered to stop malware, ransomware, and
              phishing attempts before they reach your system.
            </p>
          </div>

          <div className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {overviewFeatures.map((feat) => {
              const Icon = feat.icon;
              return (
                <div
                  key={feat.title}
                  className="glass-card glass-card-hover rounded-2xl p-6"
                >
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-600/15 border border-blue-500/30 text-blue-400">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="mt-4 text-base font-bold text-white">{feat.title}</h3>
                  <p className="mt-2 text-sm text-slate-400 leading-relaxed">
                    {feat.desc}
                  </p>
                </div>
              );
            })}
          </div>

          <div className="mt-10 text-center">
            <Link
              to="/features"
              className="inline-flex items-center gap-2 text-sm font-semibold text-blue-400 hover:text-blue-300 transition"
            >
              Explore all ShieldX features
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-20 border-t border-slate-800/70">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <span className="text-xs font-bold uppercase tracking-widest text-emerald-400">
              How It Works
            </span>
            <h2
              className="mt-2 text-3xl font-bold text-white sm:text-4xl"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              Complete Protection in Three Simple Steps
            </h2>
          </div>

          <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-3">
            {howItWorks.map((item) => (
              <div
                key={item.step}
                className="glass-card rounded-2xl p-6 relative overflow-hidden"
              >
                <span className="text-4xl font-extrabold text-blue-500/20 font-mono">
                  {item.step}
                </span>
                <h3 className="mt-2 text-lg font-bold text-white">{item.title}</h3>
                <p className="mt-2 text-sm text-slate-400 leading-relaxed">
                  {item.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Subscription Pricing Cards */}
      <section className="py-20 border-t border-slate-800/70 bg-[#060D1E]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center mb-10">
            <span className="text-xs font-bold uppercase tracking-widest text-blue-400">
              Flexible Plans
            </span>
            <h2
              className="mt-2 text-3xl font-bold text-white sm:text-4xl"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              Choose Your Protection Tier
            </h2>
            <p className="mt-3 text-sm sm:text-base text-slate-400">
              Compare our Free, Personal, Premium, and Family plans with instant activation.
            </p>
          </div>

          <PricingSection
            billingCycle={billingCycle}
            onBillingCycleChange={setBillingCycle}
          />
        </div>
      </section>

      {/* Customer Testimonials */}
      <section className="py-20 border-t border-slate-800/70">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <span className="text-xs font-bold uppercase tracking-widest text-sky-400">
              Trusted Worldwide
            </span>
            <h2
              className="mt-2 text-3xl font-bold text-white sm:text-4xl"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              What Our Customers Say
            </h2>
            <p className="mt-2 text-sm text-slate-400">
              Security teams, engineers, and families rely on ShieldX every day.
            </p>
          </div>

          <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-3">
            {FICTIONAL_TESTIMONIALS.map((t) => (
              <div key={t.name} className="glass-card rounded-2xl p-6 flex flex-col justify-between">
                <p className="text-sm text-slate-300 leading-relaxed italic">
                  “{t.quote}”
                </p>
                <div className="mt-6 flex items-center justify-between border-t border-slate-800 pt-4">
                  <div className="flex items-center gap-2.5">
                    <div className="flex h-9 w-9 items-center justify-center rounded-full bg-blue-600/20 border border-blue-500/30 text-blue-300">
                      <UserCheck className="h-4 w-4" />
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-white">{t.name}</p>
                      <p className="text-[11px] text-slate-400">{t.role}</p>
                    </div>
                  </div>
                  <span className="rounded-full bg-slate-800 px-2.5 py-0.5 text-[10px] font-semibold text-blue-300">
                    {t.plan}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section className="py-20 border-t border-slate-800/70 bg-[#060D1E]">
        <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-10">
            <span className="text-xs font-bold uppercase tracking-widest text-blue-400">
              FAQ
            </span>
            <h2
              className="mt-2 text-3xl font-bold text-white"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              Frequently Asked Questions
            </h2>
          </div>

          <div className="space-y-3">
            {FAQ_ITEMS.map((item, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div key={item.question} className="glass-card rounded-2xl overflow-hidden">
                  <button
                    type="button"
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left"
                  >
                    <span className="text-sm sm:text-base font-semibold text-white">
                      {item.question}
                    </span>
                    <ChevronDown
                      className={`h-4 w-4 shrink-0 text-slate-400 transition-transform ${
                        isOpen ? 'rotate-180 text-blue-400' : ''
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <div className="border-t border-slate-800/80 px-5 py-4 text-sm text-slate-300 leading-relaxed">
                      {item.answer}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
};
