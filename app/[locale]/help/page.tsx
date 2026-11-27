import React from 'react';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { ArrowRight, BookOpen, HelpCircle, Wrench } from 'lucide-react';
import { isValidLocale, type Locale } from '@/lib/i18n/config';
import { getDictionary } from '@/lib/i18n';
import { TOOL_CATEGORIES } from '@/lib/tools/categories';
import { INITIAL_BLOG_ARTICLES } from '@/lib/blog/posts';
import {
  buildBreadcrumbJsonLd,
  buildFaqJsonLd,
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
    pathWithoutLocale: '/help',
    title: dict.staticPages.helpTitle,
    description: dict.staticPages.helpSubtitle,
  });
}

export default async function HelpPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale: rawLocale } = await params;
  if (!isValidLocale(rawLocale)) notFound();
  const locale = rawLocale as Locale;
  const dict = getDictionary(locale);
  const baseUrl = getBaseUrl();

  const faqSchema = buildFaqJsonLd(
    dict.staticPages.helpFaqs.map((item) => ({ question: item.q, answer: item.a }))
  );
  const pageSchema = buildWebPageJsonLd({
    url: `${baseUrl}/${locale}/help`,
    name: dict.staticPages.helpTitle,
    description: dict.staticPages.helpSubtitle,
    locale,
  });
  const breadcrumbSchema = buildBreadcrumbJsonLd([
    { name: dict.seo.breadcrumbsHome, url: `${baseUrl}/${locale}` },
    { name: dict.staticPages.helpTitle, url: `${baseUrl}/${locale}/help` },
  ]);

  const tutorials = INITIAL_BLOG_ARTICLES.filter((a) => a.published).slice(0, 6);

  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8 space-y-12">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
      />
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
          { label: dict.staticPages.helpTitle },
        ]}
      />

      <div className="space-y-3 border-b border-[var(--border-hairline)] pb-8">
        <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-[var(--accent-primary)]">
          <HelpCircle className="h-4 w-4" />
          <span>{dict.brand.name}</span>
        </div>
        <h1 className="text-3xl font-bold tracking-tight text-[var(--text-primary)]">
          {dict.staticPages.helpTitle}
        </h1>
        <p className="max-w-2xl text-base text-[var(--text-secondary)]">
          {dict.staticPages.helpSubtitle}
        </p>
      </div>

      {/* Categories directory */}
      <section className="space-y-4">
        <div className="flex items-center justify-between gap-4">
          <h2 className="text-xl font-semibold text-[var(--text-primary)] flex items-center gap-2">
            <Wrench className="h-4 w-4 text-[var(--accent-primary)]" />
            <span>{dict.staticPages.helpCategoriesHeading}</span>
          </h2>
          <Link
            href={`/${locale}/tools`}
            className="text-xs font-semibold text-[var(--accent-primary)] hover:underline whitespace-nowrap"
          >
            {dict.home.ctaExploreTools}
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {TOOL_CATEGORIES.map((cat) => (
            <Link
              key={cat.id}
              href={`/${locale}/categories/${cat.slug}`}
              className="group rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 hover:border-[var(--border-strong)] transition-colors flex flex-col justify-between gap-3"
            >
              <div className="space-y-1.5">
                <h3 className="text-sm font-semibold text-[var(--text-primary)] group-hover:text-[var(--accent-primary)] transition-colors">
                  {cat.name[locale]}
                </h3>
                <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
                  {cat.description[locale]}
                </p>
              </div>
              <span className="inline-flex items-center gap-1 text-xs font-medium text-[var(--text-muted)] group-hover:text-[var(--text-primary)]">
                <span>{dict.nav.tools}</span>
                <ArrowRight className="h-3.5 w-3.5 rtl:rotate-180" />
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* Frequently Asked Questions */}
      <section className="space-y-4 border-t border-[var(--border-hairline)] pt-8">
        <h2 className="text-xl font-semibold text-[var(--text-primary)]">
          {dict.staticPages.helpFaqHeading}
        </h2>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {dict.staticPages.helpFaqs.map((faq) => (
            <article
              key={faq.q}
              className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 space-y-2"
            >
              <h3 className="text-sm font-semibold text-[var(--text-primary)]">{faq.q}</h3>
              <p className="text-xs leading-relaxed text-[var(--text-secondary)]">{faq.a}</p>
            </article>
          ))}
        </div>
      </section>

      {/* Practical tutorials */}
      <section className="space-y-4 border-t border-[var(--border-hairline)] pt-8">
        <div className="flex items-center justify-between gap-4">
          <h2 className="text-xl font-semibold text-[var(--text-primary)] flex items-center gap-2">
            <BookOpen className="h-4 w-4 text-[var(--accent-secondary)]" />
            <span>{dict.nav.blog}</span>
          </h2>
          <Link
            href={`/${locale}/blog`}
            className="text-xs font-semibold text-[var(--accent-primary)] hover:underline whitespace-nowrap"
          >
            {dict.blog.title}
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {tutorials.map((post) => (
            <Link
              key={post.id}
              href={`/${locale}/blog/${post.slug}`}
              className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4 hover:border-[var(--border-strong)] transition-colors space-y-2"
            >
              <p className="text-[11px] font-mono text-[var(--text-muted)]">
                {post.category[locale]} · {post.readMinutes} {dict.blog.readTime}
              </p>
              <h3 className="text-sm font-semibold text-[var(--text-primary)] leading-snug">
                {post.title[locale]}
              </h3>
              <p className="text-xs text-[var(--text-secondary)] line-clamp-2">
                {post.excerpt[locale]}
              </p>
            </Link>
          ))}
        </div>
      </section>

      {/* Legal & Privacy cross-links */}
      <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface-muted)] p-5 flex flex-wrap items-center justify-between gap-4 text-xs">
        <div className="flex flex-wrap gap-4 font-medium text-[var(--text-secondary)]">
          <Link href={`/${locale}/privacy-policy`} className="underline hover:text-[var(--text-primary)]">
            {dict.staticPages.privacyTitle}
          </Link>
          <Link href={`/${locale}/terms-of-service`} className="underline hover:text-[var(--text-primary)]">
            {dict.staticPages.termsTitle}
          </Link>
          <Link href={`/${locale}/cookie-policy`} className="underline hover:text-[var(--text-primary)]">
            {dict.staticPages.cookiePolicyTitle}
          </Link>
          <Link href={`/${locale}/cookie-settings`} className="underline hover:text-[var(--text-primary)]">
            {dict.staticPages.cookieSettingsTitle}
          </Link>
          <Link href={`/${locale}/disclaimer`} className="underline hover:text-[var(--text-primary)]">
            {dict.staticPages.disclaimerTitle}
          </Link>
        </div>
        <Link
          href={`/${locale}/contact`}
          className="font-semibold text-[var(--accent-primary)] hover:underline whitespace-nowrap"
        >
          {dict.nav.contact}
        </Link>
      </div>
    </div>
  );
}
