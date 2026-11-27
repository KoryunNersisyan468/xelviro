import React from 'react';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { isValidLocale, type Locale } from '@/lib/i18n/config';
import { getDictionary } from '@/lib/i18n';
import { TOOL_CATEGORIES } from '@/lib/tools/categories';
import { getToolBySlug, getToolsByCategory } from '@/lib/tools/registry';
import { getToolGuide } from '@/lib/tools/guides';
import {
  buildBreadcrumbJsonLd,
  buildFaqJsonLd,
  buildPageMetadata,
  buildSoftwareApplicationJsonLd,
  getBaseUrl,
} from '@/lib/seo/metadata';
import { readStore } from '@/lib/server/store';
import { ToolShell } from '@/components/tools/ToolShell';
import { ToolRenderer } from '@/components/tools/ToolRenderer';
import type { BlogArticle } from '@/lib/blog/posts';

export const dynamic = 'force-dynamic';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}): Promise<Metadata> {
  const { locale, slug } = await params;
  if (!isValidLocale(locale)) return {};
  const tool = getToolBySlug(slug);
  if (!tool) return {};
  const guide = getToolGuide(slug);
  const title = guide?.seoTitle[locale] ?? tool.name[locale];
  const description = guide?.seoDescription[locale] ?? tool.description[locale];

  return buildPageMetadata({
    locale,
    pathWithoutLocale: `/tools/${slug}`,
    title,
    description,
  });
}

export default async function SingleToolPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale: rawLocale, slug } = await params;
  if (!isValidLocale(rawLocale)) notFound();
  const locale = rawLocale as Locale;
  const tool = getToolBySlug(slug);
  if (!tool) notFound();

  const store = await readStore();
  if (store.toolConfigs[slug] && !store.toolConfigs[slug].enabled) {
    notFound();
  }

  const dict = getDictionary(locale);
  const guide = getToolGuide(slug);
  const category = TOOL_CATEGORIES.find((c) => c.id === tool.category);
  const related = getToolsByCategory(tool.category)
    .filter((t) => t.slug !== tool.slug)
    .slice(0, 4);

  const relatedArticles = (guide?.relatedBlogSlugs ?? [])
    .map((s) => store.blogPosts.find((b) => b.slug === s && b.published))
    .filter((b): b is BlogArticle => Boolean(b));

  const baseUrl = getBaseUrl();
  const toolUrl = `${baseUrl}/${locale}/tools/${slug}`;

  const appSchema = buildSoftwareApplicationJsonLd({
    name: tool.name[locale],
    description: guide?.seoDescription[locale] ?? tool.description[locale],
    url: toolUrl,
    locale,
    applicationCategory: 'UtilitiesApplication',
  });

  const breadcrumbNodes = [
    { name: dict.seo.breadcrumbsHome, url: `${baseUrl}/${locale}` },
    { name: dict.toolsPage.title, url: `${baseUrl}/${locale}/tools` },
    ...(category
      ? [{ name: category.name[locale], url: `${baseUrl}/${locale}/categories/${category.slug}` }]
      : []),
    { name: tool.name[locale], url: toolUrl },
  ];
  const breadcrumbSchema = buildBreadcrumbJsonLd(breadcrumbNodes);

  const faqSchema =
    guide && guide.faqs.length > 0
      ? buildFaqJsonLd(
          guide.faqs.map((faq) => ({
            question: faq.question[locale],
            answer: faq.answer[locale],
          }))
        )
      : null;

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
      {faqSchema ? (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
        />
      ) : null}
      <ToolShell
        tool={tool}
        locale={locale}
        dict={dict}
        relatedTools={related}
        guide={guide}
        relatedArticles={relatedArticles}
      >
        <ToolRenderer tool={tool} dict={dict} />
      </ToolShell>
    </>
  );
}
