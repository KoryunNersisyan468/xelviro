'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import type { Locale } from '@/lib/i18n/config';
import type { Dictionary } from '@/lib/i18n/types';
import { useApp } from '@/components/providers/AppProviders';

interface AuthFormClientProps {
  mode: 'login' | 'register' | 'reset';
  locale: Locale;
  dict: Dictionary;
}

export function AuthFormClient({ mode, locale, dict }: AuthFormClientProps) {
  const router = useRouter();
  const { refreshAuth, theme } = useApp();

  const [displayName, setDisplayName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [resetToken, setResetToken] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [resetStep, setResetStep] = useState<'request' | 'confirm'>('request');
  const [previewToken, setPreviewToken] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    if (mode === 'register') {
      if (password !== confirmPassword) {
        setError(dict.auth.errorValidation);
        return;
      }
      setLoading(true);
      try {
        const res = await fetch('/api/auth/register', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            email,
            password,
            displayName,
            preferredLocale: locale,
            preferredTheme: theme,
          }),
        });
        const data = await res.json();
        if (!res.ok) {
          setError(data.error === 'EMAIL_EXISTS' ? dict.auth.errorEmailExists : data.error || dict.auth.errorValidation);
          return;
        }
        await refreshAuth();
        router.push(`/${locale}/dashboard`);
        router.refresh();
      } finally {
        setLoading(false);
      }
      return;
    }

    if (mode === 'login') {
      setLoading(true);
      try {
        const res = await fetch('/api/auth/login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email, password }),
        });
        const data = await res.json();
        if (!res.ok) {
          setError(
            data.error === 'INVALID_CREDENTIALS' ? dict.auth.errorInvalidCredentials : data.error || dict.auth.errorInvalidCredentials
          );
          return;
        }
        await refreshAuth();
        router.push(`/${locale}/dashboard`);
        router.refresh();
      } finally {
        setLoading(false);
      }
      return;
    }

    // Reset Password
    setLoading(true);
    try {
      if (resetStep === 'request') {
        const res = await fetch('/api/auth/reset-password', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ action: 'request', email }),
        });
        const data = await res.json();
        if (!res.ok) {
          setError(data.error || dict.auth.errorValidation);
          return;
        }
        if (data.devPreviewToken) {
          setPreviewToken(data.devPreviewToken);
          setResetToken(data.devPreviewToken);
        }
        setResetStep('confirm');
        setSuccess(data.message);
      } else {
        const res = await fetch('/api/auth/reset-password', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ action: 'confirm', email, token: resetToken, newPassword }),
        });
        const data = await res.json();
        if (!res.ok) {
          setError(data.error || dict.auth.errorValidation);
          return;
        }
        router.push(`/${locale}/login`);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-md px-4 py-14 sm:px-6">
      <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-6 sm:p-8 space-y-6">
        <div className="space-y-1.5">
          <h1 className="text-2xl font-bold tracking-tight">
            {mode === 'login'
              ? dict.auth.loginTitle
              : mode === 'register'
                ? dict.auth.registerTitle
                : dict.auth.resetTitle}
          </h1>
          <p className="text-sm text-[var(--text-secondary)]">
            {mode === 'login'
              ? dict.auth.loginSubtitle
              : mode === 'register'
                ? dict.auth.registerSubtitle
                : dict.auth.resetSubtitle}
          </p>
        </div>

        {error ? (
          <div className="rounded-lg border border-rose-300 dark:border-rose-800 bg-rose-50/70 dark:bg-rose-950/30 p-3 text-xs text-rose-700 dark:text-rose-200">
            {error}
          </div>
        ) : null}

        {success ? (
          <div className="rounded-lg border border-emerald-300 dark:border-emerald-800 bg-emerald-50/70 dark:bg-emerald-950/30 p-3 text-xs text-emerald-800 dark:text-emerald-200 space-y-1">
            <div>{success}</div>
            {previewToken ? (
              <div dir="ltr" className="font-mono break-all text-left">Token: {previewToken}</div>
            ) : null}
          </div>
        ) : null}

        <form onSubmit={handleSubmit} className="space-y-4">
          {mode === 'register' ? (
            <div>
              <label className="block text-xs font-medium mb-1">{dict.auth.nameLabel}</label>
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
          ) : null}

          <div>
            <label className="block text-xs font-medium mb-1">{dict.auth.emailLabel}</label>
            <input
              dir="ltr"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="h-10 w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 text-sm text-left"
            />
          </div>

          {mode === 'login' || mode === 'register' ? (
            <div>
              <label className="block text-xs font-medium mb-1">{dict.auth.passwordLabel}</label>
              <input
                dir="ltr"
                type="password"
                required
                minLength={mode === 'register' ? 8 : 1}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="h-10 w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 text-sm text-left"
              />
            </div>
          ) : null}

          {mode === 'register' ? (
            <div>
              <label className="block text-xs font-medium mb-1">{dict.auth.confirmPasswordLabel}</label>
              <input
                dir="ltr"
                type="password"
                required
                minLength={8}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="h-10 w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 text-sm text-left"
              />
            </div>
          ) : null}

          {mode === 'reset' && resetStep === 'confirm' ? (
            <>
              <div>
                <label className="block text-xs font-medium mb-1">{dict.auth.resetTokenPrompt}</label>
                <input
                  dir="ltr"
                  type="text"
                  required
                  value={resetToken}
                  onChange={(e) => setResetToken(e.target.value)}
                  className="h-10 w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 font-mono text-xs text-left"
                />
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">{dict.auth.newPasswordLabel}</label>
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
            </>
          ) : null}

          <button
            type="submit"
            disabled={loading}
            className="inline-flex h-11 w-full items-center justify-center rounded-lg bg-[var(--accent-primary)] px-4 text-sm font-semibold text-white hover:bg-[var(--accent-primary-hover)] disabled:opacity-50"
          >
            {mode === 'login'
              ? dict.auth.loginButton
              : mode === 'register'
                ? dict.auth.registerButton
                : resetStep === 'request'
                  ? dict.auth.resetButton
                  : dict.auth.updatePasswordButton}
          </button>
        </form>

        <div className="pt-4 border-t border-[var(--border-hairline)] flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--text-secondary)]">
          {mode === 'login' ? (
            <>
              <Link href={`/${locale}/reset-password`} className="hover:text-[var(--text-primary)] underline">
                {dict.auth.forgotPassword}
              </Link>
              <Link href={`/${locale}/register`} className="font-semibold text-[var(--accent-primary)] hover:underline">
                {dict.auth.registerButton}
              </Link>
            </>
          ) : (
            <Link href={`/${locale}/login`} className="font-semibold text-[var(--accent-primary)] hover:underline">
              {dict.auth.hasAccount} {dict.auth.loginButton}
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}
