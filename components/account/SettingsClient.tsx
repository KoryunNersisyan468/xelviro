'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { LOCALES, LOCALE_META, type Locale } from '@/lib/i18n/config';
import type { Dictionary } from '@/lib/i18n/types';
import type { PublicUser } from '@/lib/server/store';
import { useApp } from '@/components/providers/AppProviders';

export function SettingsClient({
  user,
  locale,
  dict,
}: {
  user: PublicUser;
  locale: Locale;
  dict: Dictionary;
}) {
  const router = useRouter();
  const { setTheme, refreshAuth } = useApp();

  const [displayName, setDisplayName] = useState(user.displayName);
  const [preferredLocale, setPreferredLocale] = useState<Locale>(user.preferredLocale);
  const [preferredTheme, setPreferredTheme] = useState<'light' | 'dark' | 'system'>(user.preferredTheme);
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [deleteText, setDeleteText] = useState('');
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const saveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage(null);
    setError(null);
    const res = await fetch('/api/auth/me', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ displayName, preferredLocale, preferredTheme }),
    });
    if (!res.ok) {
      const data = await res.json();
      setError(data.error || dict.auth.errorValidation);
      return;
    }
    setTheme(preferredTheme);
    document.cookie = `NEXT_LOCALE=${preferredLocale}; path=/; max-age=31536000; SameSite=Lax`;
    await refreshAuth();
    setMessage(dict.settings.savedMessage);
    if (preferredLocale !== locale) {
      router.push(`/${preferredLocale}/settings`);
    }
  };

  const changePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage(null);
    setError(null);
    const res = await fetch('/api/auth/me', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ currentPassword, newPassword }),
    });
    const data = await res.json();
    if (!res.ok) {
      setError(data.error || dict.auth.errorValidation);
      return;
    }
    setCurrentPassword('');
    setNewPassword('');
    setMessage(dict.settings.savedMessage);
  };

  const deleteAccount = async (e: React.FormEvent) => {
    e.preventDefault();
    if (deleteText !== 'DELETE') return;
    const res = await fetch('/api/auth/me', { method: 'DELETE' });
    if (res.ok) {
      await refreshAuth();
      router.push(`/${locale}`);
      router.refresh();
    }
  };

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6 lg:px-8 space-y-8">
      <div className="space-y-1">
        <h1 className="text-3xl font-bold tracking-tight">{dict.settings.title}</h1>
        <p className="text-sm text-[var(--text-secondary)]">{dict.settings.subtitle}</p>
      </div>

      {message ? (
        <div className="rounded-lg border border-emerald-300 dark:border-emerald-800 bg-emerald-50/70 dark:bg-emerald-950/30 p-3 text-xs text-emerald-800 dark:text-emerald-200">
          {message}
        </div>
      ) : null}
      {error ? (
        <div className="rounded-lg border border-rose-300 dark:border-rose-800 bg-rose-50/70 dark:bg-rose-950/30 p-3 text-xs text-rose-700 dark:text-rose-200">
          {error}
        </div>
      ) : null}

      <form onSubmit={saveProfile} className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-6 space-y-4">
        <h2 className="text-base font-semibold">{dict.settings.profileSection}</h2>
        <div>
          <label className="block text-xs font-medium mb-1">{dict.settings.displayName}</label>
          <input
            dir="auto"
            type="text"
            required
            minLength={2}
            value={displayName}
            onChange={(e) => setDisplayName(e.target.value)}
            className="h-10 w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 text-sm"
          />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium mb-1">{dict.settings.preferredLanguage}</label>
            <select
              value={preferredLocale}
              onChange={(e) => setPreferredLocale(e.target.value as Locale)}
              className="h-10 w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 text-sm"
            >
              {LOCALES.map((loc) => (
                <option key={loc} value={loc}>
                  {LOCALE_META[loc].nativeName} ({LOCALE_META[loc].shortLabel})
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium mb-1">{dict.settings.preferredTheme}</label>
            <select
              value={preferredTheme}
              onChange={(e) => setPreferredTheme(e.target.value as 'light' | 'dark' | 'system')}
              className="h-10 w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 text-sm"
            >
              <option value="light">{dict.nav.themeLight}</option>
              <option value="dark">{dict.nav.themeDark}</option>
              <option value="system">{dict.nav.themeSystem}</option>
            </select>
          </div>
        </div>
        <button
          type="submit"
          className="inline-flex h-10 items-center rounded-lg bg-[var(--accent-primary)] px-5 text-xs font-semibold text-white whitespace-nowrap"
        >
          {dict.settings.saveProfile}
        </button>
      </form>

      <form onSubmit={changePassword} className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-6 space-y-4">
        <h2 className="text-base font-semibold">{dict.settings.securitySection}</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium mb-1">{dict.settings.currentPassword}</label>
            <input
              dir="ltr"
              type="password"
              required
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              className="h-10 w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 text-sm text-left"
            />
          </div>
          <div>
            <label className="block text-xs font-medium mb-1">{dict.settings.newPassword}</label>
            <input
              dir="ltr"
              type="password"
              required
              minLength={8}
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              className="h-10 w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 text-sm text-left"
            />
          </div>
        </div>
        <button
          type="submit"
          className="inline-flex h-10 items-center rounded-lg border border-[var(--border-strong)] px-5 text-xs font-semibold whitespace-nowrap"
        >
          {dict.settings.changePassword}
        </button>
      </form>

      <form onSubmit={deleteAccount} className="rounded-xl border border-rose-300 dark:border-rose-900 bg-[var(--bg-surface)] p-6 space-y-4">
        <h2 className="text-base font-semibold text-rose-600 dark:text-rose-400">{dict.settings.dangerSection}</h2>
        <p className="text-xs text-[var(--text-secondary)]">{dict.settings.deleteWarning}</p>
        <div className="flex flex-wrap items-center gap-3">
          <input
            dir="ltr"
            type="text"
            value={deleteText}
            onChange={(e) => setDeleteText(e.target.value)}
            placeholder={dict.settings.deleteConfirmLabel}
            className="h-10 w-56 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 font-mono text-xs text-left"
          />
          <button
            type="submit"
            disabled={deleteText !== 'DELETE'}
            className="inline-flex h-10 items-center rounded-lg bg-rose-600 px-4 text-xs font-semibold text-white disabled:opacity-40 whitespace-nowrap"
          >
            {dict.settings.deleteConfirmButton}
          </button>
        </div>
      </form>
    </div>
  );
}
