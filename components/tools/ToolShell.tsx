'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { Bookmark, Check, Copy, Lock, ArrowLeft, BookOpen, ArrowRight } from 'lucide-react';
import type { Locale } from '@/lib/i18n/config';
import type { Dictionary } from '@/lib/i18n/types';
import type { ToolDefinition } from '@/lib/tools/types';
import type { ToolGuide } from '@/lib/tools/guides';
import type { BlogArticle } from '@/lib/blog/posts';
import { TOOL_CATEGORIES } from '@/lib/tools/categories';
import { useApp } from '@/components/providers/AppProviders';
import { ToolIcon } from '@/components/common/ToolIcon';
import { AdSlot } from '@/components/ads/AdSlot';

export function useCopyState() {
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const copy = async (text: string, key = 'default') => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      setTimeout(() => setCopiedKey((curr) => (curr === key ? null : curr)), 1500);
    } catch {
      // ignore clipboard errors
    }
  };
  return { copiedKey, copy };
}

export function CopyButton({
  value,
  label,
  copiedLabel,
}: {
  value: string;
  label: string;
  copiedLabel: string;
}) {
  const { copiedKey, copy } = useCopyState();
  const isCopied = copiedKey === 'btn';
  return (
    <button
      type="button"
      onClick={() => copy(value, 'btn')}
      disabled={!value}
      className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3 text-xs font-medium text-[var(--text-primary)] hover:border-[var(--border-strong)] disabled:opacity-40 transition-colors whitespace-nowrap"
    >
      {isCopied ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5" />}
      <span>{isCopied ? copiedLabel : label}</span>
    </button>
  );
}

interface ToolShellProps {
  tool: ToolDefinition;
  locale: Locale;
  dict: Dictionary;
  relatedTools: ToolDefinition[];
  guide?: ToolGuide;
  relatedArticles?: BlogArticle[];
  children: React.ReactNode;
}

export function ToolShell({
  tool,
  locale,
  dict,
  relatedTools,
  guide,
  relatedArticles = [],
  children,
}: ToolShellProps) {
  const { user, savedTools, toggleSaveTool, recordUsage } = useApp();
  const [savePrompt, setSavePrompt] = useState<string | null>(null);
  const category = TOOL_CATEGORIES.find((c) => c.id === tool.category);
  const isSaved = savedTools.includes(tool.slug);

  useEffect(() => {
    recordUsage(tool.slug, locale);
  }, [tool.slug, locale, recordUsage]);

  const handleSave = async () => {
    if (!user) {
      setSavePrompt(dict.auth.loginSubtitle);
      return;
    }
    setSavePrompt(null);
    await toggleSaveTool(tool.slug, locale);
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 space-y-8">
      {/* Breadcrumb & Header */}
      <div className="space-y-4">
        <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-2 text-xs text-[var(--text-muted)]">
          <Link href={`/${locale}/tools`} className="inline-flex items-center gap-1 hover:text-[var(--text-primary)]">
            <ArrowLeft className="h-3.5 w-3.5 rtl:rotate-180" />
            <span>{dict.toolsPage.backToAll}</span>
          </Link>
          <span aria-hidden="true">/</span>
          {category ? (
            <>
              <Link href={`/${locale}/categories/${category.slug}`} className="hover:text-[var(--text-primary)]">
                {category.name[locale]}
              </Link>
              <span aria-hidden="true">/</span>
            </>
          ) : null}
          <span className="text-[var(--text-primary)] font-medium">{tool.name[locale]}</span>
        </nav>

        <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
          <div className="space-y-2 max-w-2xl">
            <div className="flex items-center gap-2.5">
              <ToolIcon name={tool.icon} className="h-5 w-5 text-[var(--accent-primary)]" />
              <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[var(--text-primary)]">
                {tool.name[locale]}
              </h1>
            </div>
            <p className="text-sm sm:text-base text-[var(--text-secondary)]">
              {tool.description[locale]}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={handleSave}
              className={`inline-flex h-10 items-center gap-2 rounded-lg border px-4 text-xs font-semibold transition-colors whitespace-nowrap ${
                isSaved
                  ? 'border-[var(--accent-primary)] bg-[var(--accent-primary)] text-white'
                  : 'border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--text-primary)] hover:border-[var(--border-strong)]'
              }`}
            >
              <Bookmark className="h-3.5 w-3.5" />
              <span>{isSaved ? dict.toolsPage.savedTool : dict.toolsPage.saveTool}</span>
            </button>
          </div>
        </div>

        {savePrompt ? (
          <div className="rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-4 py-2.5 text-xs text-[var(--text-secondary)] flex items-center justify-between gap-3">
            <span>{savePrompt}</span>
            <Link href={`/${locale}/login`} className="font-semibold text-[var(--accent-primary)] hover:underline whitespace-nowrap">
              {dict.nav.login}
            </Link>
          </div>
        ) : null}
      </div>

      {/* Main Workbench */}
      <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4 sm:p-6">
        {children}
      </div>

      {/* Privacy Notice */}
      <div className="flex items-center gap-2 text-xs text-[var(--text-muted)]">
        <Lock className="h-3.5 w-3.5 shrink-0" />
        <span>{dict.toolActions.localPrivacyNote}</span>
      </div>

      {/* Responsible non-intrusive ad slot separated from workbench & privacy notice */}
      <AdSlot placement="tool-below-output" locale={locale} dict={dict} />

      {/* Editorial Tool Guide: Explanation, Usage Steps, Worked Example, FAQs */}
      {guide ? (
        <section className="pt-8 border-t border-[var(--border-hairline)] space-y-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-7 space-y-6">
              <div className="space-y-2">
                <h2 className="text-lg font-semibold text-[var(--text-primary)]">
                  {dict.toolGuide.whatItDoes}
                </h2>
                <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
                  {guide.explanation[locale]}
                </p>
              </div>

              <div className="space-y-2">
                <h2 className="text-lg font-semibold text-[var(--text-primary)]">
                  {dict.seo.keyCapabilitiesHeading}
                </h2>
                <ul className="space-y-2 text-sm text-[var(--text-secondary)]">
                  {dict.seo.toolCapabilities[tool.category].map((feat) => (
                    <li key={feat} className="flex items-start gap-2.5">
                      <Check className="h-4 w-4 text-[var(--accent-primary)] shrink-0 mt-0.5" />
                      <span className="leading-relaxed">{feat}</span>
                    </li>
                  ))}
                </ul>
                <div className="flex flex-wrap items-center gap-4 pt-2 text-xs font-medium">
                  {category ? (
                    <Link
                      href={`/${locale}/categories/${category.slug}`}
                      className="text-[var(--accent-primary)] hover:underline"
                    >
                      {dict.seo.browseCategoryLabel} →
                    </Link>
                  ) : null}
                  <Link
                    href={`/${locale}/explore`}
                    className="text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:underline"
                  >
                    {dict.seo.browseExploreLabel}
                  </Link>
                </div>
              </div>

              <div className="space-y-3">
                <h2 className="text-lg font-semibold text-[var(--text-primary)]">
                  {dict.toolGuide.howToUse}
                </h2>
                <ol className="space-y-2 text-sm text-[var(--text-secondary)]">
                  {guide.howToSteps[locale].map((step, idx) => (
                    <li key={idx} className="flex items-start gap-3">
                      <span className="font-mono text-xs font-semibold tabular-nums text-[var(--accent-primary)] pt-0.5 shrink-0">
                        {String(idx + 1).padStart(2, '0')}.
                      </span>
                      <span className="leading-relaxed">{step}</span>
                    </li>
                  ))}
                </ol>
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 space-y-4">
                <h2 className="text-base font-semibold text-[var(--text-primary)]">
                  {dict.toolGuide.workedExample}
                </h2>

                <div className="space-y-1.5">
                  <p className="text-[11px] font-mono uppercase tracking-wider text-[var(--text-muted)]">
                    {dict.toolGuide.sampleInputLabel}
                  </p>
                  <pre dir="auto" className="overflow-x-auto rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-3 font-mono text-xs text-[var(--text-primary)] whitespace-pre-wrap break-all">
                    {guide.example.input[locale]}
                  </pre>
                </div>

                <div className="space-y-1.5">
                  <p className="text-[11px] font-mono uppercase tracking-wider text-[var(--text-muted)]">
                    {dict.toolGuide.sampleOutputLabel}
                  </p>
                  <pre dir="auto" className="overflow-x-auto rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-3 font-mono text-xs text-[var(--text-primary)] whitespace-pre-wrap break-all">
                    {guide.example.output[locale]}
                  </pre>
                </div>

                <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
                  {guide.example.note[locale]}
                </p>
              </div>
            </div>
          </div>

          {guide.faqs.length > 0 ? (
            <div className="space-y-4 pt-4 border-t border-[var(--border-hairline)]">
              <h2 className="text-lg font-semibold text-[var(--text-primary)]">
                {dict.toolGuide.faqHeading}
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {guide.faqs.map((faq, idx) => (
                  <article
                    key={idx}
                    className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 space-y-2"
                  >
                    <h3 className="text-sm font-semibold text-[var(--text-primary)]">
                      {faq.question[locale]}
                    </h3>
                    <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
                      {faq.answer[locale]}
                    </p>
                  </article>
                ))}
              </div>
            </div>
          ) : null}

          {relatedArticles.length > 0 ? (
            <div className="space-y-3 pt-4 border-t border-[var(--border-hairline)]">
              <h2 className="text-base font-semibold text-[var(--text-primary)] flex items-center gap-2">
                <BookOpen className="h-4 w-4 text-[var(--accent-secondary)]" />
                <span>{dict.toolGuide.relatedGuides}</span>
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {relatedArticles.map((art) => (
                  <Link
                    key={art.id}
                    href={`/${locale}/blog/${art.slug}`}
                    className="flex items-center justify-between gap-3 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-4 py-3 text-sm font-medium hover:border-[var(--accent-secondary)] transition-colors"
                  >
                    <span className="truncate text-[var(--text-primary)]">{art.title[locale]}</span>
                    <ArrowRight className="h-4 w-4 text-[var(--accent-secondary)] shrink-0 rtl:rotate-180" />
                  </Link>
                ))}
              </div>
            </div>
          ) : null}
        </section>
      ) : null}

      {/* Related Instruments */}
      {relatedTools.length > 0 ? (
        <section className="pt-6 border-t border-[var(--border-hairline)] space-y-4">
          <h2 className="text-lg font-semibold text-[var(--text-primary)]">
            {dict.toolsPage.relatedTools}
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {relatedTools.map((rel) => (
              <Link
                key={rel.id}
                href={`/${locale}/tools/${rel.slug}`}
                className="rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4 hover:border-[var(--accent-primary)] transition-colors space-y-1"
              >
                <div className="flex items-center gap-2">
                  <ToolIcon name={rel.icon} className="h-4 w-4 text-[var(--accent-primary)]" />
                  <span className="text-sm font-semibold text-[var(--text-primary)]">{rel.name[locale]}</span>
                </div>
                <p className="text-xs text-[var(--text-secondary)] line-clamp-2">{rel.description[locale]}</p>
              </Link>
            ))}
          </div>
        </section>
      ) : null}
    </div>
  );
}
