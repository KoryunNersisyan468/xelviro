'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import type { Locale } from '@/lib/i18n/config';
import type { Dictionary } from '@/lib/i18n/types';
import { ToolIcon } from '@/components/common/ToolIcon';
import { XelviroCrosshairFrame } from '@/components/brand/XelviroGeometry';

export interface DisciplineItem {
  id: string;
  slug: string;
  icon: string;
  name: string;
  description: string;
  tools: Array<{
    id: string;
    slug: string;
    icon: string;
    name: string;
    description: string;
  }>;
}

interface CategoriesLedgerSectionProps {
  locale: Locale;
  dict: Dictionary;
  disciplines: DisciplineItem[];
}

export function CategoriesLedgerSection({
  locale,
  dict,
  disciplines,
}: CategoriesLedgerSectionProps) {
  const [activeId, setActiveId] = useState<string>(disciplines[0]?.id ?? 'developer');
  const active = disciplines.find((d) => d.id === activeId) ?? disciplines[0];

  if (!active) return null;

  return (
    <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
      <div className="mb-10 max-w-2xl space-y-2">
        <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[var(--text-primary)] text-balance">
          {dict.home.categoriesTitle}
        </h2>
        <p className="text-sm sm:text-base text-[var(--text-secondary)]">
          {dict.home.categoriesSubtitle}
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Numbered Interactive Architectural Discipline Ledger */}
        <div className="lg:col-span-6 divide-y divide-[var(--border-hairline)] rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] overflow-hidden">
          {disciplines.map((cat, idx) => {
            const isActive = cat.id === active.id;
            return (
              <div
                key={cat.id}
                onMouseEnter={() => setActiveId(cat.id)}
                className={`relative flex items-center justify-between gap-4 px-5 py-4 transition-colors ${
                  isActive
                    ? 'bg-[#EFF6FF] text-[#07182C] dark:bg-[#0E2744] dark:text-white'
                    : 'hover:bg-[var(--bg-surface-muted)]/60'
                }`}
              >
                {isActive ? (
                  <span
                    aria-hidden="true"
                    className="absolute inset-y-0 start-0 w-1 bg-[#FF941F]"
                  />
                ) : null}

                <button
                  type="button"
                  onClick={() => setActiveId(cat.id)}
                  className="flex flex-1 items-start sm:items-center gap-4 text-start min-w-0 focus:outline-none"
                >
                  <span
                    className={`font-mono text-xs font-semibold tabular-nums pt-0.5 sm:pt-0 ${
                      isActive ? 'text-[#FF941F]' : 'text-[var(--text-muted)]'
                    }`}
                  >
                    {String(idx + 1).padStart(2, '0')}
                  </span>
                  <ToolIcon
                    name={cat.icon}
                    className={`h-5 w-5 shrink-0 mt-0.5 sm:mt-0 ${
                      isActive ? 'text-[#2166F5] dark:text-[#60A5FA]' : 'text-[#2166F5]'
                    }`}
                  />
                  <div className="min-w-0">
                    <div
                      className={`font-display text-base font-bold truncate ${
                        isActive ? 'text-[#07182C] dark:text-white' : 'text-[var(--text-primary)]'
                      }`}
                    >
                      {cat.name}
                    </div>
                    <p
                      className={`text-xs sm:text-sm line-clamp-1 ${
                        isActive ? 'text-[#334155] dark:text-[#CBD5E1]' : 'text-[var(--text-secondary)]'
                      }`}
                    >
                      {cat.description}
                    </p>
                  </div>
                </button>

                <Link
                  href={`/${locale}/categories/${cat.slug}`}
                  aria-label={cat.name}
                  className={`inline-flex h-9 items-center gap-1.5 rounded-md px-2.5 font-mono text-xs tabular-nums shrink-0 transition-colors ${
                    isActive
                      ? 'bg-[#2166F5]/12 text-[#2166F5] dark:bg-white/10 dark:text-white hover:bg-[#2166F5] hover:text-white'
                      : 'text-[var(--text-muted)] hover:text-[#2166F5]'
                  }`}
                >
                  <span>{cat.tools.length}</span>
                  <ArrowRight className="h-3.5 w-3.5 rtl:rotate-180" />
                </Link>
              </div>
            );
          })}
        </div>

        {/* Right: Active Discipline Live Preview & Instant Launch Panel */}
        <div className="lg:col-span-6 lg:sticky lg:top-24">
          <XelviroCrosshairFrame>
            <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-6 sm:p-7 space-y-5">
              <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[var(--border-hairline)] pb-5">
                <div className="space-y-1.5 min-w-0 flex-1">
                  <div className="flex items-center gap-2 font-mono text-xs font-semibold text-[#2166F5] dark:text-[#60A5FA]">
                    <ToolIcon name={active.icon} className="h-4 w-4" />
                    <span className="tabular-nums">
                      {active.tools.length} {dict.nav.tools}
                    </span>
                  </div>
                  <h3 className="font-display text-xl font-bold text-[var(--text-primary)]">
                    {active.name}
                  </h3>
                  <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
                    {active.description}
                  </p>
                </div>

                <Link
                  href={`/${locale}/categories/${active.slug}`}
                  className="inline-flex h-10 items-center gap-1.5 rounded-lg bg-[#2166F5] px-4 text-xs font-semibold text-white hover:bg-[#1A53CA] transition-colors whitespace-nowrap shrink-0"
                >
                  <span>{dict.toolsPage.openInstrument}</span>
                  <ArrowUpRight className="h-3.5 w-3.5 rtl:-scale-x-100" />
                </Link>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {active.tools.map((tool) => (
                  <Link
                    key={tool.id}
                    href={`/${locale}/tools/${tool.slug}`}
                    className="group flex items-center justify-between gap-2.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3.5 py-2.5 hover:border-[#2166F5] transition-colors"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <ToolIcon
                        name={tool.icon}
                        className="h-4 w-4 text-[var(--text-muted)] group-hover:text-[#2166F5] shrink-0"
                      />
                      <span className="text-xs sm:text-sm font-medium text-[var(--text-primary)] truncate">
                        {tool.name}
                      </span>
                    </div>
                    <ArrowRight className="h-3.5 w-3.5 text-[var(--text-muted)] group-hover:text-[#FF941F] shrink-0 rtl:rotate-180" />
                  </Link>
                ))}
              </div>
            </div>
          </XelviroCrosshairFrame>
        </div>
      </div>
    </section>
  );
}
