import React from 'react';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { ArrowRight } from 'lucide-react';
import { isValidLocale, type Locale } from '@/lib/i18n/config';
import { getDictionary } from '@/lib/i18n';
import { AI_MODULES } from '@/lib/ai/modules';
import {
  buildBreadcrumbJsonLd,
  buildPageMetadata,
  buildWebPageJsonLd,
  getBaseUrl,
} from '@/lib/seo/metadata';
import { Breadcrumbs } from '@/components/common/Breadcrumbs';
import { ToolIcon } from '@/components/common/ToolIcon';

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
    pathWithoutLocale: '/ai',
    title: dict.aiPage.title,
    description: dict.aiPage.subtitle,
  });
}

export default async function AIStudioHubPage({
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
    url: `${baseUrl}/${locale}/ai`,
    name: dict.aiPage.title,
    description: dict.aiPage.subtitle,
    locale,
  });
  const breadcrumbSchema = buildBreadcrumbJsonLd([
    { name: dict.seo.breadcrumbsHome, url: `${baseUrl}/${locale}` },
    { name: dict.aiPage.title, url: `${baseUrl}/${locale}/ai` },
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
          { label: dict.aiPage.title },
        ]}
      />
      <div className="space-y-3 max-w-3xl">
        <h1 className="text-3xl font-bold tracking-tight text-[var(--text-primary)]">
          {dict.aiPage.title}
        </h1>
        <p className="text-base text-[var(--text-secondary)]">{dict.aiPage.subtitle}</p>
        <p className="text-xs font-mono text-[var(--text-muted)]">{dict.aiPage.limitNotice}</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {AI_MODULES.map((mod) => (
          <Link
            key={mod.id}
            href={`/${locale}/ai/${mod.slug}`}
            className="group flex flex-col justify-between rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 hover:border-[var(--accent-secondary)] transition-colors"
          >
            <div className="space-y-2.5">
              <ToolIcon name={mod.icon} className="h-5 w-5 text-[var(--accent-secondary)]" />
              <h2 className="text-base font-semibold text-[var(--text-primary)]">{mod.name[locale]}</h2>
              <p className="text-sm text-[var(--text-secondary)]">{mod.description[locale]}</p>
            </div>
            <div className="mt-4 pt-3 border-t border-[var(--border-hairline)] flex items-center justify-between text-xs font-semibold text-[var(--accent-secondary)]">
              <span>{dict.aiPage.openModule}</span>
              <ArrowRight className="h-3.5 w-3.5 rtl:rotate-180" />
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
