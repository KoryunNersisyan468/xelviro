import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { ArrowRight } from 'lucide-react';
import type { Locale } from '@/lib/i18n/config';
import type { Dictionary } from '@/lib/i18n/types';
import { XelviroSquareCluster } from '@/components/brand/XelviroGeometry';

interface FinalHorizonSectionProps {
  locale: Locale;
  dict: Dictionary;
}

export function FinalHorizonSection({ locale, dict }: FinalHorizonSectionProps) {
  return (
    <section className="mx-auto max-w-7xl px-4 pb-16 pt-6 sm:px-6 lg:px-8">
      <div className="relative overflow-hidden rounded-2xl border border-[#07182C]/20 dark:border-white/15 bg-[#07182C] text-white">
        <Image
          src="/images/art/final-horizon.jpg"
          alt=""
          fill
          sizes="100vw"
          loading="lazy"
          referrerPolicy="no-referrer"
          className="object-cover object-center opacity-55"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-[#07182C]/92 via-[#07182C]/82 to-[#07182C]/72"
        />

        <div className="relative flex flex-col lg:flex-row lg:items-center justify-between gap-8 px-6 py-12 sm:px-12 sm:py-14">
          <div className="space-y-4 max-w-xl">
            <div className="flex items-center gap-2.5">
              <XelviroSquareCluster accent="dual" />
              <span className="font-mono text-xs font-semibold uppercase tracking-wider text-[#FF941F]">
                {dict.brand.name}
              </span>
            </div>
            <h2 className="font-display text-2xl sm:text-4xl font-bold tracking-tight text-white text-balance">
              {dict.home.finalTitle}
            </h2>
            <p className="text-sm sm:text-base leading-relaxed text-[#CBD5E1]">
              {dict.home.finalSubtitle}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3.5 shrink-0">
            <Link
              href={`/${locale}/tools`}
              className="inline-flex h-12 items-center gap-2 rounded-lg bg-[#2166F5] px-6 text-sm font-semibold text-white hover:bg-[#1A53CA] transition-colors whitespace-nowrap"
            >
              <span>{dict.home.finalPrimaryCta}</span>
              <ArrowRight className="h-4 w-4 rtl:rotate-180" />
            </Link>
            <Link
              href={`/${locale}/register`}
              className="inline-flex h-12 items-center rounded-lg border border-white/25 bg-white/10 backdrop-blur-sm px-6 text-sm font-semibold text-white hover:border-[#FF941F] hover:bg-white/15 transition-colors whitespace-nowrap"
            >
              {dict.home.finalSecondaryCta}
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
