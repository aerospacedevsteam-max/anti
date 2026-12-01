import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import type { Session, User } from '@supabase/supabase-js';
import { UserProfile, UserRole } from '../types';
import { supabase } from '../lib/supabase';

interface AuthResult {
  ok: boolean;
  error?: string;
  requiresEmailVerification?: boolean;
}

interface AuthContextValue {
  user: UserProfile | null;
  session: Session | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<AuthResult>;
  register: (fullName: string, email: string, password: string) => Promise<AuthResult>;
  logout: () => Promise<void>;
  requestPasswordReset: (email: string) => Promise<AuthResult>;
  updatePassword: (newPassword: string) => Promise<AuthResult>;
  updateProfile: (updates: Partial<Pick<UserProfile, 'fullName' | 'deviceName'>>) => Promise<AuthResult>;
  refreshProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

function mapFallbackProfile(authUser: User): UserProfile {
  const fullName =
    (authUser.user_metadata?.full_name as string | undefined) ||
    authUser.email?.split('@')[0] ||
    'ShieldX Member';
  return {
    id: authUser.id,
    fullName,
    email: authUser.email || '',
    role: ((authUser.user_metadata?.role as UserRole) || 'user') === 'admin' ? 'admin' : 'user',
    deviceName: (authUser.user_metadata?.device_name as string | undefined) || 'Workstation-01',
    createdAt: authUser.created_at,
  };
}

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [session, setSession] = useState<Session | null>(null);
  const [user, setUser] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);

  const loadUserProfile = useCallback(async (authUser: User): Promise<UserProfile> => {
    const { data, error } = await supabase
      .from('profiles')
      .select('id, full_name, email, role, device_name, created_at')
      .eq('id', authUser.id)
      .maybeSingle();

    if (!error && data) {
      return {
        id: data.id,
        fullName: data.full_name,
        email: data.email,
        role: data.role === 'admin' ? 'admin' : 'user',
        deviceName: data.device_name || 'Workstation-01',
        createdAt: data.created_at,
      };
    }

    // If profiles table exists but row wasn't created by trigger yet, insert user profile safely
    const fallback = mapFallbackProfile(authUser);
    if (!error && !data) {
      await supabase.from('profiles').insert({
        id: authUser.id,
        full_name: fallback.fullName,
        email: fallback.email,
        role: 'user',
        device_name: fallback.deviceName,
      });
    }

    return fallback;
  }, []);

  const refreshProfile = useCallback(async () => {
    const { data } = await supabase.auth.getUser();
    if (data.user) {
      const profile = await loadUserProfile(data.user);
      setUser(profile);
    }
  }, [loadUserProfile]);

  useEffect(() => {
    let mounted = true;

    const initSession = async () => {
      try {
        const { data } = await supabase.auth.getSession();
        if (!mounted) return;
        setSession(data.session);
        if (data.session?.user) {
          const profile = await loadUserProfile(data.session.user);
          if (mounted) setUser(profile);
        } else {
          setUser(null);
        }
      } finally {
        if (mounted) setLoading(false);
      }
    };

    void initSession();

    const { data: listener } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      if (!mounted) return;
      setSession(nextSession);
      if (nextSession?.user) {
        void loadUserProfile(nextSession.user).then((profile) => {
          if (mounted) {
            setUser(profile);
            setLoading(false);
          }
        });
      } else {
        setUser(null);
        setLoading(false);
      }
    });

    return () => {
      mounted = false;
      listener.subscription.unsubscribe();
    };
  }, [loadUserProfile]);

  const login = useCallback(
    async (email: string, password: string): Promise<AuthResult> => {
      const trimmedEmail = email.trim().toLowerCase();
      if (!trimmedEmail || !password) {
        return { ok: false, error: 'Email and password are required.' };
      }

      const { data, error } = await supabase.auth.signInWithPassword({
        email: trimmedEmail,
        password,
      });

      if (error) {
        return { ok: false, error: error.message };
      }

      if (data.user) {
        setSession(data.session);
        const profile = await loadUserProfile(data.user);
        setUser(profile);
      }

      return { ok: true };
    },
    [loadUserProfile]
  );

  const register = useCallback(
    async (fullName: string, email: string, password: string): Promise<AuthResult> => {
      const trimmedEmail = email.trim().toLowerCase();
      const cleanName = fullName.trim();

      if (!cleanName || !trimmedEmail || password.length < 6) {
        return {
          ok: false,
          error: 'Please enter a valid name, email, and a password of at least 6 characters.',
        };
      }

      const deviceName = `${cleanName.split(' ')[0] || 'Workstation'}-PC`;

      const { data, error } = await supabase.auth.signUp({
        email: trimmedEmail,
        password,
        options: {
          emailRedirectTo: `${window.location.origin}/login`,
          data: {
            full_name: cleanName,
            device_name: deviceName,
          },
        },
      });

      if (error) {
        return { ok: false, error: error.message };
      }

      if (data.session && data.user) {
        setSession(data.session);
        const profile = await loadUserProfile(data.user);
        setUser(profile);
        return { ok: true, requiresEmailVerification: false };
      }

      return { ok: true, requiresEmailVerification: true };
    },
    [loadUserProfile]
  );

  const logout = useCallback(async () => {
    await supabase.auth.signOut();
    setSession(null);
    setUser(null);
  }, []);

  const requestPasswordReset = useCallback(async (email: string): Promise<AuthResult> => {
    const trimmedEmail = email.trim().toLowerCase();
    if (!trimmedEmail) {
      return { ok: false, error: 'Please enter your registered email address.' };
    }

    const { error } = await supabase.auth.resetPasswordForEmail(trimmedEmail, {
      redirectTo: `${window.location.origin}/reset-password`,
    });

    if (error) {
      return { ok: false, error: error.message };
    }
    return { ok: true };
  }, []);

  const updatePassword = useCallback(async (newPassword: string): Promise<AuthResult> => {
    if (newPassword.length < 6) {
      return { ok: false, error: 'Password must be at least 6 characters.' };
    }

    const { error } = await supabase.auth.updateUser({
      password: newPassword,
    });

    if (error) {
      return { ok: false, error: error.message };
    }
    return { ok: true };
  }, []);

  const updateProfile = useCallback(
    async (
      updates: Partial<Pick<UserProfile, 'fullName' | 'deviceName'>>
    ): Promise<AuthResult> => {
      if (!user) return { ok: false, error: 'Not authenticated.' };

      const nextName = updates.fullName?.trim() || user.fullName;
      const nextDevice = updates.deviceName?.trim() || user.deviceName;

      const { error: dbError } = await supabase
        .from('profiles')
        .update({
          full_name: nextName,
          device_name: nextDevice,
        })
        .eq('id', user.id);

      const { error: authError } = await supabase.auth.updateUser({
        data: {
          full_name: nextName,
          device_name: nextDevice,
        },
      });

      if (dbError && authError) {
        return { ok: false, error: dbError.message };
      }

      setUser((prev) =>
        prev
          ? {
              ...prev,
              fullName: nextName,
              deviceName: nextDevice,
            }
          : null
      );

      return { ok: true };
    },
    [user]
  );

  return (
    <AuthContext.Provider
      value={{
        user,
        session,
        loading,
        login,
        register,
        logout,
        requestPasswordReset,
        updatePassword,
        updateProfile,
        refreshProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
