import React from 'react';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { isValidLocale, type Locale } from '@/lib/i18n/config';
import { getDictionary } from '@/lib/i18n';
import {
  buildArticleJsonLd,
  buildBreadcrumbJsonLd,
  buildPageMetadata,
  getBaseUrl,
} from '@/lib/seo/metadata';
import { readStore } from '@/lib/server/store';
import { getToolBySlug } from '@/lib/tools/registry';
import { Breadcrumbs } from '@/components/common/Breadcrumbs';
import { AdSlot } from '@/components/ads/AdSlot';

export const dynamic = 'force-dynamic';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}): Promise<Metadata> {
  const { locale, slug } = await params;
  if (!isValidLocale(locale)) return {};
  const store = await readStore();
  const post = store.blogPosts.find((p) => p.slug === slug && p.published);
  if (!post) return {};
  return buildPageMetadata({
    locale,
    pathWithoutLocale: `/blog/${slug}`,
    title: post.title[locale],
    description: post.excerpt[locale],
    type: 'article',
    publishedTime: post.publishedAt,
  });
}

export default async function BlogArticlePage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale: rawLocale, slug } = await params;
  if (!isValidLocale(rawLocale)) notFound();
  const locale = rawLocale as Locale;
  const dict = getDictionary(locale);
  const store = await readStore();
  const post = store.blogPosts.find((p) => p.slug === slug && p.published);
  if (!post) notFound();

  const relatedTools = post.relatedToolSlugs
    .map((s) => getToolBySlug(s))
    .filter((t): t is NonNullable<typeof t> => Boolean(t));

  const baseUrl = getBaseUrl();
  const articleUrl = `${baseUrl}/${locale}/blog/${slug}`;
  const articleSchema = buildArticleJsonLd({
    url: articleUrl,
    headline: post.title[locale],
    description: post.excerpt[locale],
    datePublished: post.publishedAt,
    locale,
    baseUrl,
  });
  const breadcrumbSchema = buildBreadcrumbJsonLd([
    { name: dict.seo.breadcrumbsHome, url: `${baseUrl}/${locale}` },
    { name: dict.blog.title, url: `${baseUrl}/${locale}/blog` },
    { name: post.title[locale], url: articleUrl },
  ]);

  return (
    <article className="mx-auto max-w-3xl px-4 py-10 sm:px-6 lg:px-8 space-y-8">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(articleSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />

      <Breadcrumbs
        items={[
          { label: dict.seo.breadcrumbsHome, href: `/${locale}` },
          { label: dict.blog.title, href: `/${locale}/blog` },
          { label: post.title[locale] },
        ]}
      />

      <div className="space-y-4">
        <Link
          href={`/${locale}/blog`}
          className="inline-flex items-center gap-1.5 text-xs text-[var(--text-muted)] hover:text-[var(--text-primary)]"
        >
          <ArrowLeft className="h-3.5 w-3.5 rtl:rotate-180" />
          <span>{dict.blog.backToBlog}</span>
        </Link>

        <div className="flex items-center gap-2 text-xs text-[var(--text-muted)]">
          <span>{post.category[locale]}</span>
          <span aria-hidden="true">·</span>
          <span className="font-mono tabular-nums">{post.publishedAt}</span>
          <span aria-hidden="true">·</span>
          <span className="font-mono tabular-nums">
            {post.readMinutes} {dict.blog.readTime}
          </span>
        </div>

        <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-[var(--text-primary)] leading-tight text-balance">
          {post.title[locale]}
        </h1>

        <p className="text-lg text-[var(--text-secondary)] leading-relaxed">{post.excerpt[locale]}</p>
      </div>

      <div className="border-t border-[var(--border-hairline)] pt-8 space-y-5 text-base leading-relaxed text-[var(--text-primary)]">
        {post.body[locale].map((para, idx) => (
          <React.Fragment key={idx}>
            <p>{para}</p>
            {idx === 1 && post.body[locale].length >= 3 ? (
              <AdSlot placement="blog-in-article" locale={locale} dict={dict} />
            ) : null}
          </React.Fragment>
        ))}
      </div>

      <AdSlot placement="blog-footer" locale={locale} dict={dict} />

      {relatedTools.length > 0 ? (
        <section className="border-t border-[var(--border-hairline)] pt-8 space-y-4">
          <h2 className="text-base font-semibold text-[var(--text-primary)]">{dict.blog.relatedHeading}</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {relatedTools.map((tool) => (
              <Link
                key={tool.id}
                href={`/${locale}/tools/${tool.slug}`}
                className="flex items-center justify-between rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-4 py-3 text-sm font-medium hover:border-[var(--accent-primary)] transition-colors"
              >
                <span>{tool.name[locale]}</span>
                <ArrowRight className="h-4 w-4 text-[var(--accent-primary)] rtl:rotate-180" />
              </Link>
            ))}
          </div>
        </section>
      ) : null}
    </article>
  );
}
