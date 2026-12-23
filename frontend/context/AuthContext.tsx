'use client';

import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import type { AuthResponse } from '@/services/authService';
import { getProfile } from '@/services/api';
import { SESSION_EXPIRED, tokenExpiry } from '@/services/session';

interface AuthContextType {
  user: AuthResponse | null;
  token: string | null;
  isAuthenticated: boolean;
  ready: boolean;
  expired: boolean;
  login: (user: AuthResponse) => void;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);
let pending: { token: string; request: ReturnType<typeof getProfile> } | undefined;

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthResponse | null>(null);
  const [ready, setReady] = useState(false);
  const [expired, setExpired] = useState(false);
  const activeToken = useRef<string | null>(null);

  const clearSession = useCallback((hasExpired: boolean) => {
    activeToken.current = null;
    setUser(null);
    setReady(true);
    setExpired(hasExpired);
    localStorage.removeItem('user');
    localStorage.removeItem('token');
  }, []);

  const login = useCallback((session: AuthResponse) => {
    activeToken.current = session.access_token;
    localStorage.setItem('token', session.access_token);
    localStorage.removeItem('user');
    setUser(session);
    setReady(true);
    setExpired(false);
  }, []);

  useEffect(() => {
    let mounted = true;
    const hydrate = async () => {
      const token = localStorage.getItem('token');
      activeToken.current = token;
      if (!token) {
        setUser(null);
        setReady(true);
        return;
      }
      setReady(false);
      setUser(null);
      if ((tokenExpiry(token) ?? 0) <= Date.now()) {
        clearSession(true);
        return;
      }
      try {
        if (pending?.token !== token) {
          const request = getProfile(token).finally(() => {
            if (pending?.request === request) pending = undefined;
          });
          pending = { token, request };
        }
        const profile = await pending.request;
        if (mounted && activeToken.current === token) {
          setUser({ ...profile, id: profile.id_user, access_token: token });
          setReady(true);
          setExpired(false);
        }
      } catch {
        if (mounted && activeToken.current === token) {
          activeToken.current = null;
          setReady(true);
        }
      }
    };
    const onExpire = (event: Event) => {
      if ((event as CustomEvent<string>).detail === activeToken.current) clearSession(true);
    };
    const onStorage = (event: StorageEvent) => {
      if (event.key === 'token' || event.key === null) void hydrate();
    };
    window.addEventListener(SESSION_EXPIRED, onExpire);
    window.addEventListener('storage', onStorage);
    void hydrate();
    return () => {
      mounted = false;
      window.removeEventListener(SESSION_EXPIRED, onExpire);
      window.removeEventListener('storage', onStorage);
    };
  }, [clearSession]);

  useEffect(() => {
    if (!user) return;
    const expiry = tokenExpiry(user.access_token);
    if (expiry === null) return;
    const check = () => { if (Date.now() >= expiry) clearSession(true); };
    const timer = window.setTimeout(check, Math.max(0, expiry - Date.now()));
    window.addEventListener('focus', check);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('focus', check);
    };
  }, [user, clearSession]);

  return (
    <AuthContext.Provider value={{ user, ready, expired, token: user?.access_token ?? null, isAuthenticated: !!user, login, logout: () => clearSession(false) }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within an AuthProvider');
  return context;
}
