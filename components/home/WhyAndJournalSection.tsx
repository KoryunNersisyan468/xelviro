import React from 'react';
import Link from 'next/link';
import { ArrowRight, Cpu, Globe2, Lock } from 'lucide-react';
import type { Locale } from '@/lib/i18n/config';
import type { Dictionary } from '@/lib/i18n/types';
import type { ToolDefinition } from '@/lib/tools/types';
import type { BlogArticle } from '@/lib/blog/posts';
import { ToolIcon } from '@/components/common/ToolIcon';
import { XelviroSquareCluster } from '@/components/brand/XelviroGeometry';

interface WhyAndJournalSectionProps {
  locale: Locale;
  dict: Dictionary;
  popularTools: ToolDefinition[];
  latestPosts: BlogArticle[];
}

export function WhyAndJournalSection({
  locale,
  dict,
  popularTools,
  latestPosts,
}: WhyAndJournalSectionProps) {
  const leadPost = latestPosts[0];
  const secondaryPosts = latestPosts.slice(1, 3);

  return (
    <>
      {/* Quick-Launch Architectural Matrix for Popular Tools */}
      <section className="border-t border-[var(--border-hairline)] bg-[var(--bg-surface)]">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
          <div className="mb-8 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="space-y-2 max-w-2xl">
              <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[var(--text-primary)] text-balance">
                {dict.home.popularTitle}
              </h2>
              <p className="text-sm sm:text-base text-[var(--text-secondary)]">
                {dict.home.popularSubtitle}
              </p>
            </div>
            <Link
              href={`/${locale}/explore`}
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#2166F5] dark:text-[#60A5FA] hover:underline whitespace-nowrap shrink-0"
            >
              <span>{dict.nav.explore}</span>
              <ArrowRight className="h-4 w-4 rtl:rotate-180" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-px overflow-hidden rounded-xl border border-[var(--border-hairline)] bg-[var(--border-hairline)]">
            {popularTools.map((tool) => (
              <Link
                key={tool.id}
                href={`/${locale}/tools/${tool.slug}`}
                className="group flex items-center justify-between gap-3 bg-[var(--bg-canvas)] px-4 py-4 hover:bg-[var(--bg-surface)] transition-colors"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <ToolIcon
                    name={tool.icon}
                    className="h-4 w-4 text-[#2166F5] dark:text-[#60A5FA] group-hover:text-[#FF941F] shrink-0 transition-colors"
                  />
                  <span className="text-sm font-semibold text-[var(--text-primary)] truncate">
                    {tool.name[locale]}
                  </span>
                </div>
                <ArrowRight className="h-3.5 w-3.5 text-[var(--text-muted)] group-hover:text-[#2166F5] shrink-0 rtl:rotate-180" />
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Section F Part 1: Why XELVIRO — Modular Architectural Split (How It Operates + Trust) */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 border-t border-[var(--border-hairline)]">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          {/* Left: Sequenced Execution Architecture */}
          <div className="lg:col-span-6 space-y-6">
            <div className="space-y-2">
              <div className="flex items-center gap-2.5">
                <XelviroSquareCluster accent="blue" />
                <span className="font-mono text-xs font-semibold uppercase tracking-wider text-[#2166F5] dark:text-[#60A5FA]">
                  {dict.brand.name}
                </span>
              </div>
              <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[var(--text-primary)] text-balance">
                {dict.home.howTitle}
              </h2>
              <p className="text-sm sm:text-base text-[var(--text-secondary)]">
                {dict.home.howSubtitle}
              </p>
            </div>

            <div className="space-y-4">
              {dict.home.howSteps.map((step, i) => (
                <div
                  key={step.index}
                  className="flex items-start gap-4 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5"
                >
                  <span
                    className={`inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-md font-mono text-xs font-bold tabular-nums ${
                      i === 0
                        ? 'bg-[#07182C] text-white dark:bg-[#2166F5]'
                        : i === 1
                        ? 'bg-[#2166F5] text-white'
                        : 'bg-[#FF941F] text-[#07182C]'
                    }`}
                  >
                    {step.index}
                  </span>
                  <div className="space-y-1.5">
                    <h3 className="font-display text-base font-bold text-[var(--text-primary)]">
                      {step.title}
                    </h3>
                    <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
                      {step.description}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Right: Dual-Theme Privacy & Isolation Monolith */}
          <div className="lg:col-span-6 rounded-2xl border border-[#2166F5]/20 dark:border-white/15 bg-[#F8FAFC] dark:bg-[#0B2038] p-6 sm:p-8 text-[var(--text-primary)] space-y-6">
            <div className="space-y-2 border-b border-[var(--border-hairline)] pb-5">
              <div className="flex items-center gap-2.5">
                <XelviroSquareCluster accent="dual" />
                <span className="font-mono text-xs font-semibold uppercase tracking-wider text-[#FF941F]">
                  {dict.brand.descriptor}
                </span>
              </div>
              <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[var(--text-primary)] text-balance">
                {dict.home.trustTitle}
              </h2>
              <p className="text-sm text-[var(--text-secondary)]">{dict.home.trustSubtitle}</p>
            </div>

            <div className="divide-y divide-[var(--border-hairline)]">
              {dict.home.trustPoints.map((pt, i) => {
                const Icon = i === 0 ? Cpu : i === 1 ? Lock : Globe2;
                return (
                  <div key={pt.title} className="flex items-start gap-4 py-4 first:pt-0 last:pb-0">
                    <div className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)]">
                      <Icon
                        className={`h-5 w-5 ${i === 1 ? 'text-[#FF941F]' : 'text-[#2166F5] dark:text-[#60A5FA]'}`}
                        aria-hidden="true"
                      />
                    </div>
                    <div className="space-y-1">
                      <h3 className="font-display text-base font-bold text-[var(--text-primary)]">{pt.title}</h3>
                      <p className="text-sm leading-relaxed text-[var(--text-secondary)]">{pt.description}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Section F Part 2: Asymmetric Editorial Laboratory Journal */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 border-t border-[var(--border-hairline)]">
        <div className="mb-8 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="space-y-2 max-w-2xl">
            <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[var(--text-primary)] text-balance">
              {dict.home.editorialTitle}
            </h2>
            <p className="text-sm sm:text-base text-[var(--text-secondary)]">
              {dict.home.editorialSubtitle}
            </p>
          </div>
          <Link
            href={`/${locale}/blog`}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#2166F5] dark:text-[#60A5FA] hover:underline whitespace-nowrap shrink-0"
          >
            <span>{dict.home.editorialCta}</span>
            <ArrowRight className="h-4 w-4 rtl:rotate-180" />
          </Link>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {leadPost ? (
            <Link
              href={`/${locale}/blog/${leadPost.slug}`}
              className="lg:col-span-7 group flex flex-col justify-between rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-7 sm:p-8 hover:border-[#2166F5] transition-colors"
            >
              <div className="space-y-4">
                <div className="flex flex-wrap items-center gap-2 text-xs text-[var(--text-muted)]">
                  <span className="font-semibold text-[#2166F5] dark:text-[#60A5FA]">
                    {leadPost.category[locale]}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono tabular-nums">{leadPost.publishedAt}</span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono tabular-nums">
                    {leadPost.readMinutes} {dict.blog.readTime}
                  </span>
                </div>
                <h3 className="font-display text-xl sm:text-2xl font-bold leading-snug text-[var(--text-primary)] group-hover:text-[#2166F5] dark:group-hover:text-[#60A5FA] transition-colors">
                  {leadPost.title[locale]}
                </h3>
                <p className="text-sm sm:text-base leading-relaxed text-[var(--text-secondary)]">
                  {leadPost.excerpt[locale]}
                </p>
              </div>
              <div className="mt-8 pt-4 border-t border-[var(--border-hairline)] inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--text-primary)] group-hover:text-[#FF941F]">
                <span>{dict.blog.readArticle}</span>
                <ArrowRight className="h-3.5 w-3.5 rtl:rotate-180" />
              </div>
            </Link>
          ) : null}

          <div className="lg:col-span-5 flex flex-col gap-5">
            {secondaryPosts.map((post) => (
              <Link
                key={post.id}
                href={`/${locale}/blog/${post.slug}`}
                className="group flex-1 flex flex-col justify-between rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-6 hover:border-[#2166F5] transition-colors"
              >
                <div className="space-y-2.5">
                  <div className="flex items-center gap-2 text-xs text-[var(--text-muted)]">
                    <span className="font-semibold text-[#FF941F]">{post.category[locale]}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono tabular-nums">{post.publishedAt}</span>
                  </div>
                  <h3 className="font-display text-lg font-bold leading-snug text-[var(--text-primary)] group-hover:text-[#2166F5] dark:group-hover:text-[#60A5FA] transition-colors">
                    {post.title[locale]}
                  </h3>
                  <p className="text-sm leading-relaxed text-[var(--text-secondary)] line-clamp-2">
                    {post.excerpt[locale]}
                  </p>
                </div>
                <div className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--text-primary)] group-hover:text-[#2166F5]">
                  <span>{dict.blog.readArticle}</span>
                  <ArrowRight className="h-3.5 w-3.5 rtl:rotate-180" />
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
