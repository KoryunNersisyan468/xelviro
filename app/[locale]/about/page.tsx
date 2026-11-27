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
    pathWithoutLocale: '/about',
    title: dict.staticPages.aboutTitle,
    description: dict.staticPages.aboutSubtitle,
  });
}

export default async function AboutPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: rawLocale } = await params;
  if (!isValidLocale(rawLocale)) notFound();
  const locale = rawLocale as Locale;
  const dict = getDictionary(locale);
  const baseUrl = getBaseUrl();

  const pageSchema = buildWebPageJsonLd({
    url: `${baseUrl}/${locale}/about`,
    name: dict.staticPages.aboutTitle,
    description: dict.staticPages.aboutSubtitle,
    locale,
  });
  const breadcrumbSchema = buildBreadcrumbJsonLd([
    { name: dict.seo.breadcrumbsHome, url: `${baseUrl}/${locale}` },
    { name: dict.staticPages.aboutTitle, url: `${baseUrl}/${locale}/about` },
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
          { label: dict.staticPages.aboutTitle },
        ]}
      />
      <div className="space-y-3">
        <h1 className="text-3xl font-bold tracking-tight text-[var(--text-primary)]">
          {dict.staticPages.aboutTitle}
        </h1>
        <p className="text-lg text-[var(--text-secondary)]">{dict.staticPages.aboutSubtitle}</p>
      </div>

      <div className="space-y-5 text-base leading-relaxed text-[var(--text-primary)] border-t border-[var(--border-hairline)] pt-6">
        {dict.staticPages.aboutBody.map((p, idx) => (
          <p key={idx}>{p}</p>
        ))}
      </div>

      <div className="flex flex-wrap gap-3 pt-4">
        <Link
          href={`/${locale}/tools`}
          className="inline-flex h-11 items-center rounded-lg bg-[var(--accent-primary)] px-5 text-sm font-semibold text-white"
        >
          {dict.home.ctaExploreTools}
        </Link>
        <Link
          href={`/${locale}/contact`}
          className="inline-flex h-11 items-center rounded-lg border border-[var(--border-strong)] px-5 text-sm font-semibold"
        >
          {dict.nav.contact}
        </Link>
      </div>
    </div>
  );
}
