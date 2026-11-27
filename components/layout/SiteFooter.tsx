import React from 'react';
import Link from 'next/link';
import { LOCALES, LOCALE_META, type Locale } from '@/lib/i18n/config';
import type { Dictionary } from '@/lib/i18n/types';
import { TOOL_CATEGORIES } from '@/lib/tools/categories';
import { XelviroLogo } from '@/components/brand/XelviroLogo';
import { PWAInstallButton } from '@/components/pwa/PWAInstallButton';

interface SiteFooterProps {
  locale: Locale;
  dict: Dictionary;
}

export function SiteFooter({ locale, dict }: SiteFooterProps) {
  return (
    <footer className="border-t border-[var(--border-hairline)] bg-[var(--bg-surface)] no-print">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-12">
          <div className="md:col-span-5 space-y-4">
            <Link href={`/${locale}`} className="inline-block" aria-label={dict.brand.name}>
              <XelviroLogo variant="footer" />
            </Link>
            <p className="max-w-sm text-sm leading-relaxed text-[var(--text-secondary)]">
              {dict.footer.tagline}
            </p>
            <p className="text-xs text-[var(--text-muted)]">
              {dict.footer.privacyStatement}
            </p>
            <PWAInstallButton
              variant="footer"
              label={dict.nav.installApp}
              iosHint={dict.nav.installOnIos}
            />
          </div>

          <div className="md:col-span-2 space-y-3">
            <h3 className="text-xs font-semibold tracking-wide text-[var(--text-primary)]">
              {dict.footer.instrumentsCol}
            </h3>
            <ul className="space-y-2 text-sm text-[var(--text-secondary)]">
              {TOOL_CATEGORIES.map((cat) => (
                <li key={cat.id}>
                  <Link
                    href={`/${locale}/categories/${cat.slug}`}
                    className="hover:text-[var(--text-primary)] transition-colors"
                  >
                    {cat.name[locale]}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="md:col-span-3 space-y-3">
            <h3 className="text-xs font-semibold tracking-wide text-[var(--text-primary)]">
              {dict.footer.platformCol}
            </h3>
            <ul className="space-y-2 text-sm text-[var(--text-secondary)]">
              <li>
                <Link href={`/${locale}/ai`} className="hover:text-[var(--text-primary)]">
                  {dict.nav.aiStudio}
                </Link>
              </li>
              <li>
                <Link href={`/${locale}/explore`} className="hover:text-[var(--text-primary)]">
                  {dict.nav.explore}
                </Link>
              </li>
              <li>
                <Link href={`/${locale}/pricing`} className="hover:text-[var(--text-primary)]">
                  {dict.nav.pricing}
                </Link>
              </li>
              <li>
                <Link href={`/${locale}/blog`} className="hover:text-[var(--text-primary)]">
                  {dict.nav.blog}
                </Link>
              </li>
              <li>
                <Link href={`/${locale}/help`} className="hover:text-[var(--text-primary)]">
                  {dict.footer.helpLink}
                </Link>
              </li>
              <li>
                <Link href={`/${locale}/about`} className="hover:text-[var(--text-primary)]">
                  {dict.nav.about}
                </Link>
              </li>
            </ul>
          </div>

          <div className="md:col-span-2 space-y-3">
            <h3 className="text-xs font-semibold tracking-wide text-[var(--text-primary)]">
              {dict.footer.legalCol}
            </h3>
            <ul className="space-y-2 text-sm text-[var(--text-secondary)]">
              <li>
                <Link href={`/${locale}/contact`} className="hover:text-[var(--text-primary)]">
                  {dict.nav.contact}
                </Link>
              </li>
              <li>
                <Link href={`/${locale}/privacy-policy`} className="hover:text-[var(--text-primary)]">
                  {dict.staticPages.privacyTitle}
                </Link>
              </li>
              <li>
                <Link href={`/${locale}/terms-of-service`} className="hover:text-[var(--text-primary)]">
                  {dict.staticPages.termsTitle}
                </Link>
              </li>
              <li>
                <Link href={`/${locale}/cookie-policy`} className="hover:text-[var(--text-primary)]">
                  {dict.footer.cookiePolicyLink}
                </Link>
              </li>
              <li>
                <Link href={`/${locale}/cookie-settings`} className="hover:text-[var(--text-primary)]">
                  {dict.footer.cookieSettingsLink}
                </Link>
              </li>
              <li>
                <Link href={`/${locale}/disclaimer`} className="hover:text-[var(--text-primary)]">
                  {dict.footer.disclaimerLink}
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 border-t border-[var(--border-hairline)] pt-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-[var(--text-muted)]">
          <p>{dict.footer.copyright}</p>
          <div className="flex flex-wrap items-center gap-3 font-mono">
            {LOCALES.map((loc) => (
              <Link
                key={loc}
                href={`/${loc}`}
                title={LOCALE_META[loc].nativeName}
                className={`hover:text-[var(--text-primary)] transition-colors ${
                  locale === loc ? 'font-bold text-[var(--accent-primary)]' : ''
                }`}
              >
                {LOCALE_META[loc].shortLabel}
              </Link>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}
