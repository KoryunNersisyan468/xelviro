'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowRight, CheckCircle2, LogOut, Settings, Shield } from 'lucide-react';
import type { Locale } from '@/lib/i18n/config';
import type { Dictionary } from '@/lib/i18n/types';
import type { PublicUser, UsageHistoryRecord } from '@/lib/server/store';
import { getToolBySlug } from '@/lib/tools/registry';
import { getAIModuleBySlug } from '@/lib/ai/modules';
import { useApp } from '@/components/providers/AppProviders';

interface DashboardClientProps {
  user: PublicUser;
  savedToolSlugs: string[];
  history: UsageHistoryRecord[];
  locale: Locale;
  dict: Dictionary;
}

export function DashboardClient({
  user: initialUser,
  savedToolSlugs,
  history,
  locale,
  dict,
}: DashboardClientProps) {
  const router = useRouter();
  const { refreshAuth } = useApp();
  const [user, setUser] = useState(initialUser);
  const [verifying, setVerifying] = useState(false);

  const savedTools = savedToolSlugs
    .map((s) => getToolBySlug(s))
    .filter((t): t is NonNullable<typeof t> => Boolean(t));

  const recentSlugs = Array.from(new Set(history.map((h) => `${h.kind}:${h.slug}`))).slice(0, 6);

  const handleVerifyEmail = async () => {
    setVerifying(true);
    try {
      const res = await fetch('/api/auth/verify-email', { method: 'POST' });
      if (res.ok) {
        const data = await res.json();
        if (data.user) setUser(data.user);
        await refreshAuth();
      }
    } finally {
      setVerifying(false);
    }
  };

  const handleLogout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' });
    await refreshAuth();
    router.push(`/${locale}`);
    router.refresh();
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[var(--border-hairline)] pb-6">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">{dict.dashboard.title}</h1>
          <p className="text-sm text-[var(--text-secondary)]">
            {user.displayName} · <span className="ltr-isolate">{user.email}</span> · {dict.dashboard.roleLabel}: {user.role}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {user.role === 'admin' ? (
            <Link
              href={`/${locale}/admin`}
              className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-4 text-xs font-semibold hover:border-[var(--accent-primary)]"
            >
              <Shield className="h-3.5 w-3.5 text-[var(--accent-primary)]" />
              <span>{dict.nav.admin}</span>
            </Link>
          ) : null}
          <Link
            href={`/${locale}/settings`}
            className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-4 text-xs font-semibold"
          >
            <Settings className="h-3.5 w-3.5" />
            <span>{dict.nav.settings}</span>
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex h-10 items-center gap-1.5 rounded-lg bg-[var(--text-primary)] px-4 text-xs font-semibold text-[var(--bg-canvas)]"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span>{dict.nav.logout}</span>
          </button>
        </div>
      </div>

      {!user.emailVerified ? (
        <div className="rounded-xl border border-amber-300 dark:border-amber-800 bg-amber-50/70 dark:bg-amber-950/20 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="space-y-0.5">
            <div className="text-sm font-semibold">{dict.auth.verifyBannerTitle}</div>
            <div className="text-xs text-[var(--text-secondary)]">{dict.auth.verifyBannerText}</div>
          </div>
          <button
            type="button"
            disabled={verifying}
            onClick={handleVerifyEmail}
            className="inline-flex h-9 items-center rounded-lg bg-[var(--accent-primary)] px-4 text-xs font-semibold text-white shrink-0"
          >
            {dict.auth.verifyButton}
          </button>
        </div>
      ) : (
        <div className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-700 dark:text-emerald-400">
          <CheckCircle2 className="h-4 w-4" />
          <span>{dict.dashboard.accountStatus}: {dict.dashboard.verifiedBadge}</span>
        </div>
      )}

      {/* Saved Tools */}
      <section className="space-y-3">
        <h2 className="text-lg font-semibold">{dict.dashboard.savedHeading}</h2>
        {savedTools.length === 0 ? (
          <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-6 text-sm text-[var(--text-secondary)] flex flex-wrap items-center justify-between gap-4">
            <span>{dict.dashboard.savedEmpty}</span>
            <Link href={`/${locale}/tools`} className="font-semibold text-[var(--accent-primary)] hover:underline">
              {dict.dashboard.browseTools}
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {savedTools.map((tool) => (
              <Link
                key={tool.id}
                href={`/${locale}/tools/${tool.slug}`}
                className="flex items-center justify-between rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4 hover:border-[var(--accent-primary)]"
              >
                <span className="text-sm font-medium">{tool.name[locale]}</span>
                <ArrowRight className="h-4 w-4 text-[var(--text-muted)] rtl:rotate-180" />
              </Link>
            ))}
          </div>
        )}
      </section>

      {/* Recent Tools & Usage History */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <section className="space-y-3">
          <h2 className="text-lg font-semibold">{dict.dashboard.recentHeading}</h2>
          <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] divide-y divide-[var(--border-hairline)]">
            {recentSlugs.length === 0 ? (
              <p className="p-5 text-sm text-[var(--text-secondary)]">{dict.dashboard.recentEmpty}</p>
            ) : (
              recentSlugs.map((entry) => {
                const [kind, slug] = entry.split(':');
                const label =
                  kind === 'ai'
                    ? getAIModuleBySlug(slug ?? '')?.name[locale] ?? slug
                    : getToolBySlug(slug ?? '')?.name[locale] ?? slug;
                const href = kind === 'ai' ? `/${locale}/ai/${slug}` : `/${locale}/tools/${slug}`;
                return (
                  <Link
                    key={entry}
                    href={href}
                    className="flex items-center justify-between px-4 py-3 text-sm hover:bg-[var(--bg-surface-muted)]/50"
                  >
                    <span className="font-medium">{label}</span>
                    <span className="font-mono text-xs text-[var(--text-muted)] uppercase">{kind}</span>
                  </Link>
                );
              })
            )}
          </div>
        </section>

        <section className="space-y-3">
          <h2 className="text-lg font-semibold">{dict.dashboard.historyHeading}</h2>
          <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] divide-y divide-[var(--border-hairline)] max-h-80 overflow-y-auto">
            {history.length === 0 ? (
              <p className="p-5 text-sm text-[var(--text-secondary)]">{dict.dashboard.historyEmpty}</p>
            ) : (
              history.slice(0, 15).map((item) => {
                const label =
                  item.kind === 'ai'
                    ? getAIModuleBySlug(item.slug)?.name[locale] ?? item.slug
                    : getToolBySlug(item.slug)?.name[locale] ?? item.slug;
                return (
                  <div key={item.id} className="flex items-center justify-between gap-2 px-4 py-2.5 text-xs">
                    <span className="font-medium truncate">{label}</span>
                    <span dir="ltr" className="font-mono tabular-nums text-[var(--text-muted)] shrink-0">
                      {item.createdAt.slice(0, 16).replace('T', ' ')}
                    </span>
                  </div>
                );
              })
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
