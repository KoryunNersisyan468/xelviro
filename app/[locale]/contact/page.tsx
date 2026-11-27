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
import { ContactFormClient } from '@/components/common/ContactFormClient';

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
    pathWithoutLocale: '/contact',
    title: dict.staticPages.contactTitle,
    description: dict.staticPages.contactSubtitle,
  });
}

export default async function ContactPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: rawLocale } = await params;
  if (!isValidLocale(rawLocale)) notFound();
  const locale = rawLocale as Locale;
  const dict = getDictionary(locale);
  const baseUrl = getBaseUrl();

  const pageSchema = buildWebPageJsonLd({
    url: `${baseUrl}/${locale}/contact`,
    name: dict.staticPages.contactTitle,
    description: dict.staticPages.contactSubtitle,
    locale,
  });
  const breadcrumbSchema = buildBreadcrumbJsonLd([
    { name: dict.seo.breadcrumbsHome, url: `${baseUrl}/${locale}` },
    { name: dict.staticPages.contactTitle, url: `${baseUrl}/${locale}/contact` },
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
          { label: dict.staticPages.contactTitle },
        ]}
      />
      <div className="space-y-2">
        <h1 className="text-3xl font-bold tracking-tight">{dict.staticPages.contactTitle}</h1>
        <p className="text-base text-[var(--text-secondary)]">{dict.staticPages.contactSubtitle}</p>
      </div>
      <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface-muted)] p-4 text-xs leading-relaxed text-[var(--text-secondary)]">
        {dict.staticPages.contactOwnerNote}
      </div>
      <ContactFormClient dict={dict} />
    </div>
  );
}
