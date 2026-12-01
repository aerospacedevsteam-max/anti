import React, { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  ShieldCheck,
  History,
  CreditCard,
  Settings,
  UserCircle,
  LogOut,
  Menu,
  X,
  ShieldAlert,
  Home,
} from 'lucide-react';
import { ShieldXLogo } from '../common/ShieldXLogo';
import { NotificationCenter } from '../common/NotificationCenter';
import { useAuth } from '../../contexts/AuthContext';
import { useSecurity } from '../../contexts/SecurityContext';

const dashboardNavItems = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/dashboard/protection', label: 'Protection', icon: ShieldCheck },
  { to: '/dashboard/history', label: 'Scan History', icon: History },
  { to: '/dashboard/subscription', label: 'Subscription', icon: CreditCard },
  { to: '/dashboard/settings', label: 'Settings', icon: Settings },
  { to: '/dashboard/profile', label: 'Profile', icon: UserCircle },
];

export const DashboardLayout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, logout } = useAuth();
  const { subscription } = useSecurity();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <div className="min-h-screen bg-[#050B18] text-slate-100 flex flex-col">
      {/* Top Navigation */}
      <header className="sticky top-0 z-40 border-b border-slate-800/80 bg-[#070F22]/90 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:px-8">
          <div className="flex items-center gap-4">
            <Link to="/dashboard" className="shrink-0">
              <ShieldXLogo size="sm" subtitle="Security Console" />
            </Link>

            <nav className="hidden lg:flex items-center gap-1 ml-2">
              {dashboardNavItems.map((item) => {
                const Icon = item.icon;
                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    end={item.end}
                    className={({ isActive }) =>
                      `inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-medium transition ${
                        isActive
                          ? 'bg-blue-600/20 text-blue-300 border border-blue-500/30'
                          : 'text-slate-300 hover:bg-slate-800/70 hover:text-white border border-transparent'
                      }`
                    }
                  >
                    <Icon className="h-3.5 w-3.5" />
                    {item.label}
                  </NavLink>
                );
              })}
            </nav>
          </div>

          <div className="flex items-center gap-2.5">
            <span className="hidden sm:inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-1 text-[11px] font-semibold text-emerald-300">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
              {subscription.planName} PLAN
            </span>

            {user?.role === 'admin' && (
              <Link
                to="/admin"
                className="hidden sm:inline-flex items-center gap-1.5 rounded-xl border border-indigo-500/30 bg-indigo-500/10 px-3 py-1.5 text-xs font-semibold text-indigo-300 hover:bg-indigo-500/20 transition"
              >
                <ShieldAlert className="h-3.5 w-3.5" />
                Admin
              </Link>
            )}

            <Link
              to="/"
              className="hidden sm:inline-flex h-9 w-9 items-center justify-center rounded-xl border border-slate-800 bg-slate-900/80 text-slate-400 hover:text-white hover:border-slate-700 transition"
              title="Public Website"
              aria-label="Public Website"
            >
              <Home className="h-4 w-4" />
            </Link>

            <NotificationCenter />

            <button
              onClick={handleLogout}
              className="hidden md:inline-flex items-center gap-1.5 rounded-xl border border-slate-800 bg-slate-900/80 px-3 py-2 text-xs font-medium text-slate-300 hover:border-rose-500/40 hover:text-rose-300 transition"
            >
              <LogOut className="h-3.5 w-3.5" />
              Logout
            </button>

            <button
              onClick={() => setMobileOpen((v) => !v)}
              className="lg:hidden rounded-xl border border-slate-800 bg-slate-900/80 p-2 text-slate-300 hover:text-white"
              aria-label="Toggle dashboard menu"
            >
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Nav */}
        {mobileOpen && (
          <div className="lg:hidden border-t border-slate-800 bg-[#070F22] px-4 py-3 space-y-1.5">
            {dashboardNavItems.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  onClick={() => setMobileOpen(false)}
                  className={({ isActive }) =>
                    `flex items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-sm font-medium ${
                      isActive
                        ? 'bg-blue-600/20 text-blue-300'
                        : 'text-slate-300 hover:bg-slate-800/60'
                    }`
                  }
                >
                  <Icon className="h-4 w-4" />
                  {item.label}
                </NavLink>
              );
            })}
            <div className="pt-2 border-t border-slate-800 flex flex-wrap gap-2">
              {user?.role === 'admin' && (
                <Link
                  to="/admin"
                  onClick={() => setMobileOpen(false)}
                  className="flex-1 rounded-xl border border-indigo-500/30 bg-indigo-500/10 py-2 text-center text-xs font-semibold text-indigo-300"
                >
                  Admin Console
                </Link>
              )}
              <Link
                to="/"
                onClick={() => setMobileOpen(false)}
                className="flex-1 rounded-xl border border-slate-700 py-2 text-center text-xs font-medium text-slate-300"
              >
                Public Home
              </Link>
              <button
                onClick={handleLogout}
                className="flex-1 rounded-xl border border-rose-500/30 bg-rose-500/10 py-2 text-center text-xs font-semibold text-rose-300"
              >
                Logout
              </button>
            </div>
          </div>
        )}
      </header>

      {/* Main Content */}
      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 lg:px-8 space-y-6">
        {children}
      </main>
    </div>
  );
};
