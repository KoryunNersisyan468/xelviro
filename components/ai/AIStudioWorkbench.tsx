'use client';

import React, { useCallback, useMemo, useState, useSyncExternalStore } from 'react';
import Link from 'next/link';
import { ArrowLeft, Download, History, Loader2, RotateCcw, Sparkles, Trash2 } from 'lucide-react';
import { LOCALES, LOCALE_META, type Locale } from '@/lib/i18n/config';
import type { Dictionary } from '@/lib/i18n/types';
import type { AIModuleDefinition } from '@/lib/ai/modules';
import { ToolIcon } from '@/components/common/ToolIcon';
import { CopyButton } from '@/components/tools/ToolShell';

interface AIStudioWorkbenchProps {
  aiModule: AIModuleDefinition;
  locale: Locale;
  dict: Dictionary;
  rateLimitPerMinute: number;
  maxInputChars: number;
}

interface SessionRunEntry {
  id: string;
  prompt: string;
  output: string;
  outputLanguage: Locale;
  createdAt: string;
}

type ToneKey = 'professional' | 'concise' | 'technical' | 'friendly' | 'academic';

const HISTORY_CHANGE_EVENT = 'toolbox-ai-history-change';

function subscribeHistory(onChange: () => void) {
  if (typeof window === 'undefined') return () => {};
  window.addEventListener('storage', onChange);
  window.addEventListener(HISTORY_CHANGE_EVENT, onChange);
  return () => {
    window.removeEventListener('storage', onChange);
    window.removeEventListener(HISTORY_CHANGE_EVENT, onChange);
  };
}

export function AIStudioWorkbench({
  aiModule,
  locale,
  dict,
  rateLimitPerMinute,
  maxInputChars,
}: AIStudioWorkbenchProps) {
  const [prompt, setPrompt] = useState('');
  const [context, setContext] = useState('');
  const [tone, setTone] = useState<ToneKey>('professional');
  const [length, setLength] = useState<'short' | 'medium' | 'detailed'>('medium');
  const [outputLanguage, setOutputLanguage] = useState<Locale>(locale);
  const [output, setOutput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [remaining, setRemaining] = useState<number | null>(null);

  const storageKey = `toolbox-ai-history:${aiModule.slug}`;

  const rawHistory = useSyncExternalStore(
    subscribeHistory,
    () => {
      try {
        return localStorage.getItem(storageKey) ?? '[]';
      } catch {
        return '[]';
      }
    },
    () => '[]'
  );

  const history = useMemo<SessionRunEntry[]>(() => {
    try {
      const parsed = JSON.parse(rawHistory) as unknown;
      return Array.isArray(parsed) ? (parsed as SessionRunEntry[]) : [];
    } catch {
      return [];
    }
  }, [rawHistory]);

  const appendHistory = useCallback(
    (entry: SessionRunEntry) => {
      try {
        const next = [entry, ...history].slice(0, 8);
        localStorage.setItem(storageKey, JSON.stringify(next));
        window.dispatchEvent(new CustomEvent(HISTORY_CHANGE_EVENT));
      } catch {
        // Ignore storage quota errors
      }
    },
    [history, storageKey]
  );

  const clearHistory = () => {
    try {
      localStorage.removeItem(storageKey);
      window.dispatchEvent(new CustomEvent(HISTORY_CHANGE_EVENT));
    } catch {
      // Ignore
    }
  };

  const downloadOutput = (ext: 'txt' | 'md') => {
    if (!output.trim()) return;
    const content =
      ext === 'md'
        ? `# ${aiModule.name[locale]}\n\n${output}\n`
        : output;
    const mime = ext === 'md' ? 'text/markdown;charset=utf-8' : 'text/plain;charset=utf-8';
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${aiModule.slug}.${ext}`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const runGeneration = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!prompt.trim() || loading) return;
    setLoading(true);
    setError(null);

    try {
      const res = await fetch('/api/ai/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          moduleSlug: aiModule.slug,
          prompt: prompt.trim(),
          context: context.trim() || undefined,
          tone,
          length,
          outputLanguage,
        }),
      });
      const data = await res.json();
      if (typeof data.remaining === 'number') {
        setRemaining(data.remaining);
      }
      if (!res.ok) {
        setError(data.error || (res.status === 429 ? dict.aiPage.errorRateLimit : dict.aiPage.errorServer));
        return;
      }
      const text = data.output || '';
      setOutput(text);
      if (text) {
        appendHistory({
          id: String(Date.now()),
          prompt: prompt.trim(),
          output: text,
          outputLanguage,
          createdAt: new Date().toISOString().slice(11, 16),
        });
      }
    } catch {
      setError(dict.aiPage.errorServer);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 space-y-6">
      <div className="space-y-3">
        <Link
          href={`/${locale}/ai`}
          className="inline-flex items-center gap-1.5 text-xs text-[var(--text-muted)] hover:text-[var(--text-primary)]"
        >
          <ArrowLeft className="h-3.5 w-3.5 rtl:rotate-180" />
          <span>{dict.aiPage.backToStudio}</span>
        </Link>

        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="space-y-1.5 max-w-2xl">
            <div className="flex items-center gap-2.5">
              <ToolIcon name={aiModule.icon} className="h-5 w-5 text-[var(--accent-secondary)]" />
              <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[var(--text-primary)]">
                {aiModule.name[locale]}
              </h1>
            </div>
            <p className="text-sm sm:text-base text-[var(--text-secondary)]">
              {aiModule.description[locale]}
            </p>
          </div>
          <div className="text-xs font-mono tabular-nums text-[var(--text-muted)]">
            {remaining !== null
              ? `${dict.aiPage.remainingQuota}: ${remaining} / ${rateLimitPerMinute}`
              : `${rateLimitPerMinute} req/min · max ${maxInputChars.toLocaleString('en-US')} ${dict.toolActions.characters}`}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <form
          onSubmit={runGeneration}
          className="lg:col-span-5 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 space-y-4"
        >
          <div className="space-y-1.5">
            <div className="flex items-center justify-between gap-2 text-xs">
              <label htmlFor="ai-prompt" className="font-medium text-[var(--text-primary)]">
                {dict.aiPage.promptLabel}
              </label>
              <span className="font-mono tabular-nums text-[var(--text-muted)] ltr-isolate">
                {prompt.length} / {maxInputChars}
              </span>
            </div>
            <textarea
              dir="auto"
              id="ai-prompt"
              required
              rows={7}
              maxLength={maxInputChars}
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder={aiModule.placeholder[locale]}
              className="w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-3 text-sm text-[var(--text-primary)] focus:border-[var(--accent-secondary)] focus:outline-none"
            />
            <div className="flex items-center gap-2 pt-1">
              <button
                type="button"
                onClick={() => setPrompt(aiModule.placeholder[locale])}
                className="h-8 rounded-md border border-[var(--border-hairline)] px-2.5 text-xs text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
              >
                {dict.aiPage.useExample}
              </button>
              <button
                type="button"
                onClick={() => {
                  setPrompt('');
                  setContext('');
                  setOutput('');
                  setError(null);
                }}
                className="h-8 rounded-md border border-[var(--border-hairline)] px-2.5 text-xs text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
              >
                {dict.aiPage.clearPrompt}
              </button>
            </div>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="ai-context" className="block text-xs font-medium text-[var(--text-primary)]">
              {dict.aiPage.contextLabel}
            </label>
            <input
              dir="auto"
              id="ai-context"
              type="text"
              maxLength={2000}
              value={context}
              onChange={(e) => setContext(e.target.value)}
              className="h-10 w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 text-sm"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs text-[var(--text-muted)] mb-1">{dict.aiPage.toneLabel}</label>
              <select
                value={tone}
                onChange={(e) => setTone(e.target.value as ToneKey)}
                className="h-10 w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-2.5 text-xs"
              >
                <option value="professional">{dict.aiPage.tones.professional}</option>
                <option value="concise">{dict.aiPage.tones.concise}</option>
                <option value="technical">{dict.aiPage.tones.technical}</option>
                <option value="friendly">{dict.aiPage.tones.friendly}</option>
                <option value="academic">{dict.aiPage.tones.academic}</option>
              </select>
            </div>
            <div>
              <label className="block text-xs text-[var(--text-muted)] mb-1">{dict.aiPage.lengthLabel}</label>
              <select
                value={length}
                onChange={(e) => setLength(e.target.value as typeof length)}
                className="h-10 w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-2.5 text-xs"
              >
                <option value="short">{dict.aiPage.lengths.short}</option>
                <option value="medium">{dict.aiPage.lengths.medium}</option>
                <option value="detailed">{dict.aiPage.lengths.detailed}</option>
              </select>
            </div>
            <div>
              <label className="block text-xs text-[var(--text-muted)] mb-1">
                {dict.aiPage.outputLanguageLabel}
              </label>
              <select
                value={outputLanguage}
                onChange={(e) => setOutputLanguage(e.target.value as Locale)}
                className="h-10 w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-2.5 text-xs"
              >
                {LOCALES.map((loc) => (
                  <option key={loc} value={loc}>
                    {LOCALE_META[loc].nativeName} ({LOCALE_META[loc].shortLabel})
                  </option>
                ))}
              </select>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading || prompt.trim().length < 3}
            className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-[var(--accent-secondary)] px-4 text-sm font-semibold text-white hover:opacity-95 disabled:opacity-50 transition-opacity"
          >
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
            <span>{loading ? dict.aiPage.generating : dict.aiPage.runAi}</span>
          </button>

          <p className="text-xs leading-relaxed text-[var(--text-muted)]">{dict.aiPage.providerNotice}</p>
        </form>

        <div className="lg:col-span-7 space-y-4">
          <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 flex flex-col justify-between space-y-4 min-h-[380px]">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-hairline)] pb-3">
              <span className="text-xs font-semibold text-[var(--text-secondary)]">
                {dict.toolActions.outputLabel}
              </span>
              <div className="flex flex-wrap items-center gap-2">
                {error ? (
                  <button
                    type="button"
                    onClick={() => runGeneration()}
                    className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[var(--border-hairline)] px-3 text-xs font-medium hover:border-[var(--border-strong)]"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    <span>{dict.aiPage.retry}</span>
                  </button>
                ) : null}
                {output ? (
                  <>
                    <button
                      type="button"
                      onClick={() => downloadOutput('txt')}
                      className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[var(--border-hairline)] px-3 text-xs font-medium hover:border-[var(--border-strong)]"
                    >
                      <Download className="h-3.5 w-3.5" />
                      <span>{dict.aiPage.downloadTxt}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => downloadOutput('md')}
                      className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[var(--border-hairline)] px-3 text-xs font-medium hover:border-[var(--border-strong)]"
                    >
                      <Download className="h-3.5 w-3.5" />
                      <span>{dict.aiPage.downloadMd}</span>
                    </button>
                  </>
                ) : null}
                <CopyButton value={output} label={dict.toolActions.copy} copiedLabel={dict.toolActions.copied} />
              </div>
            </div>

            <div className="flex-1 overflow-auto">
              {error ? (
                <div className="rounded-lg border border-rose-300 dark:border-rose-800 bg-rose-50/60 dark:bg-rose-950/20 p-4 text-sm text-rose-700 dark:text-rose-300">
                  {error}
                </div>
              ) : output ? (
                <div dir="auto" className="whitespace-pre-wrap text-sm leading-relaxed text-[var(--text-primary)]">
                  {output}
                </div>
              ) : (
                <div className="h-full flex items-center justify-center py-12 text-center text-sm text-[var(--text-muted)]">
                  {dict.aiPage.emptyOutput}
                </div>
              )}
            </div>
          </div>

          <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-xs font-semibold text-[var(--text-secondary)]">
                <History className="h-3.5 w-3.5" />
                <span>{dict.aiPage.historyHeading}</span>
              </div>
              {history.length > 0 ? (
                <button
                  type="button"
                  onClick={clearHistory}
                  className="inline-flex items-center gap-1 text-xs text-[var(--text-muted)] hover:text-rose-600"
                >
                  <Trash2 className="h-3 w-3" />
                  <span>{dict.aiPage.clearHistory}</span>
                </button>
              ) : null}
            </div>
            {history.length === 0 ? (
              <p className="text-xs text-[var(--text-muted)]">{dict.aiPage.historyEmpty}</p>
            ) : (
              <div className="divide-y divide-[var(--border-hairline)]">
                {history.map((item) => (
                  <div key={item.id} className="py-2 flex items-center justify-between gap-3 text-xs">
                    <div className="min-w-0">
                      <div dir="auto" className="font-medium text-[var(--text-primary)] truncate">
                        {item.prompt}
                      </div>
                      <div className="font-mono text-[11px] text-[var(--text-muted)]">
                        {LOCALE_META[item.outputLanguage]?.shortLabel ?? item.outputLanguage} · {item.createdAt}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setPrompt(item.prompt);
                        setOutput(item.output);
                        setOutputLanguage(item.outputLanguage);
                        setError(null);
                      }}
                      className="shrink-0 rounded border border-[var(--border-hairline)] px-2.5 py-1 font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                    >
                      {dict.aiPage.loadEntry}
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
