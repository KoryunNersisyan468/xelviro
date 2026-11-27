import React from 'react';
import Link from 'next/link';
import { ArrowLeft, Compass, HelpCircle } from 'lucide-react';
import { getDictionary } from '@/lib/i18n';

export default function RootNotFound() {
  const dict = getDictionary('en');

  return (
    <div className="min-h-screen flex items-center justify-center bg-[var(--bg-canvas)] text-[var(--text-primary)] px-4 py-16">
      <div className="max-w-lg w-full rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-8 space-y-6">
        <div className="space-y-2">
          <p className="text-xs font-mono uppercase tracking-wider text-[var(--accent-primary)]">
            404 · HTTP Not Found
          </p>
          <h1 className="text-2xl font-bold tracking-tight">{dict.notFound.title}</h1>
          <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
            {dict.notFound.subtitle}
          </p>
        </div>

        <div className="flex flex-wrap gap-3 pt-2">
          <Link
            href="/en"
            className="inline-flex h-10 items-center gap-2 rounded-lg bg-[var(--accent-primary)] px-4 text-xs font-semibold text-white hover:bg-[var(--accent-primary-hover)] whitespace-nowrap"
          >
            <ArrowLeft className="h-3.5 w-3.5 rtl:rotate-180" />
            <span>{dict.notFound.backHome}</span>
          </Link>
          <Link
            href="/en/tools"
            className="inline-flex h-10 items-center gap-2 rounded-lg border border-[var(--border-strong)] px-4 text-xs font-semibold hover:bg-[var(--bg-surface-muted)] whitespace-nowrap"
          >
            <Compass className="h-3.5 w-3.5" />
            <span>{dict.notFound.browseTools}</span>
          </Link>
          <Link
            href="/en/help"
            className="inline-flex h-10 items-center gap-2 rounded-lg border border-[var(--border-hairline)] px-4 text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] whitespace-nowrap"
          >
            <HelpCircle className="h-3.5 w-3.5" />
            <span>{dict.notFound.openHelp}</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
