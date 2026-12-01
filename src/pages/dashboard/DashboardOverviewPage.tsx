import React, { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ShieldCheck,
  Zap,
  Shield,
  FolderSearch,
  Activity,
  Clock,
  AlertTriangle,
  CreditCard,
  CalendarDays,
  Laptop,
  ArrowRight,
} from 'lucide-react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import { useAuth } from '../../contexts/AuthContext';
import { useSecurity } from '../../contexts/SecurityContext';
import { ScanType } from '../../types';
import { WEEKLY_TELEMETRY_DATA } from '../../data/mockData';
import { ScanSimulator } from '../../components/dashboard/ScanSimulator';
import { DashboardSkeleton } from '../../components/common/Skeleton';

export const DashboardOverviewPage: React.FC = () => {
  const { user } = useAuth();
  const {
    dataLoading,
    subscription,
    scanHistory,
    protectionModules,
    daysRemaining,
  } = useSecurity();

  const [selectedScanType, setSelectedScanType] = useState<ScanType | null>('Quick Scan');
  const [isScanning, setIsScanning] = useState(false);
  const simulatorRef = useRef<HTMLDivElement | null>(null);

  const lastScan = scanHistory[0];
  const totalThreats = scanHistory.reduce(
    (sum, item) => sum + item.threatsDetected,
    0
  );
  const enabledShieldCount = Object.values(protectionModules).filter(Boolean).length;
  const isProtected = protectionModules.realTimeGuard;

  const jumpToScan = (type: ScanType) => {
    setSelectedScanType(type);
    simulatorRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  if (dataLoading) {
    return <DashboardSkeleton />;
  }

  return (
    <div className="space-y-6">
      {/* Header Row */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1
            className="text-2xl sm:text-3xl font-extrabold text-white"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            Security Command Center
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            Welcome back, <span className="text-slate-200 font-medium">{user?.fullName}</span> • Device:{' '}
            <span className="font-mono text-xs text-blue-300">{user?.deviceName}</span>
          </p>
        </div>

        {/* Quick Action Buttons */}
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => jumpToScan('Quick Scan')}
            className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 hover:bg-blue-500 px-3.5 py-2 text-xs font-semibold text-white shadow-lg shadow-blue-600/25 transition"
          >
            <Zap className="h-3.5 w-3.5" />
            Quick Scan
          </button>
          <button
            type="button"
            onClick={() => jumpToScan('Full Scan')}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-900 hover:border-blue-500/50 px-3.5 py-2 text-xs font-semibold text-slate-100 transition"
          >
            <Shield className="h-3.5 w-3.5 text-sky-400" />
            Full Scan
          </button>
          <button
            type="button"
            onClick={() => jumpToScan('Custom Scan')}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-900 hover:border-emerald-500/50 px-3.5 py-2 text-xs font-semibold text-slate-100 transition"
          >
            <FolderSearch className="h-3.5 w-3.5 text-emerald-400" />
            Custom Scan
          </button>
        </div>
      </div>

      {/* Large Central Shield Status Hero */}
      <div
        className={`relative overflow-hidden rounded-3xl border p-6 sm:p-8 ${
          isScanning
            ? 'border-blue-500/40 bg-gradient-to-r from-blue-950/60 via-[#0A1633] to-[#081228]'
            : isProtected
            ? 'border-emerald-500/35 bg-gradient-to-r from-emerald-950/40 via-[#09182E] to-[#081228]'
            : 'border-amber-500/40 bg-gradient-to-r from-amber-950/40 via-[#151226] to-[#081228]'
        }`}
      >
        <div className="flex flex-col md:flex-row items-center justify-between gap-8">
          <div className="flex flex-col sm:flex-row items-center gap-6 text-center sm:text-left">
            <div className="relative flex h-28 w-28 shrink-0 items-center justify-center">
              <span
                className={`absolute inset-0 rounded-full animate-pulse-ring ${
                  isScanning
                    ? 'bg-blue-500/25'
                    : isProtected
                    ? 'bg-emerald-500/25'
                    : 'bg-amber-500/25'
                }`}
              />
              <div
                className={`relative flex h-24 w-24 items-center justify-center rounded-3xl border-2 shadow-2xl ${
                  isScanning
                    ? 'border-blue-400/60 bg-blue-500/15 text-blue-300'
                    : isProtected
                    ? 'border-emerald-400/60 bg-emerald-500/15 text-emerald-400'
                    : 'border-amber-400/60 bg-amber-500/15 text-amber-400'
                }`}
              >
                <ShieldCheck className="h-12 w-12" />
              </div>
            </div>

            <div className="space-y-2">
              <div className="inline-flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-xs font-semibold text-emerald-300">
                <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
                {isScanning
                  ? 'SYSTEM SCAN IN PROGRESS'
                  : isProtected
                  ? 'ALL CORE SHIELDS ACTIVE'
                  : 'REAL-TIME GUARD PAUSED'}
              </div>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-white">
                {isScanning
                  ? 'Scanning Device...'
                  : isProtected
                  ? 'Your Device is Protected'
                  : 'Attention Recommended'}
              </h2>
              <p className="max-w-xl text-sm text-slate-300">
                {enabledShieldCount} of 6 protection layers are actively defending your
                endpoint against malware, phishing, and ransomware.
              </p>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row md:flex-col gap-2.5 w-full md:w-auto">
            <button
              type="button"
              onClick={() => jumpToScan('Quick Scan')}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-emerald-600/20 transition"
            >
              <Zap className="h-4 w-4" />
              Run Quick Scan
            </button>
            <Link
              to="/dashboard/protection"
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-700 bg-slate-900/80 hover:border-blue-500/40 px-5 py-2.5 text-xs font-semibold text-slate-200 transition"
            >
              Manage Shields
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </div>

      {/* 6 Dashboard Widgets */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {/* 1. Device Security Status */}
        <div className="glass-card rounded-2xl p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-400">Device Security Status</span>
            <Laptop className="h-4 w-4 text-emerald-400" />
          </div>
          <p className="mt-2 text-xl font-bold text-emerald-400">
            {isProtected ? 'Protected' : 'Shield Paused'}
          </p>
          <p className="mt-1 text-xs text-slate-400">Endpoint: {user?.deviceName}</p>
        </div>

        {/* 2. Protection Status */}
        <div className="glass-card rounded-2xl p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-400">Protection Status</span>
            <Activity className="h-4 w-4 text-blue-400" />
          </div>
          <p className="mt-2 text-xl font-bold text-white">
            {enabledShieldCount} / 6 Modules Active
          </p>
          <p className="mt-1 text-xs text-slate-400">Cloud heuristics & web shield</p>
        </div>

        {/* 3. Last Scan */}
        <div className="glass-card rounded-2xl p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-400">Last Scan</span>
            <Clock className="h-4 w-4 text-sky-400" />
          </div>
          <p className="mt-2 text-xl font-bold text-white">
            {lastScan ? lastScan.scanType : 'No Scans Yet'}
          </p>
          <p className="mt-1 text-xs text-slate-400">
            {lastScan
              ? `${new Date(lastScan.createdAt).toLocaleString()} • ${lastScan.filesScanned.toLocaleString()} items`
              : 'Run a Quick Scan to begin'}
          </p>
        </div>

        {/* 4. Threats Detected */}
        <div className="glass-card rounded-2xl p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-400">Threats Detected</span>
            <AlertTriangle className="h-4 w-4 text-amber-400" />
          </div>
          <p className="mt-2 text-xl font-bold text-amber-400">
            {totalThreats} Isolated Items
          </p>
          <p className="mt-1 text-xs text-slate-400">
            Across {scanHistory.length} recorded scans
          </p>
        </div>

        {/* 5. Subscription Status */}
        <div className="glass-card rounded-2xl p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-400">Subscription Status</span>
            <CreditCard className="h-4 w-4 text-blue-400" />
          </div>
          <p className="mt-2 text-xl font-bold text-white">
            {subscription.planName}{' '}
            <span className="text-xs font-semibold uppercase text-emerald-400">
              ({subscription.status})
            </span>
          </p>
          <p className="mt-1 text-xs text-slate-400 capitalize">
            {subscription.billingCycle} billing
          </p>
        </div>

        {/* 6. Days Remaining */}
        <div className="glass-card rounded-2xl p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-400">Days Remaining</span>
            <CalendarDays className="h-4 w-4 text-indigo-400" />
          </div>
          <p className="mt-2 text-xl font-bold text-white">{daysRemaining} Days</p>
          <p className="mt-1 text-xs text-slate-400">
            Renews {new Date(subscription.renewalDate).toLocaleDateString()}
          </p>
        </div>
      </div>

      {/* Interactive Threat Scanner */}
      <div ref={simulatorRef}>
        <ScanSimulator
          activeScanType={selectedScanType}
          onSelectScanType={setSelectedScanType}
          onScanStateChange={setIsScanning}
        />
      </div>

      {/* Recharts Weekly Telemetry */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="lg:col-span-8 glass-card rounded-2xl p-5 sm:p-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-5">
            <div>
              <h3 className="text-base font-bold text-white">Weekly Scan Activity</h3>
              <p className="text-xs text-slate-400">
                Files inspected (thousands) across the last 7 days
              </p>
            </div>
            <span className="rounded-full bg-slate-800 px-2.5 py-1 text-[11px] font-medium text-slate-300">
              7-Day Telemetry
            </span>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={WEEKLY_TELEMETRY_DATA}>
                <defs>
                  <linearGradient id="filesGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3B82F6" stopOpacity={0.45} />
                    <stop offset="95%" stopColor="#3B82F6" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#1E293B" />
                <XAxis dataKey="day" stroke="#94A3B8" fontSize={12} />
                <YAxis stroke="#94A3B8" fontSize={12} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0A1224',
                    borderColor: '#1E293B',
                    borderRadius: '12px',
                    color: '#F1F5F9',
                    fontSize: '12px',
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="filesK"
                  name="Files Inspected (K)"
                  stroke="#3B82F6"
                  strokeWidth={2.5}
                  fillOpacity={1}
                  fill="url(#filesGrad)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Recent Scans Quick List */}
        <div className="lg:col-span-4 glass-card rounded-2xl p-5 sm:p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-bold text-white">Recent Scan Logs</h3>
              <Link
                to="/dashboard/history"
                className="text-xs font-semibold text-blue-400 hover:text-blue-300"
              >
                View All
              </Link>
            </div>

            <div className="space-y-3">
              {scanHistory.slice(0, 4).map((scan) => (
                <div
                  key={scan.id}
                  className="rounded-xl border border-slate-800 bg-slate-900/70 p-3"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-white">{scan.scanType}</span>
                    <span
                      className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                        scan.threatsDetected > 0
                          ? 'bg-amber-500/20 text-amber-300'
                          : 'bg-emerald-500/20 text-emerald-300'
                      }`}
                    >
                      {scan.threatsDetected > 0
                        ? `${scan.threatsDetected} Isolated`
                        : 'Clean'}
                    </span>
                  </div>
                  <p className="mt-1 text-[11px] text-slate-400">
                    {scan.filesScanned.toLocaleString()} items • {scan.durationSeconds}s
                  </p>
                </div>
              ))}
            </div>
          </div>

          <Link
            to="/dashboard/subscription"
            className="mt-4 inline-flex items-center justify-center gap-1.5 rounded-xl border border-blue-500/30 bg-blue-600/10 py-2.5 text-xs font-semibold text-blue-300 hover:bg-blue-600/20 transition"
          >
            Manage {subscription.planName} Plan
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>
    </div>
  );
};
