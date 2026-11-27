import React from 'react';
import { notFound } from 'next/navigation';
import { isValidLocale, LOCALE_META, type Locale } from '@/lib/i18n/config';
import { getDictionary } from '@/lib/i18n';
import { SiteHeader } from '@/components/layout/SiteHeader';
import { SiteFooter } from '@/components/layout/SiteFooter';
import { LocaleSync } from '@/components/layout/LocaleSync';
import { ConsentBanner } from '@/components/privacy/ConsentBanner';
import { readStore, resolveAnnouncementTitle } from '@/lib/server/store';
import type { Metadata } from 'next';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  if (!isValidLocale(locale)) return {};
  const dict = getDictionary(locale);

  return {
    title: {
      default: dict.seo.homeTitle,
      template: '%s · XELVIRO',
    },
    description: dict.seo.homeDescription,
    openGraph: {
      locale: LOCALE_META[locale].ogLocale,
      siteName: 'XELVIRO',
      type: 'website',
    },
  };
}

export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isValidLocale(locale)) {
    notFound();
  }

  const typedLocale = locale as Locale;
  const dir = LOCALE_META[typedLocale].dir;
  const dict = getDictionary(typedLocale);
  const store = await readStore();
  const activeAnnouncement = store.announcements.find((a) => a.active);
  const announcementText = resolveAnnouncementTitle(activeAnnouncement, typedLocale);

  return (
    <div
      lang={typedLocale}
      dir={dir}
      className="min-h-screen flex flex-col bg-[var(--bg-canvas)] text-[var(--text-primary)]"
    >
      <LocaleSync locale={typedLocale} dir={dir} />
      <SiteHeader locale={typedLocale} dict={dict} announcement={announcementText} />
      <main className="flex-1">{children}</main>
      <SiteFooter locale={typedLocale} dict={dict} />
      <ConsentBanner locale={typedLocale} dict={dict} />
    </div>
  );
}
