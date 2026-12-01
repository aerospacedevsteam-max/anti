import React, { useState } from 'react';
import { UserCircle, Laptop, Mail, Shield, Save } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { useSecurity } from '../../contexts/SecurityContext';
import { useToast } from '../../contexts/ToastContext';

export const ProfilePage: React.FC = () => {
  const { user, updateProfile } = useAuth();
  const { subscription, scanHistory } = useSecurity();
  const { addToast } = useToast();

  const [fullName, setFullName] = useState(user?.fullName || '');
  const [deviceName, setDeviceName] = useState(user?.deviceName || '');
  const [saving, setSaving] = useState(false);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName.trim()) return;
    setSaving(true);
    await updateProfile({
      fullName: fullName.trim(),
      deviceName: deviceName.trim() || 'Protected-Workstation',
    });
    setSaving(false);
    addToast({
      title: 'Profile updated',
      description: 'Your display name and device label were saved.',
      variant: 'success',
    });
  };

  return (
    <div className="max-w-4xl space-y-6">
      <div>
        <h1
          className="text-2xl font-extrabold text-white"
          style={{ fontFamily: 'var(--font-display)' }}
        >
          User Profile
        </h1>
        <p className="mt-1 text-sm text-slate-400">
          Manage your account details and registered endpoint device name.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-12">
        <div className="md:col-span-5 glass-card rounded-2xl p-6 space-y-4">
          <div className="flex items-center gap-3.5">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-600/20 border border-blue-500/30 text-blue-300">
              <UserCircle className="h-8 w-8" />
            </div>
            <div className="min-w-0">
              <h2 className="text-base font-bold text-white truncate">{user?.fullName}</h2>
              <p className="text-xs text-slate-400 truncate">{user?.email}</p>
              <span className="mt-1 inline-block rounded-full bg-blue-500/15 px-2 py-0.5 text-[10px] font-semibold uppercase text-blue-300">
                {user?.role} • ShieldX Member
              </span>
            </div>
          </div>

          <div className="space-y-2.5 border-t border-slate-800 pt-4 text-xs">
            <div className="flex items-center justify-between text-slate-300">
              <span className="inline-flex items-center gap-1.5 text-slate-400">
                <Shield className="h-3.5 w-3.5 text-emerald-400" />
                Active Plan
              </span>
              <span className="font-bold text-white">{subscription.planName}</span>
            </div>
            <div className="flex items-center justify-between text-slate-300">
              <span className="inline-flex items-center gap-1.5 text-slate-400">
                <Laptop className="h-3.5 w-3.5 text-blue-400" />
                Total Scans
              </span>
              <span className="font-bold text-white">{scanHistory.length}</span>
            </div>
            <div className="flex items-center justify-between text-slate-300">
              <span className="inline-flex items-center gap-1.5 text-slate-400">
                <Mail className="h-3.5 w-3.5 text-sky-400" />
                Member Since
              </span>
              <span className="font-medium text-slate-200">
                {user?.createdAt ? new Date(user.createdAt).toLocaleDateString() : 'Today'}
              </span>
            </div>
          </div>
        </div>

        <form
          onSubmit={handleSave}
          className="md:col-span-7 glass-card rounded-2xl p-6 space-y-4"
        >
          <h2 className="text-base font-bold text-white border-b border-slate-800 pb-3">
            Edit Profile Details
          </h2>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5">
              Full Name
            </label>
            <input
              type="text"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="w-full rounded-xl border border-slate-700 bg-slate-900/90 px-3.5 py-2.5 text-sm text-white focus:border-blue-500 focus:outline-none"
              required
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5">
              Email Address (Read-only)
            </label>
            <input
              type="email"
              value={user?.email || ''}
              disabled
              className="w-full rounded-xl border border-slate-800 bg-slate-950/70 px-3.5 py-2.5 text-sm text-slate-400 cursor-not-allowed"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5">
              Protected Device Label
            </label>
            <input
              type="text"
              value={deviceName}
              onChange={(e) => setDeviceName(e.target.value)}
              placeholder="Workstation-PC"
              className="w-full rounded-xl border border-slate-700 bg-slate-900/90 px-3.5 py-2.5 text-sm text-white focus:border-blue-500 focus:outline-none"
            />
          </div>

          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-500 disabled:opacity-60 transition"
          >
            <Save className="h-4 w-4" />
            {saving ? 'Saving...' : 'Save Changes'}
          </button>
        </form>
      </div>
    </div>
  );
};
