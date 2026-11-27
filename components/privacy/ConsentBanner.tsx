'use client';

import React, { useState, useSyncExternalStore } from 'react';
import Link from 'next/link';
import { X, SlidersHorizontal } from 'lucide-react';
import type { Locale } from '@/lib/i18n/config';
import type { Dictionary } from '@/lib/i18n/types';
import { useConsent } from '@/components/providers/ConsentProvider';

function subscribeHydrated() {
  return () => {};
}

export function ConsentBanner({ locale, dict }: { locale: Locale; dict: Dictionary }) {
  const isHydrated = useSyncExternalStore(
    subscribeHydrated,
    () => true,
    () => false
  );
  const {
    consent,
    preferencesOpen,
    tcfCmpDetected,
    openPreferences,
    closePreferences,
    acceptAll,
    rejectAll,
    savePreferences,
  } = useConsent();

  const [analyticsDraft, setAnalyticsDraft] = useState(consent.analytics);
  const [advertisingDraft, setAdvertisingDraft] = useState(consent.advertising);

  if (!isHydrated) return null;

  const handleOpenCustomize = () => {
    setAnalyticsDraft(consent.analytics);
    setAdvertisingDraft(consent.advertising);
    openPreferences();
  };

  return (
    <>
      {/* Compact bottom consent bar (only shown before initial choice) */}
      {!consent.hasDecided && !preferencesOpen ? (
        <aside
          aria-label={dict.consent.bannerTitle}
          className="fixed bottom-0 inset-x-0 z-50 border-t border-[var(--border-strong)] bg-[var(--bg-surface)]/95 backdrop-blur-sm no-print"
        >
          <div className="mx-auto max-w-7xl px-4 py-3 sm:px-6 lg:px-8 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-3">
            <div className="space-y-0.5 max-w-3xl">
              <p className="text-xs font-semibold text-[var(--text-primary)]">
                {dict.consent.bannerTitle}
              </p>
              <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
                {dict.consent.bannerDescription}{' '}
                <Link
                  href={`/${locale}/cookie-policy`}
                  className="underline hover:text-[var(--text-primary)]"
                >
                  {dict.footer.cookiePolicyLink}
                </Link>
                {' · '}
                <Link
                  href={`/${locale}/privacy-policy`}
                  className="underline hover:text-[var(--text-primary)]"
                >
                  {dict.staticPages.privacyTitle}
                </Link>
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={handleOpenCustomize}
                className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 text-xs font-medium text-[var(--text-primary)] hover:border-[var(--border-strong)] whitespace-nowrap shrink-0"
              >
                <SlidersHorizontal className="h-3.5 w-3.5" />
                <span>{dict.consent.customize}</span>
              </button>
              <button
                type="button"
                onClick={rejectAll}
                className="inline-flex h-9 items-center rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3.5 text-xs font-semibold text-[var(--text-primary)] hover:bg-[var(--bg-surface-muted)] whitespace-nowrap shrink-0"
              >
                {dict.consent.rejectAll}
              </button>
              <button
                type="button"
                onClick={acceptAll}
                className="inline-flex h-9 items-center rounded-lg bg-[var(--accent-primary)] px-4 text-xs font-semibold text-white hover:bg-[var(--accent-primary-hover)] whitespace-nowrap shrink-0"
              >
                {dict.consent.acceptAll}
              </button>
            </div>
          </div>
        </aside>
      ) : null}

      {/* Granular customization dialog */}
      {preferencesOpen ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={dict.consent.bannerTitle}
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 p-4 no-print"
        >
          <div className="w-full max-w-lg rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] p-5 sm:p-6 space-y-5 shadow-xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-start justify-between gap-4">
              <div className="space-y-1">
                <h2 className="text-base font-bold text-[var(--text-primary)]">
                  {dict.consent.bannerTitle}
                </h2>
                <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
                  {dict.consent.bannerDescription}
                </p>
              </div>
              <button
                type="button"
                onClick={closePreferences}
                aria-label={dict.nav.closeMenu}
                className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--border-hairline)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] shrink-0"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="space-y-3">
              {/* Strictly necessary */}
              <div className="rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-3.5 space-y-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-[var(--text-primary)]">
                    {dict.consent.necessaryTitle}
                  </span>
                  <span className="text-xs font-mono text-[var(--text-muted)]">
                    {dict.consent.alwaysActive}
                  </span>
                </div>
                <p className="text-xs text-[var(--text-secondary)]">{dict.consent.necessaryDesc}</p>
              </div>

              {/* Analytics */}
              <label className="flex items-start justify-between gap-3 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-3.5 cursor-pointer">
                <div className="space-y-1">
                  <span className="text-xs font-semibold text-[var(--text-primary)] block">
                    {dict.consent.analyticsTitle}
                  </span>
                  <span className="text-xs text-[var(--text-secondary)] block">
                    {dict.consent.analyticsDesc}
                  </span>
                </div>
                <input
                  type="checkbox"
                  checked={analyticsDraft}
                  onChange={(e) => setAnalyticsDraft(e.target.checked)}
                  className="mt-0.5 h-4 w-4 accent-[var(--accent-primary)] shrink-0"
                />
              </label>

              {/* Advertising */}
              <label className="flex items-start justify-between gap-3 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-3.5 cursor-pointer">
                <div className="space-y-1">
                  <span className="text-xs font-semibold text-[var(--text-primary)] block">
                    {dict.consent.advertisingTitle}
                  </span>
                  <span className="text-xs text-[var(--text-secondary)] block">
                    {dict.consent.advertisingDesc}
                  </span>
                </div>
                <input
                  type="checkbox"
                  checked={advertisingDraft}
                  onChange={(e) => setAdvertisingDraft(e.target.checked)}
                  className="mt-0.5 h-4 w-4 accent-[var(--accent-primary)] shrink-0"
                />
              </label>
            </div>

            <p className="text-xs text-[var(--text-muted)] leading-relaxed">
              {dict.consent.cmpNote}
              {tcfCmpDetected ? ' (IAB TCF v2.2 active)' : ''}
            </p>

            <div className="flex flex-wrap items-center justify-end gap-2 pt-2 border-t border-[var(--border-hairline)]">
              <button
                type="button"
                onClick={rejectAll}
                className="h-9 rounded-lg border border-[var(--border-hairline)] px-3.5 text-xs font-semibold text-[var(--text-primary)] hover:border-[var(--border-strong)] whitespace-nowrap"
              >
                {dict.consent.rejectAll}
              </button>
              <button
                type="button"
                onClick={() =>
                  savePreferences({ analytics: analyticsDraft, advertising: advertisingDraft })
                }
                className="h-9 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface-muted)] px-3.5 text-xs font-semibold text-[var(--text-primary)] whitespace-nowrap"
              >
                {dict.consent.savePreferences}
              </button>
              <button
                type="button"
                onClick={acceptAll}
                className="h-9 rounded-lg bg-[var(--accent-primary)] px-4 text-xs font-semibold text-white hover:bg-[var(--accent-primary-hover)] whitespace-nowrap"
              >
                {dict.consent.acceptAll}
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}
