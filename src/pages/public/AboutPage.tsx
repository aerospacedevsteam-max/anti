import React from 'react';
import { ShieldCheck, Globe2, Layers, Lock, Cpu } from 'lucide-react';

const pillars = [
  {
    icon: Globe2,
    title: 'Cloud Threat Intelligence',
    desc: 'Our distributed threat network correlates emerging malware signatures and phishing domains to keep endpoints resilient in real time.',
  },
  {
    icon: Layers,
    title: 'Layered Endpoint Architecture',
    desc: 'From Ransomware Vault protection to network firewall monitoring, ShieldX defends every attack vector without bloating system memory.',
  },
  {
    icon: Lock,
    title: 'Privacy-First Security',
    desc: 'User telemetry and security logs are encrypted end-to-end with strict access isolation and transparent privacy controls.',
  },
  {
    icon: Cpu,
    title: 'Zero-Drag Performance',
    desc: 'Engineered for modern workstations so Quick, Full, and Custom scans execute smoothly alongside your daily workflow.',
  },
];

export const AboutPage: React.FC = () => {
  return (
    <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:px-8 space-y-12">
      <div className="mx-auto max-w-3xl text-center space-y-4">
        <div className="mx-auto inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-600/15 border border-blue-500/30 text-blue-400">
          <ShieldCheck className="h-7 w-7" />
        </div>
        <h1
          className="text-3xl sm:text-5xl font-extrabold text-white"
          style={{ fontFamily: 'var(--font-display)' }}
        >
          About ShieldX Security
        </h1>
        <p className="text-slate-300 text-base sm:text-lg leading-relaxed">
          ShieldX builds modern, cloud-connected endpoint protection for individuals,
          families, and growing organizations—combining intuitive security visibility with
          always-on threat defense.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        {pillars.map((p) => {
          const Icon = p.icon;
          return (
            <div key={p.title} className="glass-card glass-card-hover rounded-2xl p-6 space-y-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-600/15 border border-blue-500/30 text-blue-400">
                <Icon className="h-5 w-5" />
              </div>
              <h2 className="text-lg font-bold text-white">{p.title}</h2>
              <p className="text-sm text-slate-400 leading-relaxed">{p.desc}</p>
            </div>
          );
        })}
      </div>

      <div className="glass-card rounded-2xl p-8 grid grid-cols-2 gap-6 sm:grid-cols-4 text-center">
        <div>
          <p className="text-3xl font-extrabold text-white">99.9%</p>
          <p className="mt-1 text-xs text-slate-400">Threat Detection Rate</p>
        </div>
        <div>
          <p className="text-3xl font-extrabold text-blue-400">24/7</p>
          <p className="mt-1 text-xs text-slate-400">Cloud Shield Monitoring</p>
        </div>
        <div>
          <p className="text-3xl font-extrabold text-emerald-400">4</p>
          <p className="mt-1 text-xs text-slate-400">Flexible Protection Plans</p>
        </div>
        <div>
          <p className="text-3xl font-extrabold text-sky-400">&lt;15m</p>
          <p className="mt-1 text-xs text-slate-400">Priority Support SLA</p>
        </div>
      </div>
    </div>
  );
};
