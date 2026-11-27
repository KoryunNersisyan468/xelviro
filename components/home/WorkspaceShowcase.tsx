import React from 'react';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import type { Locale } from '@/lib/i18n/config';
import type { Dictionary } from '@/lib/i18n/types';
import type { ToolDefinition } from '@/lib/tools/types';
import { TOOL_CATEGORIES } from '@/lib/tools/categories';
import { ToolIcon } from '@/components/common/ToolIcon';
import { XelviroSquareCluster } from '@/components/brand/XelviroGeometry';

interface WorkspaceShowcaseProps {
  locale: Locale;
  dict: Dictionary;
  featuredTools: ToolDefinition[];
}

export function WorkspaceShowcase({ locale, dict, featuredTools }: WorkspaceShowcaseProps) {
  const spanMap = [
    'lg:col-span-7',
    'lg:col-span-5',
    'lg:col-span-5',
    'lg:col-span-7',
    'lg:col-span-6',
    'lg:col-span-6',
  ];

  return (
    <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
      <div className="mb-10 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-2 max-w-2xl">
          <div className="flex items-center gap-2.5">
            <XelviroSquareCluster accent="blue" />
            <span className="font-mono text-xs font-semibold uppercase tracking-wider text-[#2166F5] dark:text-[#60A5FA]">
              {dict.brand.descriptor}
            </span>
          </div>
          <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[var(--text-primary)] text-balance">
            {dict.home.featuredTitle}
          </h2>
          <p className="text-sm sm:text-base text-[var(--text-secondary)]">
            {dict.home.featuredSubtitle}
          </p>
        </div>

        <Link
          href={`/${locale}/tools`}
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#2166F5] dark:text-[#60A5FA] hover:underline whitespace-nowrap shrink-0"
        >
          <span>{dict.home.finalPrimaryCta}</span>
          <ArrowRight className="h-4 w-4 rtl:rotate-180" />
        </Link>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {featuredTools.map((tool, index) => {
          const cat = TOOL_CATEGORIES.find((c) => c.id === tool.category);
          const spanClass = spanMap[index] || 'lg:col-span-6';
          const isLead = index === 0;
          const isOrangeAccent = index === 3;

          return (
            <Link
              key={tool.id}
              href={`/${locale}/tools/${tool.slug}`}
              className={`${spanClass} group relative flex flex-col justify-between rounded-xl border p-6 sm:p-7 transition-colors overflow-hidden ${
                isLead
                  ? 'border-[#2166F5]/35 bg-[#EFF6FF]/65 text-[var(--text-primary)] hover:border-[#2166F5] dark:bg-[#0B2038] dark:border-white/15'
                  : 'border-[var(--border-hairline)] bg-[var(--bg-surface)] hover:border-[#2166F5]'
              }`}
            >
              {/* Top geometric structural bar */}
              <span
                aria-hidden="true"
                className={`absolute top-0 inset-x-0 h-[3px] transition-opacity ${
                  isLead
                    ? 'bg-[#2166F5]'
                    : isOrangeAccent
                    ? 'bg-[#FF941F]'
                    : 'bg-transparent group-hover:bg-[#2166F5]'
                }`}
              />

              <div className="space-y-4">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5 text-xs">
                    <span
                      className={`font-mono font-semibold tabular-nums ${
                        isLead || isOrangeAccent
                          ? 'text-[#FF941F]'
                          : 'text-[#2166F5] dark:text-[#60A5FA]'
                      }`}
                    >
                      {String(index + 1).padStart(2, '0')}
                    </span>
                    <span aria-hidden="true" className="text-[var(--text-muted)]">
                      ·
                    </span>
                    <span className="text-[var(--text-muted)]">
                      {cat?.name[locale]}
                    </span>
                  </div>

                  <ToolIcon
                    name={tool.icon}
                    className={`h-5 w-5 shrink-0 transition-colors ${
                      isLead
                        ? 'text-[#2166F5] dark:text-[#60A5FA] group-hover:text-[#FF941F]'
                        : 'text-[var(--text-muted)] group-hover:text-[#2166F5]'
                    }`}
                  />
                </div>

                <div className="space-y-2">
                  <h3 className="font-display text-lg sm:text-xl font-bold tracking-tight text-[var(--text-primary)]">
                    {tool.name[locale]}
                  </h3>
                  <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
                    {tool.description[locale]}
                  </p>
                </div>
              </div>

              <div className="mt-7 pt-4 border-t border-[var(--border-hairline)] flex items-center justify-between text-xs font-semibold text-[var(--text-secondary)] group-hover:text-[#2166F5]">
                <span>{dict.toolsPage.localExecutionLabel}</span>
                <ArrowRight className="h-4 w-4 rtl:rotate-180 transition-transform group-hover:translate-x-0.5 rtl:group-hover:-translate-x-0.5" />
              </div>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
