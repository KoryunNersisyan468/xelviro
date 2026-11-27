'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Check, ShieldCheck } from 'lucide-react';
import type { Locale } from '@/lib/i18n/config';
import type { Dictionary } from '@/lib/i18n/types';
import { useConsent } from '@/components/providers/ConsentProvider';

export function CookieSettingsClient({ locale, dict }: { locale: Locale; dict: Dictionary }) {
  const { consent, tcfCmpDetected, acceptAll, rejectAll, savePreferences } = useConsent();
  const [analytics, setAnalytics] = useState(consent.analytics);
  const [advertising, setAdvertising] = useState(consent.advertising);
  const [savedNotice, setSavedNotice] = useState(false);

  const handleSave = () => {
    savePreferences({ analytics, advertising });
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 3000);
  };

  const handleAcceptAll = () => {
    setAnalytics(true);
    setAdvertising(true);
    acceptAll();
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 3000);
  };

  const handleRejectAll = () => {
    setAnalytics(false);
    setAdvertising(false);
    rejectAll();
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 3000);
  };

  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 space-y-4">
        {/* Strictly necessary */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[var(--border-hairline)]">
          <div className="space-y-1 max-w-xl">
            <h2 className="text-sm font-semibold text-[var(--text-primary)]">
              {dict.consent.necessaryTitle}
            </h2>
            <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
              {dict.consent.necessaryDesc}
            </p>
          </div>
          <span className="text-xs font-mono font-medium text-[var(--text-muted)] shrink-0">
            {dict.consent.alwaysActive}
          </span>
        </div>

        {/* Analytics */}
        <label className="flex items-start justify-between gap-4 pb-4 border-b border-[var(--border-hairline)] cursor-pointer">
          <div className="space-y-1 max-w-xl">
            <div className="flex items-center gap-2 text-sm font-semibold text-[var(--text-primary)]">
              <span>{dict.consent.analyticsTitle}</span>
              <span aria-hidden="true" className="text-[var(--text-muted)]">·</span>
              <span className="text-xs font-normal text-[var(--text-muted)]">
                {analytics ? dict.consent.statusActive : dict.consent.statusDenied}
              </span>
            </div>
            <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
              {dict.consent.analyticsDesc}
            </p>
          </div>
          <input
            type="checkbox"
            checked={analytics}
            onChange={(e) => setAnalytics(e.target.checked)}
            className="mt-1 h-4 w-4 accent-[var(--accent-primary)] shrink-0"
          />
        </label>

        {/* Advertising */}
        <label className="flex items-start justify-between gap-4 cursor-pointer">
          <div className="space-y-1 max-w-xl">
            <div className="flex items-center gap-2 text-sm font-semibold text-[var(--text-primary)]">
              <span>{dict.consent.advertisingTitle}</span>
              <span aria-hidden="true" className="text-[var(--text-muted)]">·</span>
              <span className="text-xs font-normal text-[var(--text-muted)]">
                {advertising ? dict.consent.statusActive : dict.consent.statusDenied}
              </span>
            </div>
            <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
              {dict.consent.advertisingDesc}
            </p>
          </div>
          <input
            type="checkbox"
            checked={advertising}
            onChange={(e) => setAdvertising(e.target.checked)}
            className="mt-1 h-4 w-4 accent-[var(--accent-primary)] shrink-0"
          />
        </label>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={handleSave}
          className="h-10 rounded-lg bg-[var(--accent-primary)] px-5 text-xs font-semibold text-white hover:bg-[var(--accent-primary-hover)] whitespace-nowrap"
        >
          {dict.consent.savePreferences}
        </button>
        <button
          type="button"
          onClick={handleAcceptAll}
          className="h-10 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface)] px-4 text-xs font-semibold text-[var(--text-primary)] whitespace-nowrap"
        >
          {dict.consent.acceptAll}
        </button>
        <button
          type="button"
          onClick={handleRejectAll}
          className="h-10 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-4 text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] whitespace-nowrap"
        >
          {dict.consent.rejectAll}
        </button>

        {savedNotice ? (
          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-600">
            <Check className="h-3.5 w-3.5" />
            <span>{dict.consent.savedToast}</span>
          </span>
        ) : null}
      </div>

      <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface-muted)] p-4 space-y-2 text-xs text-[var(--text-secondary)]">
        <div className="flex items-center gap-2 font-medium text-[var(--text-primary)]">
          <ShieldCheck className="h-4 w-4 text-[var(--accent-primary)] shrink-0" />
          <span>{dict.consent.cmpNote}</span>
        </div>
        <div className="flex flex-wrap items-center gap-3 font-mono text-[var(--text-muted)]">
          <span>
            {dict.consent.lastUpdated}: {consent.updatedAt ? consent.updatedAt.slice(0, 19).replace('T', ' ') : '—'}
          </span>
          <span aria-hidden="true">·</span>
          <span>CMP: {tcfCmpDetected ? 'External IAB TCF v2.2' : 'Built-in Granular CMP'}</span>
        </div>
        <div className="pt-1 flex flex-wrap gap-4">
          <Link href={`/${locale}/cookie-policy`} className="underline hover:text-[var(--text-primary)]">
            {dict.staticPages.cookiePolicyTitle}
          </Link>
          <Link href={`/${locale}/privacy-policy`} className="underline hover:text-[var(--text-primary)]">
            {dict.staticPages.privacyTitle}
          </Link>
        </div>
      </div>
    </div>
  );
}
