import React from 'react';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { ArrowRight } from 'lucide-react';
import { isValidLocale, type Locale } from '@/lib/i18n/config';
import { getDictionary } from '@/lib/i18n';
import { TOOL_CATEGORIES } from '@/lib/tools/categories';
import { TOOL_REGISTRY } from '@/lib/tools/registry';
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
    pathWithoutLocale: '/explore',
    title: dict.explore.title,
    description: dict.explore.subtitle,
  });
}

export default async function ExplorePage({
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
    url: `${baseUrl}/${locale}/explore`,
    name: dict.explore.title,
    description: dict.explore.subtitle,
    locale,
  });
  const breadcrumbSchema = buildBreadcrumbJsonLd([
    { name: dict.seo.breadcrumbsHome, url: `${baseUrl}/${locale}` },
    { name: dict.explore.title, url: `${baseUrl}/${locale}/explore` },
  ]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 space-y-12">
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
          { label: dict.explore.title },
        ]}
      />
      <div className="space-y-2 max-w-2xl">
        <h1 className="text-3xl font-bold tracking-tight text-[var(--text-primary)]">
          {dict.explore.title}
        </h1>
        <p className="text-base text-[var(--text-secondary)]">{dict.explore.subtitle}</p>
      </div>

      <section className="space-y-8">
        <h2 className="text-xl font-bold text-[var(--text-primary)]">{dict.explore.allInstruments}</h2>
        <div className="space-y-8">
          {TOOL_CATEGORIES.map((cat) => {
            const tools = TOOL_REGISTRY.filter((t) => t.category === cat.id);
            return (
              <div key={cat.id} className="space-y-3">
                <div className="flex items-center justify-between border-b border-[var(--border-hairline)] pb-2">
                  <Link
                    href={`/${locale}/categories/${cat.slug}`}
                    className="flex items-center gap-2 text-base font-semibold hover:text-[var(--accent-primary)]"
                  >
                    <ToolIcon name={cat.icon} className="h-4 w-4 text-[var(--accent-primary)]" />
                    <span>{cat.name[locale]}</span>
                  </Link>
                  <span className="font-mono text-xs tabular-nums text-[var(--text-muted)]">{tools.length}</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {tools.map((t) => (
                    <Link
                      key={t.id}
                      href={`/${locale}/tools/${t.slug}`}
                      className="flex items-center justify-between rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-4 py-3 text-sm font-medium hover:border-[var(--accent-primary)] transition-colors"
                    >
                      <span>{t.name[locale]}</span>
                      <ArrowRight className="h-3.5 w-3.5 text-[var(--text-muted)] rtl:rotate-180" />
                    </Link>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      <section className="space-y-4 border-t border-[var(--border-hairline)] pt-8">
        <h2 className="text-xl font-bold text-[var(--text-primary)]">{dict.explore.aiModules}</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {AI_MODULES.map((m) => (
            <Link
              key={m.id}
              href={`/${locale}/ai/${m.slug}`}
              className="flex items-center justify-between rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-4 py-3 text-sm font-medium hover:border-[var(--accent-secondary)] transition-colors"
            >
              <span>{m.name[locale]}</span>
              <ArrowRight className="h-3.5 w-3.5 text-[var(--accent-secondary)] rtl:rotate-180" />
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
