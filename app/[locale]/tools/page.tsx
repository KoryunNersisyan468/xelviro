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
import { readStore } from '@/lib/server/store';
import { Breadcrumbs } from '@/components/common/Breadcrumbs';
import { ToolsCatalogClient } from '@/components/tools/ToolsCatalogClient';
import { AdSlot } from '@/components/ads/AdSlot';

export const dynamic = 'force-dynamic';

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
    pathWithoutLocale: '/tools',
    title: dict.toolsPage.title,
    description: dict.toolsPage.subtitle,
  });
}

export default async function ToolsCatalogPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale: rawLocale } = await params;
  if (!isValidLocale(rawLocale)) notFound();
  const locale = rawLocale as Locale;
  const dict = getDictionary(locale);
  const store = await readStore();
  const disabledSlugs = Object.values(store.toolConfigs)
    .filter((c) => !c.enabled)
    .map((c) => c.slug);

  const baseUrl = getBaseUrl();
  const pageSchema = buildWebPageJsonLd({
    url: `${baseUrl}/${locale}/tools`,
    name: dict.toolsPage.title,
    description: dict.toolsPage.subtitle,
    locale,
  });
  const breadcrumbSchema = buildBreadcrumbJsonLd([
    { name: dict.seo.breadcrumbsHome, url: `${baseUrl}/${locale}` },
    { name: dict.toolsPage.title, url: `${baseUrl}/${locale}/tools` },
  ]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 space-y-8">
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
          { label: dict.toolsPage.title },
        ]}
      />
      <div className="space-y-2 max-w-2xl">
        <h1 className="text-3xl font-bold tracking-tight text-[var(--text-primary)]">
          {dict.toolsPage.title}
        </h1>
        <p className="text-base text-[var(--text-secondary)]">{dict.toolsPage.subtitle}</p>
      </div>
      <AdSlot placement="tools-catalog-top" locale={locale} dict={dict} />
      <ToolsCatalogClient locale={locale} dict={dict} disabledSlugs={disabledSlugs} />
    </div>
  );
}
