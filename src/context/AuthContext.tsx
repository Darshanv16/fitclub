import AsyncStorage from '@react-native-async-storage/async-storage';
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import type { UserRole } from '../types/questionnaire';

const KEY = '@fitclub/auth_session';

export type AuthUser = {
  email: string;
  role: UserRole;
};

type AuthContextValue = {
  ready: boolean;
  user: AuthUser | null;
  login: (email: string, password: string, role: UserRole) => Promise<boolean>;
  logout: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

/** Demo credentials — replace with real auth API */
const CREDENTIALS: Record<UserRole, { email: string; password: string }> = {
  user: { email: 'user@fitclub.com', password: 'user123' },
  admin: { email: 'admin@fitclub.com', password: 'admin123' },
};

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [ready, setReady] = useState(false);
  const [user, setUser] = useState<AuthUser | null>(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const raw = await AsyncStorage.getItem(KEY);
        if (!cancelled && raw) setUser(JSON.parse(raw) as AuthUser);
      } finally {
        if (!cancelled) setReady(true);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const login = useCallback(async (email: string, password: string, role: UserRole) => {
    const expected = CREDENTIALS[role];
    const ok =
      email.trim().toLowerCase() === expected.email &&
      password === expected.password;
    if (!ok) return false;
    const next: AuthUser = { email: email.trim().toLowerCase(), role };
    setUser(next);
    await AsyncStorage.setItem(KEY, JSON.stringify(next));
    return true;
  }, []);

  const logout = useCallback(async () => {
    setUser(null);
    await AsyncStorage.removeItem(KEY);
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({ ready, user, login, logout }),
    [ready, user, login, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
