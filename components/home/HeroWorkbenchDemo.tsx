'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { ArrowUpRight, Check, Copy, RefreshCw } from 'lucide-react';
import type { Locale } from '@/lib/i18n/config';
import type { Dictionary } from '@/lib/i18n/types';
import { processJson } from '@/lib/tools/engines/developer';
import { generatePalette, getContrastRatio } from '@/lib/tools/engines/design';
import { generateSecurePassword } from '@/lib/tools/engines/business';
import { XelviroCrosshairFrame } from '@/components/brand/XelviroGeometry';
import { CodeHighlightSurface } from '@/components/common/CodeHighlightSurface';

interface HeroWorkbenchDemoProps {
  locale: Locale;
  dict: Dictionary;
}

const SAMPLE_JSON =
  '{"workspace":"XELVIRO","mode":"local-browser","modules":{"tools":50,"ai":8,"languages":13,"locales":["en","ru","hy","es","zh-CN","hi","ar","fr","de","pt","ja","ko","it"]}}';

const INITIAL_DEMO_PASSWORD = {
  password: 'XvLab#92xKq!74mVpR',
  entropyBits: 118,
};

export function HeroWorkbenchDemo({ locale, dict }: HeroWorkbenchDemoProps) {
  const [tab, setTab] = useState<'json' | 'color' | 'password'>('json');
  const [jsonInput, setJsonInput] = useState(SAMPLE_JSON);
  const [baseColor, setBaseColor] = useState('#2166F5');
  const [pwLength, setPwLength] = useState(18);
  const [pwState, setPwState] = useState(INITIAL_DEMO_PASSWORD);
  const [copied, setCopied] = useState(false);

  const jsonResult = processJson(jsonInput, { indent: 2 });
  const palette = generatePalette(baseColor, 'complementary');
  const contrastWhite = getContrastRatio(baseColor, '#FFFFFF');
  const contrastNavy = getContrastRatio(baseColor, '#07182C');

  const handleCopy = async (value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      setTimeout(() => setCopied(false), 1400);
    } catch {
      // ignore
    }
  };

  const regenPw = (len = pwLength) => {
    setPwState(
      generateSecurePassword({ length: len, uppercase: true, lowercase: true, numbers: true, symbols: true })
    );
  };

  const handleSwitchTab = (next: 'json' | 'color' | 'password') => {
    setTab(next);
    if (next === 'password' && pwState.password === INITIAL_DEMO_PASSWORD.password) {
      regenPw(pwLength);
    }
  };

  return (
    <XelviroCrosshairFrame>
      <div className="rounded-xl border border-[#07182C]/14 dark:border-white/15 bg-white/95 dark:bg-[#0B2038]/95 backdrop-blur-md shadow-[0_24px_60px_-15px_rgba(7,24,44,0.16)] dark:shadow-[0_24px_60px_-15px_rgba(0,0,0,0.55)] overflow-hidden">
        {/* Top Brand Color Calibration Bar */}
        <div aria-hidden="true" className="grid grid-cols-12 h-1">
          <div className="col-span-5 bg-[#07182C] dark:bg-white/25" />
          <div className="col-span-5 bg-[#2166F5]" />
          <div className="col-span-2 bg-[#FF941F]" />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-hairline)] bg-[#F5F6F8]/80 dark:bg-[#07182C]/70 px-4 py-3.5">
          <div className="min-w-0">
            <h2 className="text-sm font-semibold text-[var(--text-primary)] truncate">
              {dict.home.demoTitle}
            </h2>
            <p className="text-xs text-[var(--text-secondary)] truncate">
              {dict.home.demoSubtitle}
            </p>
          </div>
          <div
            role="tablist"
            className="inline-flex rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-0.5"
          >
            <button
              type="button"
              role="tab"
              aria-selected={tab === 'json'}
              onClick={() => handleSwitchTab('json')}
              className={`px-2.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                tab === 'json'
                  ? 'bg-[#07182C] text-white dark:bg-[#2166F5]'
                  : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              {dict.home.demoTabJson}
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={tab === 'color'}
              onClick={() => handleSwitchTab('color')}
              className={`px-2.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                tab === 'color'
                  ? 'bg-[#07182C] text-white dark:bg-[#2166F5]'
                  : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              {dict.home.demoTabColor}
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={tab === 'password'}
              onClick={() => handleSwitchTab('password')}
              className={`px-2.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                tab === 'password'
                  ? 'bg-[#07182C] text-white dark:bg-[#2166F5]'
                  : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              {dict.home.demoTabPassword}
            </button>
          </div>
        </div>

        <div className="p-4 sm:p-5 space-y-4">
          {tab === 'json' ? (
            <div className="space-y-3">
              <div className="flex items-center justify-between text-xs text-[var(--text-secondary)]">
                <span className="font-mono tabular-nums">
                  {jsonResult.ok
                    ? `${dict.toolActions.valid} · ${jsonResult.stats?.bytes ?? 0} ${dict.toolActions.bytes}`
                    : dict.toolActions.invalid}
                </span>
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => setJsonInput(SAMPLE_JSON)}
                    className="text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                  >
                    {dict.toolActions.reset}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleCopy(jsonResult.ok ? jsonResult.output : jsonInput)}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[#2166F5] dark:text-[#60A5FA]"
                  >
                    {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                    <span>{copied ? dict.toolActions.copied : dict.toolActions.copy}</span>
                  </button>
                </div>
              </div>

              <textarea
                dir="ltr"
                aria-label={dict.toolActions.inputLabel}
                value={jsonInput}
                onChange={(e) => setJsonInput(e.target.value)}
                rows={3}
                className="w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-3 font-mono text-xs text-[var(--text-primary)] focus:border-[#2166F5] focus:outline-none ltr-isolate"
              />

              <CodeHighlightSurface
                code={jsonResult.ok ? jsonResult.output : jsonResult.error ?? ''}
                language={jsonResult.ok ? 'json' : 'plain'}
                className="max-h-40"
              />

              <div className="flex items-center justify-between pt-1">
                <span className="text-xs text-[var(--text-muted)]">{dict.toolsPage.localExecutionLabel}</span>
                <Link
                  href={`/${locale}/tools/json-formatter`}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#2166F5] dark:text-[#60A5FA] hover:underline"
                >
                  <span>{dict.toolsPage.openInstrument}</span>
                  <ArrowUpRight className="h-3.5 w-3.5 rtl:-scale-x-100" />
                </Link>
              </div>
            </div>
          ) : null}

          {tab === 'color' ? (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <input
                    type="color"
                    aria-label={dict.workbench.baseHex}
                    value={baseColor}
                    onChange={(e) => setBaseColor(e.target.value.toUpperCase())}
                    className="h-10 w-12 cursor-pointer rounded-md border border-[var(--border-hairline)] bg-transparent p-0.5"
                  />
                  <span
                    dir="ltr"
                    className="font-mono text-sm font-semibold tabular-nums text-[var(--text-primary)] ltr-isolate"
                  >
                    {baseColor}
                  </span>
                </div>
                <div
                  dir="ltr"
                  className="flex items-center gap-4 text-xs font-mono tabular-nums text-[var(--text-secondary)] ltr-isolate"
                >
                  <span>vs #FFF: {contrastWhite}:1</span>
                  <span>vs #07182C: {contrastNavy}:1</span>
                </div>
              </div>

              <div className="grid grid-cols-5 gap-2">
                {palette.map((hex) => (
                  <button
                    key={hex}
                    type="button"
                    onClick={() => handleCopy(hex)}
                    className="group space-y-1.5 text-start"
                  >
                    <div
                      className="h-20 w-full rounded-lg border border-[var(--border-hairline)] transition-transform group-hover:scale-[1.02]"
                      style={{ backgroundColor: hex }}
                    />
                    <div
                      dir="ltr"
                      className="font-mono text-[11px] tabular-nums text-[var(--text-secondary)] ltr-isolate"
                    >
                      {hex}
                    </div>
                  </button>
                ))}
              </div>

              <div className="flex items-center justify-between pt-1">
                <span className="text-xs text-[var(--text-muted)]">{dict.toolsPage.localExecutionLabel}</span>
                <Link
                  href={`/${locale}/tools/color-palette-generator`}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#2166F5] dark:text-[#60A5FA] hover:underline"
                >
                  <span>{dict.toolsPage.openInstrument}</span>
                  <ArrowUpRight className="h-3.5 w-3.5 rtl:-scale-x-100" />
                </Link>
              </div>
            </div>
          ) : null}

          {tab === 'password' ? (
            <div className="space-y-4">
              <div className="rounded-lg border border-[var(--code-border)] bg-[var(--code-bg)] p-3.5 flex items-center justify-between gap-3">
                <code
                  dir="ltr"
                  className="font-mono text-sm font-medium text-[var(--text-primary)] break-all select-all ltr-isolate"
                >
                  {pwState.password}
                </code>
                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => regenPw()}
                    aria-label={dict.toolActions.generate}
                    className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--text-primary)] hover:border-[var(--border-strong)]"
                  >
                    <RefreshCw className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleCopy(pwState.password)}
                    aria-label={dict.toolActions.copy}
                    className="inline-flex h-9 w-9 items-center justify-center rounded-md bg-[#2166F5] text-white hover:bg-[#1A53CA]"
                  >
                    {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-between gap-4">
                <label className="flex-1 flex items-center gap-3 text-xs text-[var(--text-secondary)]">
                  <span className="font-mono tabular-nums whitespace-nowrap">
                    {pwLength} {dict.toolActions.characters}
                  </span>
                  <input
                    type="range"
                    min={10}
                    max={36}
                    value={pwLength}
                    onChange={(e) => {
                      const next = Number(e.target.value);
                      setPwLength(next);
                      regenPw(next);
                    }}
                    className="w-full accent-[#2166F5]"
                  />
                </label>
                <span className="font-mono text-xs tabular-nums font-semibold text-[#FF941F] whitespace-nowrap">
                  {dict.workbench.entropyLabel}: {pwState.entropyBits} b
                </span>
              </div>

              <div className="flex items-center justify-between pt-1">
                <span className="text-xs text-[var(--text-muted)]">{dict.toolsPage.localExecutionLabel}</span>
                <Link
                  href={`/${locale}/tools/password-generator`}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#2166F5] dark:text-[#60A5FA] hover:underline"
                >
                  <span>{dict.toolsPage.openInstrument}</span>
                  <ArrowUpRight className="h-3.5 w-3.5 rtl:-scale-x-100" />
                </Link>
              </div>
            </div>
          ) : null}
        </div>
      </div>
    </XelviroCrosshairFrame>
  );
}
