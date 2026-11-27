import React from 'react';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { isValidLocale, type Locale } from '@/lib/i18n/config';
import { getDictionary } from '@/lib/i18n';
import { getAIModuleBySlug } from '@/lib/ai/modules';
import {
  buildBreadcrumbJsonLd,
  buildPageMetadata,
  buildSoftwareApplicationJsonLd,
  getBaseUrl,
} from '@/lib/seo/metadata';
import { readStore } from '@/lib/server/store';
import { Breadcrumbs } from '@/components/common/Breadcrumbs';
import { AIStudioWorkbench } from '@/components/ai/AIStudioWorkbench';
import { AdSlot } from '@/components/ads/AdSlot';

export const dynamic = 'force-dynamic';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}): Promise<Metadata> {
  const { locale, slug } = await params;
  if (!isValidLocale(locale)) return {};
  const mod = getAIModuleBySlug(slug);
  if (!mod) return {};
  return buildPageMetadata({
    locale,
    pathWithoutLocale: `/ai/${slug}`,
    title: mod.name[locale],
    description: mod.description[locale],
  });
}

export default async function SingleAIModulePage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale: rawLocale, slug } = await params;
  if (!isValidLocale(rawLocale)) notFound();
  const locale = rawLocale as Locale;
  const aiModule = getAIModuleBySlug(slug);
  if (!aiModule) notFound();

  const dict = getDictionary(locale);
  const store = await readStore();
  const baseUrl = getBaseUrl();
  const pageUrl = `${baseUrl}/${locale}/ai/${slug}`;

  const appSchema = buildSoftwareApplicationJsonLd({
    name: aiModule.name[locale],
    description: aiModule.description[locale],
    url: pageUrl,
    locale,
    applicationCategory: 'ProductivityApplication',
  });
  const breadcrumbSchema = buildBreadcrumbJsonLd([
    { name: dict.seo.breadcrumbsHome, url: `${baseUrl}/${locale}` },
    { name: dict.aiPage.title, url: `${baseUrl}/${locale}/ai` },
    { name: aiModule.name[locale], url: pageUrl },
  ]);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(appSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />
      <div className="mx-auto max-w-7xl px-4 pt-8 sm:px-6 lg:px-8">
        <Breadcrumbs
          items={[
            { label: dict.seo.breadcrumbsHome, href: `/${locale}` },
            { label: dict.aiPage.title, href: `/${locale}/ai` },
            { label: aiModule.name[locale] },
          ]}
        />
      </div>
      <AIStudioWorkbench
        aiModule={aiModule}
        locale={locale}
        dict={dict}
        rateLimitPerMinute={store.platformConfig.aiRateLimitPerMinute}
        maxInputChars={store.platformConfig.aiMaxInputChars}
      />
      <div className="mx-auto max-w-7xl px-4 pb-10 sm:px-6 lg:px-8">
        <AdSlot placement="ai-below-studio" locale={locale} dict={dict} />
      </div>
    </>
  );
}
