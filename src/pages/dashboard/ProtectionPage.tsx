import React from 'react';
import {
  ShieldCheck,
  Globe,
  Lock,
  Flame,
  Cloud,
  Usb,
  Users,
} from 'lucide-react';
import { useSecurity } from '../../contexts/SecurityContext';
import { useToast } from '../../contexts/ToastContext';
import { ProtectionModules } from '../../types';

const MODULE_META: Array<{
  key: keyof ProtectionModules;
  title: string;
  desc: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  {
    key: 'realTimeGuard',
    title: 'Real-Time File Guard',
    desc: 'Continuous background inspection for opened files, downloads, and scripts.',
    icon: ShieldCheck,
  },
  {
    key: 'webShield',
    title: 'Web & Phishing Shield',
    desc: 'Real-time URL reputation filtering and malicious redirect protection.',
    icon: Globe,
  },
  {
    key: 'ransomwareShield',
    title: 'Ransomware Vault Shield',
    desc: 'Protected folder isolation guarding Documents, Photos, and financial records.',
    icon: Lock,
  },
  {
    key: 'firewallMonitor',
    title: 'Network Firewall Monitor',
    desc: 'Inbound and outbound traffic inspection with intelligent port rules.',
    icon: Flame,
  },
  {
    key: 'cloudHeuristics',
    title: 'Cloud Heuristic Engine',
    desc: 'AI-assisted behavioral threat classification powered by cloud telemetry.',
    icon: Cloud,
  },
  {
    key: 'usbInspector',
    title: 'Removable USB Inspector',
    desc: 'Automatically scan external drives and portable media upon connection.',
    icon: Usb,
  },
];

const FAMILY_PROFILES = [
  { name: 'Aarav (Primary)', device: 'ZenBook Pro', status: 'Protected' },
  { name: 'Priya (Profile 2)', device: 'MacBook Air', status: 'Protected' },
  { name: 'Rohan (Profile 3)', device: 'Desktop Workstation', status: 'Protected' },
  { name: 'Ananya (Profile 4)', device: 'Android Tablet', status: 'Protected' },
  { name: 'Home NAS (Profile 5)', device: 'Backup Node', status: 'Protected' },
];

export const ProtectionPage: React.FC = () => {
  const { protectionModules, toggleProtectionModule, subscription } = useSecurity();
  const { addToast } = useToast();

  const handleToggle = (key: keyof ProtectionModules, title: string) => {
    const nextState = !protectionModules[key];
    toggleProtectionModule(key);
    addToast({
      title: `${title} ${nextState ? 'Enabled' : 'Paused'}`,
      description: 'Protection configuration updated.',
      variant: nextState ? 'success' : 'warning',
    });
  };

  const maxProfiles =
    subscription.planName === 'FAMILY'
      ? 5
      : subscription.planName === 'PREMIUM'
      ? 3
      : 1;

  return (
    <div className="space-y-6">
      <div>
        <h1
          className="text-2xl font-extrabold text-white"
          style={{ fontFamily: 'var(--font-display)' }}
        >
          Protection Modules
        </h1>
        <p className="mt-1 text-sm text-slate-400">
          Manage your active defense layers and multi-device protection profiles.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
        {MODULE_META.map((mod) => {
          const Icon = mod.icon;
          const active = protectionModules[mod.key];
          return (
            <div
              key={mod.key}
              className={`glass-card rounded-2xl p-5 flex flex-col justify-between gap-4 border ${
                active ? 'border-emerald-500/25' : 'border-slate-800'
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <div
                  className={`flex h-11 w-11 items-center justify-center rounded-xl ${
                    active
                      ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30'
                      : 'bg-slate-800 text-slate-400'
                  }`}
                >
                  <Icon className="h-5 w-5" />
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={active}
                  onClick={() => handleToggle(mod.key, mod.title)}
                  className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors ${
                    active ? 'bg-emerald-500' : 'bg-slate-700'
                  }`}
                >
                  <span
                    className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow transition ${
                      active ? 'translate-x-5' : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>

              <div>
                <h2 className="text-sm font-bold text-white">{mod.title}</h2>
                <p className="mt-1 text-xs text-slate-400 leading-relaxed">{mod.desc}</p>
              </div>

              <div className="text-[11px] font-semibold">
                {active ? (
                  <span className="text-emerald-400">● Active</span>
                ) : (
                  <span className="text-amber-400">○ Paused</span>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Multi-Profile / Family Dashboard */}
      <div className="glass-card rounded-2xl p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <Users className="h-5 w-5 text-blue-400" />
            <div>
              <h2 className="text-base font-bold text-white">
                Device Profiles ({maxProfiles} slot{maxProfiles > 1 ? 's' : ''} on{' '}
                {subscription.planName})
              </h2>
              <p className="text-xs text-slate-400">
                Premium supports multiple profiles; Family Plan unlocks up to 5 household
                profiles.
              </p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {FAMILY_PROFILES.map((prof, idx) => {
            const unlocked = idx < maxProfiles;
            return (
              <div
                key={prof.name}
                className={`rounded-xl border p-3.5 ${
                  unlocked
                    ? 'border-blue-500/30 bg-blue-950/25'
                    : 'border-slate-800/80 bg-slate-900/40 opacity-55'
                }`}
              >
                <p className="text-xs font-bold text-white">{prof.name}</p>
                <p className="text-[11px] text-slate-400 mt-0.5">{prof.device}</p>
                <span
                  className={`mt-2 inline-block rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                    unlocked
                      ? 'bg-emerald-500/15 text-emerald-300'
                      : 'bg-slate-800 text-slate-400'
                  }`}
                >
                  {unlocked ? prof.status : 'Upgrade to Unlock'}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
