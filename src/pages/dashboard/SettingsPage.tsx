import React, { useState } from 'react';
import { Bell, Send, CheckCircle2 } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { useSecurity } from '../../contexts/SecurityContext';
import { useToast } from '../../contexts/ToastContext';

export const SettingsPage: React.FC = () => {
  const { user } = useAuth();
  const { createSupportTicket, tickets } = useSecurity();
  const { addToast } = useToast();

  const [autoSchedule, setAutoSchedule] = useState(true);
  const [alertSounds, setAlertSounds] = useState(false);

  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');

  const handleTicketSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!subject.trim() || !message.trim()) return;
    const t = await createSupportTicket({
      name: user?.fullName || 'ShieldX Member',
      email: user?.email || 'member@shieldx.io',
      subject: subject.trim(),
      message: message.trim(),
    });
    setSubject('');
    setMessage('');
    addToast({
      title: `Ticket ${t.id} Submitted`,
      description: 'Our support team has logged your request.',
      variant: 'success',
    });
  };

  return (
    <div className="space-y-6">
      <div>
        <h1
          className="text-2xl font-extrabold text-white"
          style={{ fontFamily: 'var(--font-display)' }}
        >
          Settings & Support
        </h1>
        <p className="mt-1 text-sm text-slate-400">
          Configure scan preferences, notification behavior, or submit a support ticket.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Preferences */}
        <div className="lg:col-span-5 glass-card rounded-2xl p-6 space-y-5">
          <div className="flex items-center gap-2 border-b border-slate-800 pb-3">
            <Bell className="h-4 w-4 text-blue-400" />
            <h2 className="text-base font-bold text-white">Security Preferences</h2>
          </div>

          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-sm font-semibold text-white">
                Weekly Scheduled Quick Scan
              </p>
              <p className="text-xs text-slate-400">
                Receive reminder notifications every Sunday
              </p>
            </div>
            <input
              type="checkbox"
              checked={autoSchedule}
              onChange={(e) => {
                setAutoSchedule(e.target.checked);
                addToast({
                  title: 'Preference saved',
                  variant: 'info',
                });
              }}
              className="h-4 w-4 rounded border-slate-600 bg-slate-900 text-blue-600"
            />
          </div>

          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-sm font-semibold text-white">
                Priority Alert Chime
              </p>
              <p className="text-xs text-slate-400">
                Highlight urgent security alerts immediately
              </p>
            </div>
            <input
              type="checkbox"
              checked={alertSounds}
              onChange={(e) => {
                setAlertSounds(e.target.checked);
                addToast({
                  title: 'Preference saved',
                  variant: 'info',
                });
              }}
              className="h-4 w-4 rounded border-slate-600 bg-slate-900 text-blue-600"
            />
          </div>

          <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-4 space-y-2">
            <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Recent Support Tickets
            </p>
            {tickets.slice(0, 3).map((t) => (
              <div
                key={t.id}
                className="flex items-center justify-between text-xs border-t border-slate-800 pt-2"
              >
                <span className="text-slate-200 truncate pr-2">{t.subject}</span>
                <span className="shrink-0 rounded-full bg-blue-500/15 px-2 py-0.5 text-[10px] font-semibold text-blue-300 uppercase">
                  {t.status}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Support Ticket Form */}
        <form
          onSubmit={handleTicketSubmit}
          className="lg:col-span-7 glass-card rounded-2xl p-6 space-y-4"
        >
          <div className="flex items-center gap-2 border-b border-slate-800 pb-3">
            <CheckCircle2 className="h-4 w-4 text-emerald-400" />
            <h2 className="text-base font-bold text-white">Create Support Ticket</h2>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5">
              Subject
            </label>
            <input
              type="text"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder="e.g., Need help configuring device profiles"
              className="w-full rounded-xl border border-slate-700 bg-slate-900/90 px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:border-blue-500 focus:outline-none"
              required
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5">
              Message
            </label>
            <textarea
              rows={4}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Describe your issue or question..."
              className="w-full rounded-xl border border-slate-700 bg-slate-900/90 px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:border-blue-500 focus:outline-none"
              required
            />
          </div>

          <button
            type="submit"
            className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-500 transition"
          >
            <Send className="h-4 w-4" />
            Submit Ticket
          </button>
        </form>
      </div>
    </div>
  );
};
