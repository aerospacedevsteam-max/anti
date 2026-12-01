import React from 'react';
import { Link } from 'react-router-dom';
import {
  Radar,
  ShieldCheck,
  GlobeLock,
  HardDrive,
  FileWarning,
  Users,
  BarChart3,
  BellRing,
  ArrowRight,
} from 'lucide-react';

const featureDetails = [
  {
    icon: Radar,
    title: 'Multi-Mode Threat Scanner',
    badge: 'Core Engine',
    description:
      'Run rapid Quick Scans, comprehensive multi-stage Full Scans, or targeted Custom Folder Scans anytime.',
  },
  {
    icon: ShieldCheck,
    title: 'Real-Time Shield Controls',
    badge: 'Always-On',
    description:
      'Configure Real-Time Guard, Ransomware Vault, Cloud Heuristics, and Firewall Monitor in one dashboard.',
  },
  {
    icon: FileWarning,
    title: 'Instant Threat Quarantine',
    badge: 'Protection',
    description:
      'Review detected threat signatures with severity levels, file paths, and instant Quarantine isolation.',
  },
  {
    icon: BarChart3,
    title: 'Security Telemetry Analytics',
    badge: 'Insights',
    description:
      'Track weekly scan activity, files inspected, and security posture trends with interactive visual charts.',
  },
  {
    icon: Users,
    title: 'Family & Multi-Profile Plans',
    badge: 'Household',
    description:
      'Protect up to 5 user profiles under a unified Family dashboard alongside Personal and Premium plans.',
  },
  {
    icon: GlobeLock,
    title: 'Encrypted Cloud Sync',
    badge: 'Cloud',
    description:
      'Keep your security posture, scan logs, and subscription status synchronized seamlessly across sessions.',
  },
  {
    icon: HardDrive,
    title: 'Full Scan Audit History',
    badge: 'Compliance',
    description:
      'Search and filter past security scans by scan mode, detection status, files checked, and timestamps.',
  },
  {
    icon: BellRing,
    title: 'Alert Center & 24/7 Support',
    badge: 'Support',
    description:
      'Receive immediate security notifications and reach our support engineers directly from your console.',
  },
];

export const FeaturesPage: React.FC = () => {
  return (
    <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 space-y-12">
      <div className="mx-auto max-w-3xl text-center space-y-4">
        <span className="text-xs font-bold uppercase tracking-widest text-blue-400">
          ShieldX Feature Suite
        </span>
        <h1
          className="text-3xl sm:text-5xl font-extrabold text-white"
          style={{ fontFamily: 'var(--font-display)' }}
        >
          Complete Cybersecurity Built for Speed
        </h1>
        <p className="text-slate-300 text-base sm:text-lg">
          Explore the layered defense modules powering ShieldX Antivirus across personal
          workstations and family devices.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
        {featureDetails.map((item) => {
          const Icon = item.icon;
          return (
            <div key={item.title} className="glass-card glass-card-hover rounded-2xl p-6">
              <div className="flex items-center justify-between">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-600/15 border border-blue-500/30 text-blue-400">
                  <Icon className="h-5 w-5" />
                </div>
                <span className="rounded-full bg-slate-800 px-2.5 py-0.5 text-[11px] font-semibold text-sky-300">
                  {item.badge}
                </span>
              </div>
              <h3 className="mt-4 text-base font-bold text-white">{item.title}</h3>
              <p className="mt-2 text-sm text-slate-400 leading-relaxed">
                {item.description}
              </p>
            </div>
          );
        })}
      </div>

      <div className="glass-card rounded-3xl p-8 flex flex-col md:flex-row items-center justify-between gap-6">
        <div>
          <h2 className="text-2xl font-bold text-white">
            Ready to secure your devices with ShieldX?
          </h2>
          <p className="mt-1 text-sm text-slate-400">
            Create an account in seconds or compare our monthly and annual plans.
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Link
            to="/register"
            className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-500 transition"
          >
            Get Started
            <ArrowRight className="h-4 w-4" />
          </Link>
          <Link
            to="/pricing"
            className="inline-flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-900 px-5 py-3 text-sm font-semibold text-slate-200 hover:border-blue-500/40 transition"
          >
            Compare Plans
          </Link>
        </div>
      </div>
    </div>
  );
};
