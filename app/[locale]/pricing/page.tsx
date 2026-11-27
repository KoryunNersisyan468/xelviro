import React from 'react';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { Check } from 'lucide-react';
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
    pathWithoutLocale: '/pricing',
    title: dict.pricing.title,
    description: dict.pricing.subtitle,
  });
}

export default async function PricingPage({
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
    url: `${baseUrl}/${locale}/pricing`,
    name: dict.pricing.title,
    description: dict.pricing.subtitle,
    locale,
  });
  const breadcrumbSchema = buildBreadcrumbJsonLd([
    { name: dict.seo.breadcrumbsHome, url: `${baseUrl}/${locale}` },
    { name: dict.pricing.title, url: `${baseUrl}/${locale}/pricing` },
  ]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 space-y-10">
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
          { label: dict.pricing.title },
        ]}
      />
      <div className="max-w-2xl space-y-3">
        <h1 className="text-3xl font-bold tracking-tight text-[var(--text-primary)]">
          {dict.pricing.title}
        </h1>
        <p className="text-base text-[var(--text-secondary)]">{dict.pricing.subtitle}</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {dict.pricing.tiers.map((tier, idx) => (
          <div
            key={tier.name}
            className={`flex flex-col justify-between rounded-xl border p-6 bg-[var(--bg-surface)] ${
              idx === 1 ? 'border-[var(--accent-primary)]' : 'border-[var(--border-hairline)]'
            }`}
          >
            <div className="space-y-4">
              <div className="text-xs font-medium text-[var(--text-muted)]">{tier.audience}</div>
              <div>
                <h2 className="text-xl font-bold text-[var(--text-primary)]">{tier.name}</h2>
                <div className="mt-2 flex items-baseline gap-2">
                  <span className="font-mono text-3xl font-bold tabular-nums">{tier.price}</span>
                  <span className="text-xs text-[var(--text-muted)]">{tier.cadence}</span>
                </div>
              </div>
              <p className="text-sm leading-relaxed text-[var(--text-secondary)]">{tier.description}</p>
              <ul className="space-y-2.5 pt-2 border-t border-[var(--border-hairline)]">
                {tier.limits.map((lim) => (
                  <li key={lim} className="flex items-start gap-2.5 text-sm text-[var(--text-primary)]">
                    <Check className="h-4 w-4 text-[var(--accent-primary)] shrink-0 mt-0.5" />
                    <span>{lim}</span>
                  </li>
                ))}
              </ul>
            </div>

            <Link
              href={`/${locale}${tier.href}`}
              className={`mt-6 inline-flex h-11 items-center justify-center rounded-lg px-4 text-sm font-semibold transition-colors ${
                idx === 1
                  ? 'bg-[var(--accent-primary)] text-white hover:bg-[var(--accent-primary-hover)]'
                  : 'border border-[var(--border-strong)] bg-[var(--bg-canvas)] text-[var(--text-primary)] hover:border-[var(--text-primary)]'
              }`}
            >
              {tier.cta}
            </Link>
          </div>
        ))}
      </div>

      <p className="max-w-3xl text-xs leading-relaxed text-[var(--text-muted)]">
        {dict.pricing.honestNote}
      </p>
    </div>
  );
}
