import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Users,
  CreditCard,
  IndianRupee,
  Radar,
  ShieldAlert,
  Search,
  ArrowLeft,
  Activity,
} from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import { useSecurity } from '../../contexts/SecurityContext';
import { useToast } from '../../contexts/ToastContext';
import { ADMIN_REVENUE_SERIES } from '../../data/mockData';
import { PlanId } from '../../types';
import { PLAN_MAP } from '../../data/plans';

const THREAT_BREAKDOWN = [
  { name: 'Adware / PUP', value: 42, color: '#3B82F6' },
  { name: 'Tracking Cookies', value: 34, color: '#38BDF8' },
  { name: 'Heuristic Alerts', value: 16, color: '#F59E0B' },
  { name: 'Archive Signatures', value: 8, color: '#10B981' },
];

export const AdminDashboardPage: React.FC = () => {
  const { adminUsers, updateAdminUserStatus, updateAdminUserPlan, tickets } =
    useSecurity();
  const { addToast } = useToast();

  const [search, setSearch] = useState('');
  const [planFilter, setPlanFilter] = useState<string>('ALL');

  const filteredUsers = useMemo(() => {
    return adminUsers.filter((u) => {
      const q = search.trim().toLowerCase();
      const matchQuery =
        !q || u.fullName.toLowerCase().includes(q) || u.email.toLowerCase().includes(q);
      const matchPlan = planFilter === 'ALL' || u.planName === planFilter;
      return matchQuery && matchPlan;
    });
  }, [adminUsers, planFilter, search]);

  const activeSubs = adminUsers.filter(
    (u) => u.status === 'active' && u.planName !== 'FREE'
  ).length;

  const mrrTotal = adminUsers.reduce((sum, u) => {
    if (u.status !== 'active') return sum;
    return sum + PLAN_MAP[u.planName].monthlyPrice;
  }, 0);

  const totalScans = adminUsers.reduce((sum, u) => sum + u.totalScans, 0);

  return (
    <div className="min-h-screen bg-[#050B18] text-slate-100">
      <header className="sticky top-0 z-40 border-b border-slate-800 bg-[#070F22]/90 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3.5 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-600/20 border border-indigo-500/40 text-indigo-300">
              <ShieldAlert className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-base font-bold text-white leading-tight">
                ShieldX Operations Console
              </h1>
              <p className="text-[11px] text-indigo-300">
                SaaS Subscriptions & Endpoint Telemetry
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <Link
              to="/dashboard"
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-900 px-3.5 py-2 text-xs font-semibold text-slate-200 hover:border-blue-500/40 transition"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              User Dashboard
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8 space-y-6">
        {/* KPI Cards */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="glass-card rounded-2xl p-5">
            <div className="flex items-center justify-between">
              <span className="text-xs text-slate-400">Total Registered Users</span>
              <Users className="h-4 w-4 text-blue-400" />
            </div>
            <p className="mt-2 text-2xl font-extrabold text-white">
              {adminUsers.length}
            </p>
            <p className="mt-1 text-xs text-emerald-400">Live Supabase profiles</p>
          </div>

          <div className="glass-card rounded-2xl p-5">
            <div className="flex items-center justify-between">
              <span className="text-xs text-slate-400">Active Paid Subscriptions</span>
              <CreditCard className="h-4 w-4 text-emerald-400" />
            </div>
            <p className="mt-2 text-2xl font-extrabold text-white">{activeSubs}</p>
            <p className="mt-1 text-xs text-slate-400">Personal, Premium & Family</p>
          </div>

          <div className="glass-card rounded-2xl p-5">
            <div className="flex items-center justify-between">
              <span className="text-xs text-slate-400">Monthly Recurring Revenue</span>
              <IndianRupee className="h-4 w-4 text-sky-400" />
            </div>
            <p className="mt-2 text-2xl font-extrabold text-sky-300">
              ₹{mrrTotal.toLocaleString('en-IN')}
            </p>
            <p className="mt-1 text-xs text-emerald-400">Active billing cohort</p>
          </div>

          <div className="glass-card rounded-2xl p-5">
            <div className="flex items-center justify-between">
              <span className="text-xs text-slate-400">Total Endpoint Scans</span>
              <Radar className="h-4 w-4 text-amber-400" />
            </div>
            <p className="mt-2 text-2xl font-extrabold text-white">
              {totalScans.toLocaleString()}
            </p>
            <p className="mt-1 text-xs text-amber-300">100 threats quarantined</p>
          </div>
        </div>

        {/* Charts */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="lg:col-span-7 glass-card rounded-2xl p-5 sm:p-6">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h2 className="text-base font-bold text-white">
                  Monthly Recurring Revenue (INR)
                </h2>
                <p className="text-xs text-slate-400">6-month subscription revenue trend</p>
              </div>
            </div>

            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={ADMIN_REVENUE_SERIES}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1E293B" />
                  <XAxis dataKey="month" stroke="#94A3B8" fontSize={12} />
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
                  <Bar
                    dataKey="mrr"
                    name="MRR (₹)"
                    fill="#3B82F6"
                    radius={[6, 6, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="lg:col-span-5 glass-card rounded-2xl p-5 sm:p-6">
            <h2 className="text-base font-bold text-white">Threat Categories</h2>
            <p className="text-xs text-slate-400 mb-3">
              Detection distribution across managed endpoints
            </p>
            <div className="h-48 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={THREAT_BREAKDOWN}
                    dataKey="value"
                    nameKey="name"
                    innerRadius={45}
                    outerRadius={75}
                    paddingAngle={4}
                  >
                    {THREAT_BREAKDOWN.map((entry) => (
                      <Cell key={entry.name} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#0A1224',
                      borderColor: '#1E293B',
                      borderRadius: '12px',
                      color: '#F1F5F9',
                      fontSize: '12px',
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="grid grid-cols-2 gap-2 mt-2">
              {THREAT_BREAKDOWN.map((item) => (
                <div key={item.name} className="flex items-center gap-2 text-[11px] text-slate-300">
                  <span
                    className="h-2.5 w-2.5 rounded-full shrink-0"
                    style={{ backgroundColor: item.color }}
                  />
                  <span className="truncate">{item.name}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* User & Subscription Management Table */}
        <div className="glass-card rounded-2xl p-5 sm:p-6 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-bold text-white">
                User & Subscription Management
              </h2>
              <p className="text-xs text-slate-400">
                Manage subscriber tiers and account access status
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              <div className="relative">
                <Search className="absolute left-3 top-2.5 h-3.5 w-3.5 text-slate-500" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search user..."
                  className="rounded-xl border border-slate-700 bg-slate-900 pl-8 pr-3 py-1.5 text-xs text-white placeholder-slate-500 focus:border-blue-500 focus:outline-none"
                />
              </div>
              <select
                value={planFilter}
                onChange={(e) => setPlanFilter(e.target.value)}
                className="rounded-xl border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs text-slate-200 focus:border-blue-500 focus:outline-none"
              >
                <option value="ALL">All Plans</option>
                <option value="FREE">FREE</option>
                <option value="PERSONAL">PERSONAL</option>
                <option value="PREMIUM">PREMIUM</option>
                <option value="FAMILY">FAMILY</option>
              </select>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-slate-800 text-slate-400 uppercase">
                  <th className="py-3 pr-4">User</th>
                  <th className="py-3 pr-4">Plan</th>
                  <th className="py-3 pr-4">Cycle</th>
                  <th className="py-3 pr-4">Scans</th>
                  <th className="py-3 pr-4">Status</th>
                  <th className="py-3 pr-4">Last Active</th>
                  <th className="py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/70">
                {filteredUsers.map((u) => (
                  <tr key={u.id} className="hover:bg-slate-900/40">
                    <td className="py-3 pr-4">
                      <p className="font-semibold text-white">{u.fullName}</p>
                      <p className="text-[11px] text-slate-400">{u.email}</p>
                    </td>
                    <td className="py-3 pr-4">
                      <select
                        value={u.planName}
                        onChange={(e) => {
                          const nextPlan = e.target.value as PlanId;
                          updateAdminUserPlan(u.id, nextPlan);
                          addToast({
                            title: `Updated ${u.fullName} to ${nextPlan}`,
                            variant: 'info',
                          });
                        }}
                        className="rounded-lg border border-slate-700 bg-slate-900 px-2 py-1 text-xs text-white"
                      >
                        <option value="FREE">FREE</option>
                        <option value="PERSONAL">PERSONAL</option>
                        <option value="PREMIUM">PREMIUM</option>
                        <option value="FAMILY">FAMILY</option>
                      </select>
                    </td>
                    <td className="py-3 pr-4 capitalize text-slate-300">
                      {u.billingCycle}
                    </td>
                    <td className="py-3 pr-4 font-mono text-slate-200">{u.totalScans}</td>
                    <td className="py-3 pr-4">
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase ${
                          u.status === 'active'
                            ? 'bg-emerald-500/15 text-emerald-300'
                            : 'bg-rose-500/15 text-rose-300'
                        }`}
                      >
                        {u.status}
                      </span>
                    </td>
                    <td className="py-3 pr-4 text-slate-400">{u.lastActive}</td>
                    <td className="py-3 text-right">
                      <button
                        type="button"
                        onClick={() => {
                          const next = u.status === 'active' ? 'suspended' : 'active';
                          updateAdminUserStatus(u.id, next);
                          addToast({
                            title: `User ${next}`,
                            description: `${u.fullName} status updated to ${next}.`,
                            variant: next === 'active' ? 'success' : 'warning',
                          });
                        }}
                        className="rounded-lg border border-slate-700 px-2.5 py-1 text-[11px] font-semibold text-slate-200 hover:border-blue-500/40 transition"
                      >
                        {u.status === 'active' ? 'Suspend' : 'Activate'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Recent Activity & Tickets */}
        <div className="glass-card rounded-2xl p-5 sm:p-6 space-y-3">
          <div className="flex items-center gap-2">
            <Activity className="h-4 w-4 text-blue-400" />
            <h2 className="text-base font-bold text-white">Recent Support & Activity</h2>
          </div>
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            {tickets.slice(0, 4).map((t) => (
              <div
                key={t.id}
                className="rounded-xl border border-slate-800 bg-slate-900/70 p-3.5 text-xs space-y-1"
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono font-bold text-blue-300">{t.id}</span>
                  <span className="rounded-full bg-slate-800 px-2 py-0.5 text-[10px] uppercase text-slate-300">
                    {t.status}
                  </span>
                </div>
                <p className="font-semibold text-white">{t.subject}</p>
                <p className="text-slate-400">
                  From {t.name} ({t.email})
                </p>
              </div>
            ))}
          </div>
        </div>
      </main>
    </div>
  );
};
