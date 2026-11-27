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
    pathWithoutLocale: '/cookie-policy',
    title: dict.staticPages.cookiePolicyTitle,
    description:
      dict.staticPages.cookiePolicySections[0]?.body.slice(0, 155) || dict.seo.homeDescription,
  });
}

export default async function CookiePolicyPage({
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
    url: `${baseUrl}/${locale}/cookie-policy`,
    name: dict.staticPages.cookiePolicyTitle,
    description:
      dict.staticPages.cookiePolicySections[0]?.body.slice(0, 155) || dict.seo.homeDescription,
    locale,
  });
  const breadcrumbSchema = buildBreadcrumbJsonLd([
    { name: dict.seo.breadcrumbsHome, url: `${baseUrl}/${locale}` },
    { name: dict.staticPages.cookiePolicyTitle, url: `${baseUrl}/${locale}/cookie-policy` },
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
          { label: dict.staticPages.cookiePolicyTitle },
        ]}
      />
      <div className="space-y-2">
        <h1 className="text-3xl font-bold tracking-tight text-[var(--text-primary)]">
          {dict.staticPages.cookiePolicyTitle}
        </h1>
        <p className="text-xs font-mono text-[var(--text-muted)]">
          {dict.staticPages.cookiePolicyUpdated}
        </p>
      </div>

      <div className="space-y-6 border-t border-[var(--border-hairline)] pt-6">
        {dict.staticPages.cookiePolicySections.map((sec) => (
          <section key={sec.heading} className="space-y-2">
            <h2 className="text-lg font-semibold text-[var(--text-primary)]">{sec.heading}</h2>
            <p className="text-sm leading-relaxed text-[var(--text-secondary)]">{sec.body}</p>
          </section>
        ))}
      </div>

      <div className="border-t border-[var(--border-hairline)] pt-6 flex flex-wrap items-center gap-4">
        <Link
          href={`/${locale}/cookie-settings`}
          className="inline-flex h-10 items-center rounded-lg bg-[var(--accent-primary)] px-4 text-xs font-semibold text-white hover:bg-[var(--accent-primary-hover)] whitespace-nowrap"
        >
          {dict.consent.manageCookies}
        </Link>
        <Link
          href={`/${locale}/privacy-policy`}
          className="text-xs font-medium text-[var(--text-secondary)] underline hover:text-[var(--text-primary)]"
        >
          {dict.staticPages.privacyTitle}
        </Link>
      </div>
    </div>
  );
}
