'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, Bookmark, Search } from 'lucide-react';
import type { Locale } from '@/lib/i18n/config';
import type { Dictionary } from '@/lib/i18n/types';
import { TOOL_REGISTRY } from '@/lib/tools/registry';
import { TOOL_CATEGORIES } from '@/lib/tools/categories';
import { ToolIcon } from '@/components/common/ToolIcon';
import { useApp } from '@/components/providers/AppProviders';

interface ToolsCatalogClientProps {
  locale: Locale;
  dict: Dictionary;
  disabledSlugs: string[];
}

export function ToolsCatalogClient({ locale, dict, disabledSlugs }: ToolsCatalogClientProps) {
  const { savedTools, user } = useApp();
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<string>('all');
  const [savedOnly, setSavedOnly] = useState(false);

  const disabledSet = useMemo(() => new Set(disabledSlugs), [disabledSlugs]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return TOOL_REGISTRY.filter((t) => {
      if (disabledSet.has(t.slug)) return false;
      if (savedOnly && !savedTools.includes(t.slug)) return false;
      if (category !== 'all' && t.category !== category) return false;
      if (!q) return true;
      return (
        t.name[locale].toLowerCase().includes(q) ||
        t.description[locale].toLowerCase().includes(q) ||
        t.keywords[locale].some((k) => k.toLowerCase().includes(q)) ||
        t.slug.includes(q)
      );
    });
  }, [query, category, savedOnly, savedTools, locale, disabledSet]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col lg:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute start-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[var(--text-muted)]" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={dict.nav.searchPlaceholder}
            aria-label={dict.nav.openSearch}
            className="h-11 w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] ps-10 pe-4 text-sm"
          />
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 lg:pb-0">
          <button
            type="button"
            onClick={() => setCategory('all')}
            className={`h-11 px-3.5 rounded-lg border text-xs font-medium whitespace-nowrap shrink-0 ${
              category === 'all'
                ? 'border-[var(--text-primary)] bg-[var(--text-primary)] text-[var(--bg-canvas)]'
                : 'border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--text-secondary)]'
            }`}
          >
            {dict.toolsPage.allCategories}
          </button>
          {TOOL_CATEGORIES.map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => setCategory(c.id)}
              className={`h-11 px-3.5 rounded-lg border text-xs font-medium whitespace-nowrap shrink-0 ${
                category === c.id
                  ? 'border-[var(--text-primary)] bg-[var(--text-primary)] text-[var(--bg-canvas)]'
                  : 'border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--text-secondary)]'
              }`}
            >
              {c.name[locale]}
            </button>
          ))}
          {user ? (
            <button
              type="button"
              onClick={() => setSavedOnly((v) => !v)}
              className={`inline-flex h-11 items-center gap-1.5 px-3.5 rounded-lg border text-xs font-medium whitespace-nowrap shrink-0 ${
                savedOnly
                  ? 'border-[var(--accent-primary)] bg-[var(--accent-primary)] text-white'
                  : 'border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--text-secondary)]'
              }`}
            >
              <Bookmark className="h-3.5 w-3.5" />
              <span>{dict.toolsPage.savedOnly}</span>
            </button>
          ) : null}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-10 text-center text-sm text-[var(--text-secondary)]">
          {dict.home.noToolsFound}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((tool) => {
            const cat = TOOL_CATEGORIES.find((c) => c.id === tool.category);
            return (
              <Link
                key={tool.id}
                href={`/${locale}/tools/${tool.slug}`}
                className="group flex flex-col justify-between rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 hover:border-[var(--accent-primary)] transition-colors"
              >
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between gap-2 text-xs text-[var(--text-muted)]">
                    <span>{cat?.name[locale]}</span>
                    <ToolIcon name={tool.icon} className="h-4 w-4 group-hover:text-[var(--accent-primary)]" />
                  </div>
                  <h2 className="text-base font-semibold text-[var(--text-primary)]">{tool.name[locale]}</h2>
                  <p className="text-sm leading-relaxed text-[var(--text-secondary)]">{tool.description[locale]}</p>
                </div>
                <div className="mt-4 pt-3 border-t border-[var(--border-hairline)] flex items-center justify-between text-xs font-medium text-[var(--text-secondary)] group-hover:text-[var(--accent-primary)]">
                  <span>{dict.toolsPage.localExecutionLabel}</span>
                  <ArrowRight className="h-3.5 w-3.5 rtl:rotate-180" />
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
