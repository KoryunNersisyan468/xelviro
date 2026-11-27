'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, Search } from 'lucide-react';
import type { Locale } from '@/lib/i18n/config';
import type { Dictionary } from '@/lib/i18n/types';
import { TOOL_REGISTRY } from '@/lib/tools/registry';
import { TOOL_CATEGORIES } from '@/lib/tools/categories';
import { ToolIcon } from '@/components/common/ToolIcon';

interface UniversalSearchSectionProps {
  locale: Locale;
  dict: Dictionary;
}

export function UniversalSearchSection({ locale, dict }: UniversalSearchSectionProps) {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<string>('all');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return TOOL_REGISTRY.filter((tool) => {
      if (category !== 'all' && tool.category !== category) return false;
      if (!q) return true;
      return (
        tool.name[locale].toLowerCase().includes(q) ||
        tool.description[locale].toLowerCase().includes(q) ||
        tool.keywords[locale].some((k) => k.toLowerCase().includes(q)) ||
        tool.slug.includes(q)
      );
    });
  }, [query, category, locale]);

  const visible = filtered.slice(0, 9);

  return (
    <section className="border-t border-[var(--border-hairline)] bg-[var(--bg-surface)]">
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-8">
          <div className="space-y-2 max-w-2xl">
            <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[var(--text-primary)] text-balance">
              {dict.home.searchHeading}
            </h2>
            <p className="text-sm sm:text-base text-[var(--text-secondary)]">
              {dict.home.searchSubheading}
            </p>
          </div>
          <div className="font-mono text-xs font-semibold tabular-nums text-[#2166F5] dark:text-[#60A5FA]">
            {dict.home.searchResultsCount.replace('{count}', String(filtered.length))}
          </div>
        </div>

        <div className="flex flex-col md:flex-row gap-3 mb-6">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute start-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[var(--text-muted)]" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={dict.nav.searchPlaceholder}
              aria-label={dict.nav.openSearch}
              className="h-11 w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] ps-10 pe-4 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[#2166F5] focus:outline-none"
            />
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 md:pb-0">
            <button
              type="button"
              onClick={() => setCategory('all')}
              className={`h-11 px-3.5 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 border transition-colors ${
                category === 'all'
                  ? 'border-[#07182C] bg-[#07182C] text-white dark:border-[#2166F5] dark:bg-[#2166F5]'
                  : 'border-[var(--border-hairline)] bg-[var(--bg-canvas)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--border-strong)]'
              }`}
            >
              {dict.toolsPage.allCategories}
            </button>
            {TOOL_CATEGORIES.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => setCategory(cat.id)}
                className={`h-11 px-3.5 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 border transition-colors ${
                  category === cat.id
                    ? 'border-[#07182C] bg-[#07182C] text-white dark:border-[#2166F5] dark:bg-[#2166F5]'
                    : 'border-[var(--border-hairline)] bg-[var(--bg-canvas)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--border-strong)]'
                }`}
              >
                {cat.name[locale]}
              </button>
            ))}
          </div>
        </div>

        {visible.length === 0 ? (
          <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-10 text-center text-sm text-[var(--text-secondary)]">
            {dict.home.noToolsFound}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-px overflow-hidden rounded-xl border border-[var(--border-hairline)] bg-[var(--border-hairline)]">
            {visible.map((tool) => {
              const cat = TOOL_CATEGORIES.find((c) => c.id === tool.category);
              return (
                <Link
                  key={tool.id}
                  href={`/${locale}/tools/${tool.slug}`}
                  className="group flex flex-col justify-between bg-[var(--bg-surface)] p-5 hover:bg-[var(--bg-canvas)] transition-colors"
                >
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-medium text-[var(--text-muted)]">
                        {cat?.name[locale]}
                      </span>
                      <ToolIcon
                        name={tool.icon}
                        className="h-4 w-4 text-[var(--text-muted)] group-hover:text-[#2166F5] transition-colors"
                      />
                    </div>
                    <h3 className="font-display text-base font-bold text-[var(--text-primary)] group-hover:text-[#2166F5] dark:group-hover:text-[#60A5FA] transition-colors">
                      {tool.name[locale]}
                    </h3>
                    <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
                      {tool.description[locale]}
                    </p>
                  </div>
                  <div className="mt-4 pt-3 border-t border-[var(--border-hairline)] flex items-center justify-between text-xs font-semibold text-[var(--text-secondary)] group-hover:text-[#FF941F]">
                    <span>{dict.toolsPage.openInstrument}</span>
                    <ArrowRight className="h-3.5 w-3.5 rtl:rotate-180" />
                  </div>
                </Link>
              );
            })}
          </div>
        )}

        <div className="mt-6 flex justify-end">
          <Link
            href={`/${locale}/tools`}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#2166F5] dark:text-[#60A5FA] hover:underline"
          >
            <span>{dict.home.finalPrimaryCta}</span>
            <ArrowRight className="h-4 w-4 rtl:rotate-180" />
          </Link>
        </div>
      </div>
    </section>
  );
}
