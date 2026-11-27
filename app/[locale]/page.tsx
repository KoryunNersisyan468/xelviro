import React from 'react';
import type { Metadata } from 'next';
import { isValidLocale, type Locale } from '@/lib/i18n/config';
import { getDictionary } from '@/lib/i18n';
import { TOOL_REGISTRY } from '@/lib/tools/registry';
import { TOOL_CATEGORIES } from '@/lib/tools/categories';
import { buildPageMetadata, buildWebSiteJsonLd, getBaseUrl } from '@/lib/seo/metadata';
import { readStore, resolveCategoryName } from '@/lib/server/store';
import { HeroSection } from '@/components/home/HeroSection';
import { WorkspaceShowcase } from '@/components/home/WorkspaceShowcase';
import { UniversalSearchSection } from '@/components/home/UniversalSearchSection';
import { AiExperiencesSection } from '@/components/home/AiExperiencesSection';
import { CategoriesLedgerSection, type DisciplineItem } from '@/components/home/CategoriesLedgerSection';
import { WhyAndJournalSection } from '@/components/home/WhyAndJournalSection';
import { FinalHorizonSection } from '@/components/home/FinalHorizonSection';
import { AdSlot } from '@/components/ads/AdSlot';
import { notFound } from 'next/navigation';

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
    pathWithoutLocale: '/',
    title: dict.seo.homeTitle,
    description: dict.seo.homeDescription,
    absoluteTitle: true,
  });
}

export default async function HomePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale: rawLocale } = await params;
  if (!isValidLocale(rawLocale)) notFound();
  const locale = rawLocale as Locale;
  const dict = getDictionary(locale);
  const store = await readStore();
  const baseUrl = getBaseUrl();
  const websiteSchema = buildWebSiteJsonLd(baseUrl, locale, dict.seo.homeDescription);

  const featuredTools = TOOL_REGISTRY.filter((t) => {
    const cfg = store.toolConfigs[t.slug];
    return cfg ? cfg.enabled && cfg.featured : Boolean(t.featured);
  }).slice(0, 6);

  const popularTools = TOOL_REGISTRY.filter((t) => {
    const cfg = store.toolConfigs[t.slug];
    return (cfg ? cfg.enabled : true) && Boolean(t.popular);
  }).slice(0, 8);

  const latestPosts = store.blogPosts.filter((p) => p.published).slice(0, 3);

  const disciplines: DisciplineItem[] = TOOL_CATEGORIES.map((cat) => {
    const override = store.categoryOverrides[cat.id];
    const tools = TOOL_REGISTRY.filter((t) => t.category === cat.id).map((t) => ({
      id: t.id,
      slug: t.slug,
      icon: t.icon,
      name: t.name[locale],
      description: t.description[locale],
    }));

    return {
      id: cat.id,
      slug: cat.slug,
      icon: cat.icon,
      name: resolveCategoryName(override, cat.name, locale),
      description: cat.description[locale],
      tools,
    };
  });

  return (
    <div>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteSchema) }}
      />

      {/* Section A: Cinematic Architectural Hero + Live Workspace Chamber */}
      <HeroSection locale={locale} dict={dict} />

      {/* Section B: Featured Workspace Bento Spotlight */}
      <WorkspaceShowcase locale={locale} dict={dict} featuredTools={featuredTools} />

      {/* Section C: Universal Instrument Command Index */}
      <UniversalSearchSection locale={locale} dict={dict} />

      {/* Section D: Dark-Navy Architectural AI Experiences Showcase */}
      <AiExperiencesSection locale={locale} dict={dict} />

      {/* Advertising Placement Isolated Outside Interactive Zones */}
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-6">
        <AdSlot placement="home-mid" locale={locale} dict={dict} />
      </div>

      {/* Section E: Interactive 01–05 Laboratory Disciplines Explorer */}
      <CategoriesLedgerSection locale={locale} dict={dict} disciplines={disciplines} />

      {/* Section F: Quick-Launch Strip + Architectural Principles + Asymmetric Journal */}
      <WhyAndJournalSection
        locale={locale}
        dict={dict}
        popularTools={popularTools}
        latestPosts={latestPosts}
      />

      {/* Section G: Final Panoramic Architectural Horizon */}
      <FinalHorizonSection locale={locale} dict={dict} />
    </div>
  );
}
