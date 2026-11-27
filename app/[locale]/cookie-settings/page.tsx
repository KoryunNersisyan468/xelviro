import React from 'react';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { isValidLocale, type Locale } from '@/lib/i18n/config';
import { getDictionary } from '@/lib/i18n';
import {
  buildBreadcrumbJsonLd,
  buildPageMetadata,
  buildWebPageJsonLd,
  getBaseUrl,
} from '@/lib/seo/metadata';
import { Breadcrumbs } from '@/components/common/Breadcrumbs';
import { CookieSettingsClient } from '@/components/privacy/CookieSettingsClient';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  if (!isValidLocale(locale)) return {};
  const dict = getDictionary(locale);
  return buildPageMetadata({
    locale,
    pathWithoutLocale: '/cookie-settings',
    title: dict.staticPages.cookieSettingsTitle,
    description: dict.staticPages.cookieSettingsSubtitle,
  });
}

export default async function CookieSettingsPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale: rawLocale } = await params;
  if (!isValidLocale(rawLocale)) notFound();
  const locale = rawLocale as Locale;
  const dict = getDictionary(locale);
  const baseUrl = getBaseUrl();

  const pageSchema = buildWebPageJsonLd({
    url: `${baseUrl}/${locale}/cookie-settings`,
    name: dict.staticPages.cookieSettingsTitle,
    description: dict.staticPages.cookieSettingsSubtitle,
    locale,
  });
  const breadcrumbSchema = buildBreadcrumbJsonLd([
    { name: dict.seo.breadcrumbsHome, url: `${baseUrl}/${locale}` },
    { name: dict.staticPages.cookieSettingsTitle, url: `${baseUrl}/${locale}/cookie-settings` },
  ]);

  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6 lg:px-8 space-y-6">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(pageSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />
      <Breadcrumbs
        items={[
          { label: dict.seo.breadcrumbsHome, href: `/${locale}` },
          { label: dict.staticPages.cookieSettingsTitle },
        ]}
      />
      <div className="space-y-2">
        <h1 className="text-3xl font-bold tracking-tight text-[var(--text-primary)]">
          {dict.staticPages.cookieSettingsTitle}
        </h1>
        <p className="text-base text-[var(--text-secondary)]">
          {dict.staticPages.cookieSettingsSubtitle}
        </p>
      </div>
      <CookieSettingsClient locale={locale} dict={dict} />
    </div>
  );
}
