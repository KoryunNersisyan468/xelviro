'use client';

import React, { createContext, useCallback, useContext, useEffect, useState, useSyncExternalStore } from 'react';
import type { Locale } from '@/lib/i18n/config';
import { ConsentProvider } from '@/components/providers/ConsentProvider';
import { AdSenseProvider } from '@/components/ads/AdSenseProvider';

export type ThemePreference = 'light' | 'dark' | 'system';
export type ResolvedTheme = 'light' | 'dark';

export interface ClientUser {
  id: string;
  email: string;
  displayName: string;
  role: 'user' | 'admin';
  isActive: boolean;
  emailVerified: boolean;
  preferredLocale: Locale;
  preferredTheme: ThemePreference;
  createdAt: string;
}

export interface UsageHistoryEntry {
  id: string;
  kind: 'tool' | 'ai';
  slug: string;
  locale: Locale;
  createdAt: string;
}

interface AppContextValue {
  theme: ResolvedTheme;
  themePreference: ThemePreference;
  toggleTheme: () => void;
  setTheme: (next: ThemePreference) => void;
  user: ClientUser | null;
  savedTools: string[];
  history: UsageHistoryEntry[];
  authLoading: boolean;
  refreshAuth: () => Promise<void>;
  toggleSaveTool: (slug: string, locale: Locale) => Promise<boolean>;
  recordUsage: (slug: string, locale: Locale) => void;
}

const AppContext = createContext<AppContextValue | null>(null);

const themeListeners = new Set<() => void>();

function subscribeTheme(cb: () => void) {
  themeListeners.add(cb);
  return () => {
    themeListeners.delete(cb);
  };
}

function getThemeSnapshot(): ResolvedTheme {
  if (typeof document === 'undefined') return 'light';
  return document.documentElement.classList.contains('dark') ? 'dark' : 'light';
}

function getThemePrefSnapshot(): ThemePreference {
  if (typeof window === 'undefined') return 'system';
  try {
    const raw = localStorage.getItem('toolbox_theme');
    if (raw === 'light' || raw === 'dark' || raw === 'system') return raw;
  } catch {
    // ignore storage restrictions
  }
  return 'system';
}

function getThemeServerSnapshot(): ResolvedTheme {
  return 'light';
}

function getThemePrefServerSnapshot(): ThemePreference {
  return 'system';
}

function resolveEffectiveTheme(pref: ThemePreference): ResolvedTheme {
  if (pref === 'light' || pref === 'dark') return pref;
  if (typeof window !== 'undefined' && window.matchMedia('(prefers-color-scheme: dark)').matches) {
    return 'dark';
  }
  return 'light';
}

export function AppProviders({ children }: { children: React.ReactNode }) {
  const theme = useSyncExternalStore(subscribeTheme, getThemeSnapshot, getThemeServerSnapshot);
  const themePreference = useSyncExternalStore(
    subscribeTheme,
    getThemePrefSnapshot,
    getThemePrefServerSnapshot
  );
  const [user, setUser] = useState<ClientUser | null>(null);
  const [savedTools, setSavedTools] = useState<string[]>([]);
  const [history, setHistory] = useState<UsageHistoryEntry[]>([]);
  const [authLoading, setAuthLoading] = useState(true);

  const applyThemePreference = useCallback((pref: ThemePreference, persistStorage = true) => {
    if (typeof document === 'undefined') return;
    const resolved = resolveEffectiveTheme(pref);
    const root = document.documentElement;
    if (resolved === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    if (persistStorage) {
      try {
        localStorage.setItem('toolbox_theme', pref);
      } catch {
        // ignore storage restrictions
      }
    }
    themeListeners.forEach((listener) => listener());
  }, []);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const handleMediaChange = () => {
      const currentPref = getThemePrefSnapshot();
      if (currentPref === 'system') {
        applyThemePreference('system', false);
      }
    };
    mq.addEventListener('change', handleMediaChange);
    return () => mq.removeEventListener('change', handleMediaChange);
  }, [applyThemePreference]);

  const refreshAuth = useCallback(async () => {
    try {
      const res = await fetch('/api/auth/me', { cache: 'no-store' });
      if (!res.ok) {
        setUser(null);
        setSavedTools([]);
        setHistory([]);
        return;
      }
      const data = await res.json();
      setUser(data.user ?? null);
      setSavedTools(Array.isArray(data.savedTools) ? data.savedTools : []);
      setHistory(Array.isArray(data.history) ? data.history : []);
    } catch {
      setUser(null);
    } finally {
      setAuthLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    fetch('/api/auth/me', { cache: 'no-store' })
      .then(async (res) => {
        if (!active) return;
        if (!res.ok) {
          setUser(null);
          setSavedTools([]);
          setHistory([]);
          return;
        }
        const data = await res.json();
        if (!active) return;
        setUser(data.user ?? null);
        setSavedTools(Array.isArray(data.savedTools) ? data.savedTools : []);
        setHistory(Array.isArray(data.history) ? data.history : []);
      })
      .catch(() => {
        if (active) setUser(null);
      })
      .finally(() => {
        if (active) setAuthLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const setTheme = useCallback(
    (next: ThemePreference) => {
      applyThemePreference(next, true);
      if (user) {
        void fetch('/api/auth/me', {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ preferredTheme: next }),
        }).catch(() => {});
      }
    },
    [applyThemePreference, user]
  );

  const toggleTheme = useCallback(() => {
    const next: ThemePreference = theme === 'dark' ? 'light' : 'dark';
    setTheme(next);
  }, [theme, setTheme]);

  const toggleSaveTool = useCallback(
    async (slug: string, locale: Locale) => {
      if (!user) return false;
      const res = await fetch('/api/tools/usage', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'toggleSave', slug, locale }),
      });
      if (!res.ok) return false;
      const data = await res.json();
      setSavedTools((prev) =>
        data.saved ? (prev.includes(slug) ? prev : [...prev, slug]) : prev.filter((s) => s !== slug)
      );
      return Boolean(data.saved);
    },
    [user]
  );

  const recordUsage = useCallback((slug: string, locale: Locale) => {
    void fetch('/api/tools/usage', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'record', slug, locale }),
    }).catch(() => {});
  }, []);

  return (
    <AppContext.Provider
      value={{
        theme,
        themePreference,
        toggleTheme,
        setTheme,
        user,
        savedTools,
        history,
        authLoading,
        refreshAuth,
        toggleSaveTool,
        recordUsage,
      }}
    >
      <ConsentProvider>
        <AdSenseProvider>{children}</AdSenseProvider>
      </ConsentProvider>
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProviders');
  return ctx;
}
