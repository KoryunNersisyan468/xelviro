import React from 'react';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { ArrowRight } from 'lucide-react';
import { isValidLocale, LOCALE_META, type Locale } from '@/lib/i18n/config';
import { getDictionary } from '@/lib/i18n';
import { getCategoryBySlug, TOOL_CATEGORIES } from '@/lib/tools/categories';
import { getToolsByCategory } from '@/lib/tools/registry';
import { buildBreadcrumbJsonLd, buildPageMetadata, getBaseUrl } from '@/lib/seo/metadata';
import { Breadcrumbs } from '@/components/common/Breadcrumbs';
import { ToolIcon } from '@/components/common/ToolIcon';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}): Promise<Metadata> {
  const { locale, slug } = await params;
  if (!isValidLocale(locale)) return {};
  const cat = getCategoryBySlug(slug);
  if (!cat) return {};
  return buildPageMetadata({
    locale,
    pathWithoutLocale: `/categories/${slug}`,
    title: cat.name[locale],
    description: cat.description[locale],
  });
}

export default async function CategoryPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale: rawLocale, slug } = await params;
  if (!isValidLocale(rawLocale)) notFound();
  const locale = rawLocale as Locale;
  const category = getCategoryBySlug(slug);
  if (!category) notFound();

  const dict = getDictionary(locale);
  const tools = getToolsByCategory(category.id);
  const baseUrl = getBaseUrl();
  const pageUrl = `${baseUrl}/${locale}/categories/${slug}`;

  const collectionSchema = {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: category.name[locale],
    description: category.description[locale],
    url: pageUrl,
    inLanguage: LOCALE_META[locale].hrefLang,
    mainEntity: {
      '@type': 'ItemList',
      numberOfItems: tools.length,
      itemListElement: tools.map((t, idx) => ({
        '@type': 'ListItem',
        position: idx + 1,
        name: t.name[locale],
        url: `${baseUrl}/${locale}/tools/${t.slug}`,
      })),
    },
  };

  const breadcrumbSchema = buildBreadcrumbJsonLd([
    { name: dict.seo.breadcrumbsHome, url: `${baseUrl}/${locale}` },
    { name: dict.toolsPage.title, url: `${baseUrl}/${locale}/tools` },
    { name: category.name[locale], url: pageUrl },
  ]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 space-y-8">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(collectionSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />

      <Breadcrumbs
        items={[
          { label: dict.seo.breadcrumbsHome, href: `/${locale}` },
          { label: dict.toolsPage.title, href: `/${locale}/tools` },
          { label: category.name[locale] },
        ]}
      />

      <div className="flex flex-wrap gap-2">
        {TOOL_CATEGORIES.map((c) => (
          <Link
            key={c.id}
            href={`/${locale}/categories/${c.slug}`}
            className={`inline-flex h-10 items-center gap-2 rounded-lg border px-3.5 text-xs font-medium transition-colors whitespace-nowrap ${
              c.slug === category.slug
                ? 'border-[var(--text-primary)] bg-[var(--text-primary)] text-[var(--bg-canvas)]'
                : 'border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            <ToolIcon name={c.icon} className="h-3.5 w-3.5" />
            <span>{c.name[locale]}</span>
          </Link>
        ))}
      </div>

      <div className="space-y-2 max-w-2xl">
        <h1 className="text-3xl font-bold tracking-tight text-[var(--text-primary)]">
          {category.name[locale]}
        </h1>
        <p className="text-base text-[var(--text-secondary)]">{category.description[locale]}</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {tools.map((tool) => (
          <Link
            key={tool.id}
            href={`/${locale}/tools/${tool.slug}`}
            className="group flex flex-col justify-between rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 hover:border-[var(--accent-primary)] transition-colors"
          >
            <div className="space-y-2">
              <ToolIcon name={tool.icon} className="h-5 w-5 text-[var(--accent-primary)]" />
              <h2 className="text-base font-semibold text-[var(--text-primary)]">{tool.name[locale]}</h2>
              <p className="text-sm text-[var(--text-secondary)]">{tool.description[locale]}</p>
            </div>
            <div className="mt-4 pt-3 border-t border-[var(--border-hairline)] flex items-center justify-between text-xs font-medium text-[var(--text-secondary)] group-hover:text-[var(--accent-primary)]">
              <span>{dict.toolsPage.openInstrument}</span>
              <ArrowRight className="h-3.5 w-3.5 rtl:rotate-180" />
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
