'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { ArrowRight, Sparkles } from 'lucide-react';
import { motion } from 'motion/react';
import type { Locale } from '@/lib/i18n/config';
import type { Dictionary } from '@/lib/i18n/types';
import { HeroWorkbenchDemo } from '@/components/home/HeroWorkbenchDemo';
import { XelviroSquareCluster } from '@/components/brand/XelviroGeometry';

interface HeroSectionProps {
  locale: Locale;
  dict: Dictionary;
}

export function HeroSection({ locale, dict }: HeroSectionProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const [parallax, setParallax] = useState({ x: 0, y: 0 });

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) return;

    let rafId = 0;
    const handleScroll = () => {
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(() => {
        const scrollY = Math.min(window.scrollY, 420);
        setParallax((prev) => ({ ...prev, y: scrollY * 0.09 }));
      });
    };

    const handlePointer = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      const nx = (e.clientX / window.innerWidth - 0.5) * 14;
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(() => {
        setParallax((prev) => ({ ...prev, x: nx }));
      });
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('pointermove', handlePointer, { passive: true });
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('pointermove', handlePointer);
    };
  }, []);

  return (
    <section
      ref={sectionRef}
      className="relative overflow-hidden border-b border-[var(--border-hairline)]"
    >
      {/* Full-bleed Architectural Hero Artwork with Theme Switching & Gentle Compositor Parallax */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden"
        style={{
          transform: `translate3d(${parallax.x}px, ${parallax.y}px, 0) scale(1.06)`,
          transition: 'transform 220ms cubic-bezier(0.22, 1, 0.36, 1)',
        }}
      >
        <Image
          src="/images/art/hero-light.jpg"
          alt=""
          fill
          sizes="100vw"
          priority
          referrerPolicy="no-referrer"
          className="object-cover object-center opacity-70 block dark:hidden"
        />
        <Image
          src="/images/art/hero-dark.jpg"
          alt=""
          fill
          sizes="100vw"
          priority
          referrerPolicy="no-referrer"
          className="object-cover object-center opacity-85 hidden dark:block"
        />
      </div>

      {/* Calibrated Editorial Contrast Scrims (Light & Dark) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#F5F6F8]/88 via-[#F5F6F8]/72 to-[#F5F6F8] dark:from-[#07182C]/88 dark:via-[#07182C]/72 dark:to-[#07182C]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 xelviro-arch-grid opacity-50 dark:opacity-35"
      />

      <div className="relative mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-20 lg:px-8 lg:py-24">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* Asymmetric Left Narrative */}
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.48, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-6 space-y-7"
          >
            <div className="flex items-center gap-3">
              <XelviroSquareCluster accent="dual" />
              <span className="font-mono text-xs font-semibold tracking-wider uppercase text-[#07182C] dark:text-[#CBD5E1]">
                {dict.home.heroKicker}
              </span>
            </div>

            <div className="space-y-5">
              <h1 className="font-display text-4xl sm:text-5xl xl:text-[3.5rem] font-extrabold tracking-tight text-[#07182C] dark:text-[#FFFFFF] leading-[1.04] text-balance">
                {dict.home.heroTitle}
              </h1>
              <p className="max-w-xl text-base sm:text-lg leading-relaxed text-[#334155] dark:text-[#CBD5E1]">
                {dict.home.heroSubtitle}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3.5 pt-1">
              <Link
                href={`/${locale}/tools`}
                className="inline-flex h-12 items-center gap-2.5 rounded-lg bg-[#2166F5] px-6 text-sm font-semibold text-white shadow-sm hover:bg-[#1A53CA] transition-colors whitespace-nowrap shrink-0"
              >
                <span>{dict.home.ctaExploreTools}</span>
                <ArrowRight className="h-4 w-4 rtl:rotate-180" />
              </Link>
              <Link
                href={`/${locale}/ai`}
                className="inline-flex h-12 items-center gap-2 rounded-lg border border-[#07182C]/25 dark:border-white/25 bg-white/85 dark:bg-[#0B2038]/85 backdrop-blur-sm px-6 text-sm font-semibold text-[#07182C] dark:text-white hover:border-[#FF941F] dark:hover:border-[#FF941F] transition-colors whitespace-nowrap shrink-0"
              >
                <Sparkles className="h-4 w-4 text-[#FF941F]" />
                <span>{dict.home.ctaExploreAi}</span>
              </Link>
            </div>

            {/* Clean Architectural Metrics Strip (Zero fake telemetry, zero status dots) */}
            <dl className="pt-4 border-t border-[#07182C]/12 dark:border-white/15 grid grid-cols-3 gap-4 max-w-md">
              <div>
                <dt className="text-xs text-[var(--text-secondary)] truncate">{dict.nav.tools}</dt>
                <dd className="font-display font-bold text-2xl tabular-nums text-[#07182C] dark:text-white">
                  50
                </dd>
              </div>
              <div className="border-s border-[#07182C]/12 dark:border-white/15 ps-4">
                <dt className="text-xs text-[var(--text-secondary)] truncate">{dict.nav.aiStudio}</dt>
                <dd className="font-display font-bold text-2xl tabular-nums text-[#2166F5] dark:text-[#60A5FA]">
                  8
                </dd>
              </div>
              <div className="border-s border-[#07182C]/12 dark:border-white/15 ps-4">
                <dt className="text-xs text-[var(--text-secondary)] truncate">{dict.nav.language}</dt>
                <dd className="font-display font-bold text-2xl tabular-nums text-[#FF941F]">
                  13
                </dd>
              </div>
            </dl>
          </motion.div>

          {/* Right Live Interactive Workspace Chamber */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.56, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-6"
          >
            <HeroWorkbenchDemo locale={locale} dict={dict} />
          </motion.div>
        </div>
      </div>
    </section>
  );
}
