import React, { useState } from 'react';
import { Bell, CheckCheck, AlertTriangle, CheckCircle2, Info } from 'lucide-react';
import { useSecurity } from '../../contexts/SecurityContext';

export const NotificationCenter: React.FC = () => {
  const { notifications, unreadCount, markNotificationRead, markAllNotificationsRead } =
    useSecurity();
  const [open, setOpen] = useState(false);

  return (
    <div className="relative">
      <button
        onClick={() => setOpen((v) => !v)}
        className="relative flex h-9 w-9 items-center justify-center rounded-xl border border-slate-800 bg-slate-900/80 text-slate-300 hover:border-blue-500/40 hover:text-white transition"
        aria-label="Open notifications"
      >
        <Bell className="h-4 w-4" />
        {unreadCount > 0 && (
          <span className="absolute -right-1 -top-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-blue-500 px-1 text-[10px] font-bold text-white shadow">
            {unreadCount}
          </span>
        )}
      </button>

      {open && (
        <>
          <div
            className="fixed inset-0 z-40"
            onClick={() => setOpen(false)}
          />
          <div className="absolute right-0 z-50 mt-2 w-80 sm:w-96 rounded-2xl border border-slate-800 bg-[#0A1224] p-3 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-800 pb-2.5 px-1">
              <div>
                <h3 className="text-sm font-semibold text-white">Notification Center</h3>
                <p className="text-[11px] text-slate-400">
                  Real-time security & billing alerts
                </p>
              </div>
              {unreadCount > 0 && (
                <button
                  onClick={markAllNotificationsRead}
                  className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-medium text-blue-400 hover:bg-blue-500/10 transition"
                >
                  <CheckCheck className="h-3.5 w-3.5" />
                  Mark all read
                </button>
              )}
            </div>

            <div className="mt-2 max-h-80 space-y-1.5 overflow-y-auto pr-1">
              {notifications.length === 0 ? (
                <div className="py-8 text-center text-xs text-slate-400">
                  No notifications right now.
                </div>
              ) : (
                notifications.map((n) => {
                  const Icon =
                    n.type === 'success'
                      ? CheckCircle2
                      : n.type === 'warning'
                      ? AlertTriangle
                      : Info;
                  const iconColor =
                    n.type === 'success'
                      ? 'text-emerald-400'
                      : n.type === 'warning'
                      ? 'text-amber-400'
                      : 'text-blue-400';

                  return (
                    <button
                      key={n.id}
                      onClick={() => markNotificationRead(n.id)}
                      className={`w-full text-left flex items-start gap-2.5 rounded-xl p-2.5 transition ${
                        n.read
                          ? 'bg-slate-900/30 text-slate-400 hover:bg-slate-900/60'
                          : 'bg-blue-950/35 border border-blue-500/20 text-slate-200 hover:bg-blue-950/50'
                      }`}
                    >
                      <Icon className={`mt-0.5 h-4 w-4 shrink-0 ${iconColor}`} />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <p className="text-xs font-semibold truncate">{n.title}</p>
                          {!n.read && (
                            <span className="h-2 w-2 shrink-0 rounded-full bg-blue-400" />
                          )}
                        </div>
                        <p className="mt-0.5 text-[11px] text-slate-400 leading-relaxed">
                          {n.message}
                        </p>
                      </div>
                    </button>
                  );
                })
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
};
