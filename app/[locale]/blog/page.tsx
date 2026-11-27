import React from 'react';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { ArrowRight } from 'lucide-react';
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
    pathWithoutLocale: '/blog',
    title: dict.blog.title,
    description: dict.blog.subtitle,
  });
}

export default async function BlogIndexPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale: rawLocale } = await params;
  if (!isValidLocale(rawLocale)) notFound();
  const locale = rawLocale as Locale;
  const dict = getDictionary(locale);
  const store = await readStore();
  const posts = store.blogPosts.filter((p) => p.published);
  const baseUrl = getBaseUrl();

  const pageSchema = buildWebPageJsonLd({
    url: `${baseUrl}/${locale}/blog`,
    name: dict.blog.title,
    description: dict.blog.subtitle,
    locale,
  });
  const breadcrumbSchema = buildBreadcrumbJsonLd([
    { name: dict.seo.breadcrumbsHome, url: `${baseUrl}/${locale}` },
    { name: dict.blog.title, url: `${baseUrl}/${locale}/blog` },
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
          { label: dict.blog.title },
        ]}
      />
      <div className="max-w-2xl space-y-2">
        <h1 className="text-3xl font-bold tracking-tight text-[var(--text-primary)]">{dict.blog.title}</h1>
        <p className="text-base text-[var(--text-secondary)]">{dict.blog.subtitle}</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {posts.map((post) => (
          <Link
            key={post.id}
            href={`/${locale}/blog/${post.slug}`}
            className="group flex flex-col justify-between rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-6 hover:border-[var(--text-primary)] transition-colors"
          >
            <div className="space-y-3">
              <div className="flex items-center gap-2 text-xs text-[var(--text-muted)]">
                <span>{post.category[locale]}</span>
                <span aria-hidden="true">·</span>
                <span className="font-mono tabular-nums">{post.publishedAt}</span>
                <span aria-hidden="true">·</span>
                <span className="font-mono tabular-nums">
                  {post.readMinutes} {dict.blog.readTime}
                </span>
              </div>
              <h2 className="text-lg font-semibold leading-snug text-[var(--text-primary)] group-hover:text-[var(--accent-primary)] transition-colors">
                {post.title[locale]}
              </h2>
              <p className="text-sm leading-relaxed text-[var(--text-secondary)]">{post.excerpt[locale]}</p>
            </div>
            <div className="mt-5 inline-flex items-center gap-1 text-xs font-semibold text-[var(--accent-primary)]">
              <span>{dict.blog.readArticle}</span>
              <ArrowRight className="h-3.5 w-3.5 rtl:rotate-180" />
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
