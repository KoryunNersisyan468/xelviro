import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { ArrowRight } from 'lucide-react';
import type { Locale } from '@/lib/i18n/config';
import type { Dictionary } from '@/lib/i18n/types';
import { AI_MODULES } from '@/lib/ai/modules';
import { ToolIcon } from '@/components/common/ToolIcon';
import { XelviroCrosshairFrame, XelviroSquareCluster } from '@/components/brand/XelviroGeometry';

interface AiExperiencesSectionProps {
  locale: Locale;
  dict: Dictionary;
}

export function AiExperiencesSection({ locale, dict }: AiExperiencesSectionProps) {
  return (
    <section className="relative overflow-hidden bg-[#07182C] text-white border-y border-white/10">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 xelviro-arch-grid opacity-25" />

      <div className="relative mx-auto max-w-7xl px-4 py-18 sm:px-6 lg:px-8 lg:py-22">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          {/* Left Column: Architectural Visual + AI Studio Editorial */}
          <div className="lg:col-span-5 space-y-6">
            <XelviroCrosshairFrame>
              <div className="relative aspect-[4/3] w-full overflow-hidden rounded-xl border border-white/15 bg-[#0B2038]">
                <Image
                  src="/images/art/ai-studio.jpg"
                  alt={dict.seo.aiStudioAlt}
                  fill
                  sizes="(max-width: 1024px) 100vw, 40vw"
                  loading="lazy"
                  referrerPolicy="no-referrer"
                  className="object-cover object-center"
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-t from-[#07182C]/90 via-[#07182C]/25 to-transparent"
                />
                <div className="absolute bottom-4 inset-x-4 flex items-center justify-between gap-2">
                  <span className="font-mono text-xs font-semibold uppercase tracking-wider text-[#FF941F]">
                    {dict.nav.aiStudio}
                  </span>
                  <span className="font-mono text-xs tabular-nums text-[#CBD5E1]">
                    {String(AI_MODULES.length).padStart(2, '0')}
                  </span>
                </div>
              </div>
            </XelviroCrosshairFrame>

            <div className="space-y-4">
              <div className="flex items-center gap-2.5">
                <XelviroSquareCluster accent="dual" />
                <span className="font-mono text-xs font-semibold uppercase tracking-wider text-[#60A5FA]">
                  {dict.brand.name}
                </span>
              </div>

              <h2 className="font-display text-2xl sm:text-4xl font-bold tracking-tight text-white text-balance">
                {dict.home.aiIntroTitle}
              </h2>
              <p className="text-sm sm:text-base leading-relaxed text-[#CBD5E1]">
                {dict.home.aiIntroSubtitle}
              </p>
              <p className="text-xs leading-relaxed text-[#94A3B8]">
                {dict.home.aiIntroNote}
              </p>

              <div className="pt-2">
                <Link
                  href={`/${locale}/ai`}
                  className="inline-flex h-11 items-center gap-2 rounded-lg bg-[#FF941F] px-6 text-sm font-bold text-[#07182C] hover:bg-[#FFA640] transition-colors whitespace-nowrap shrink-0"
                >
                  <span>{dict.home.aiIntroCta}</span>
                  <ArrowRight className="h-4 w-4 rtl:rotate-180" />
                </Link>
              </div>
            </div>
          </div>

          {/* Right Column: Interactive 8 AI Modules Grid */}
          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            {AI_MODULES.map((mod, idx) => (
              <Link
                key={mod.id}
                href={`/${locale}/ai/${mod.slug}`}
                className="group relative flex flex-col justify-between rounded-xl border border-white/12 bg-[#0B2038]/90 p-5 hover:border-[#FF941F] hover:bg-[#0E2744] transition-colors"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-xs font-semibold tabular-nums text-[#FF941F]">
                      {String(idx + 1).padStart(2, '0')}
                    </span>
                    <ToolIcon
                      name={mod.icon}
                      className="h-4 w-4 text-[#60A5FA] group-hover:text-[#FF941F] transition-colors shrink-0"
                    />
                  </div>
                  <h3 className="font-display text-base font-bold text-white group-hover:text-[#FF941F] transition-colors">
                    {mod.name[locale]}
                  </h3>
                  <p className="text-xs leading-relaxed text-[#CBD5E1] line-clamp-2">
                    {mod.description[locale]}
                  </p>
                </div>

                <div className="mt-4 pt-3 border-t border-white/10 flex items-center justify-between text-xs font-medium text-[#94A3B8] group-hover:text-white">
                  <span>{dict.nav.aiStudio}</span>
                  <ArrowRight className="h-3.5 w-3.5 rtl:rotate-180 transition-transform group-hover:translate-x-0.5 rtl:group-hover:-translate-x-0.5" />
                </div>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
