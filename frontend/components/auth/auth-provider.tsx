'use client';

import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { authApi } from '@/lib/api/client';
import { clearTokens, getAccessToken, getRefreshToken, saveTokens } from '@/lib/api/auth-storage';
import type { User } from '@/lib/api/types';

type AuthStatus = 'loading' | 'authenticated' | 'unauthenticated';
type AuthContextValue = {
  user: User | null;
  status: AuthStatus;
  signIn: (email: string, password: string) => Promise<User>;
  signUp: (email: string, password: string, fullName: string) => Promise<User>;
  signOut: () => Promise<void>;
  refreshUser: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [status, setStatus] = useState<AuthStatus>('loading');

  useEffect(() => {
    let active = true;
    async function restore() {
      if (!getAccessToken()) {
        if (active) setStatus('unauthenticated');
        return;
      }
      try {
        const profile = await authApi.me();
        if (active) {
          setUser(profile);
          setStatus('authenticated');
        }
      } catch {
        clearTokens();
        if (active) {
          setUser(null);
          setStatus('unauthenticated');
        }
      }
    }
    void restore();
    return () => { active = false; };
  }, []);

  const signIn = useCallback(async (email: string, password: string) => {
    const result = await authApi.login(email, password);
    saveTokens(result.access_token, result.refresh_token);
    setUser(result.user);
    setStatus('authenticated');
    return result.user;
  }, []);

  const signUp = useCallback(async (email: string, password: string, fullName: string) => {
    const result = await authApi.register(email, password, fullName);
    saveTokens(result.access_token, result.refresh_token);
    setUser(result.user);
    setStatus('authenticated');
    return result.user;
  }, []);

  const signOut = useCallback(async () => {
    const refresh = getRefreshToken();
    try {
      if (refresh) await authApi.logout(refresh);
    } finally {
      clearTokens();
      setUser(null);
      setStatus('unauthenticated');
    }
  }, []);

  const refreshUser = useCallback(async () => {
    const profile = await authApi.me();
    setUser(profile);
  }, []);

  const value = useMemo(() => ({ user, status, signIn, signUp, signOut, refreshUser }), [user, status, signIn, signUp, signOut, refreshUser]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const value = useContext(AuthContext);
  if (!value) throw new Error('useAuth must be used inside AuthProvider');
  return value;
}
