import React from 'react';
import Link from 'next/link';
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
    pathWithoutLocale: '/privacy-policy',
    title: dict.staticPages.privacyTitle,
    description: dict.staticPages.privacySections[0]?.body.slice(0, 155) || dict.seo.homeDescription,
  });
}

export default async function PrivacyPolicyPage({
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
    url: `${baseUrl}/${locale}/privacy-policy`,
    name: dict.staticPages.privacyTitle,
    description: dict.staticPages.privacySections[0]?.body.slice(0, 155) || dict.seo.homeDescription,
    locale,
  });
  const breadcrumbSchema = buildBreadcrumbJsonLd([
    { name: dict.seo.breadcrumbsHome, url: `${baseUrl}/${locale}` },
    { name: dict.staticPages.privacyTitle, url: `${baseUrl}/${locale}/privacy-policy` },
  ]);

  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6 lg:px-8 space-y-8">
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
          { label: dict.staticPages.privacyTitle },
        ]}
      />
      <div className="space-y-2">
        <h1 className="text-3xl font-bold tracking-tight text-[var(--text-primary)]">
          {dict.staticPages.privacyTitle}
        </h1>
        <p className="text-xs font-mono text-[var(--text-muted)]">
          {dict.staticPages.privacyUpdated}
        </p>
      </div>

      <div className="space-y-6 border-t border-[var(--border-hairline)] pt-6">
        {dict.staticPages.privacySections.map((sec) => (
          <section key={sec.heading} className="space-y-2">
            <h2 className="text-lg font-semibold text-[var(--text-primary)]">{sec.heading}</h2>
            <p className="text-sm leading-relaxed text-[var(--text-secondary)]">{sec.body}</p>
          </section>
        ))}
      </div>

      <div className="border-t border-[var(--border-hairline)] pt-6 flex flex-wrap gap-4 text-xs font-medium text-[var(--text-secondary)]">
        <Link href={`/${locale}/cookie-policy`} className="underline hover:text-[var(--text-primary)]">
          {dict.staticPages.cookiePolicyTitle}
        </Link>
        <Link href={`/${locale}/cookie-settings`} className="underline hover:text-[var(--text-primary)]">
          {dict.staticPages.cookieSettingsTitle}
        </Link>
        <Link href={`/${locale}/terms-of-service`} className="underline hover:text-[var(--text-primary)]">
          {dict.staticPages.termsTitle}
        </Link>
        <Link href={`/${locale}/contact`} className="underline hover:text-[var(--text-primary)]">
          {dict.staticPages.contactTitle}
        </Link>
      </div>
    </div>
  );
}
