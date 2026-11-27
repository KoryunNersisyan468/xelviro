'use client';

import React, { useState } from 'react';
import { Download, Share, X } from 'lucide-react';
import { usePWAInstall } from '@/hooks/usePWAInstall';

interface PWAInstallButtonProps {
  label: string;
  iosHint: string;
  variant?: 'compact' | 'footer';
}

export function PWAInstallButton({ label, iosHint, variant = 'compact' }: PWAInstallButtonProps) {
  const { canInstall, isIOS, promptInstall } = usePWAInstall();
  const [showIosGuide, setShowIosGuide] = useState(false);

  if (!canInstall && !isIOS) return null;

  const handleClick = async () => {
    if (canInstall) {
      await promptInstall();
    } else if (isIOS) {
      setShowIosGuide((v) => !v);
    }
  };

  return (
    <div className="relative inline-block">
      <button
        type="button"
        onClick={handleClick}
        className={
          variant === 'footer'
            ? 'inline-flex h-9 items-center gap-1.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 text-xs font-medium text-[var(--text-primary)] hover:border-[var(--accent-primary)] transition-colors whitespace-nowrap'
            : 'inline-flex h-9 items-center gap-1.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-2.5 text-xs font-medium text-[var(--text-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)] transition-colors whitespace-nowrap'
        }
      >
        <Download className="h-3.5 w-3.5 text-[var(--accent-primary)]" aria-hidden="true" />
        <span>{label}</span>
      </button>

      {showIosGuide && isIOS ? (
        <div
          role="dialog"
          aria-label={label}
          className="absolute bottom-full mb-2 start-0 z-50 w-64 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-3 shadow-lg text-xs text-[var(--text-secondary)] space-y-2"
        >
          <div className="flex items-center justify-between font-semibold text-[var(--text-primary)]">
            <span className="inline-flex items-center gap-1.5">
              <Share className="h-3.5 w-3.5 text-[var(--accent-primary)]" />
              <span>{label}</span>
            </span>
            <button
              type="button"
              onClick={() => setShowIosGuide(false)}
              className="text-[var(--text-muted)] hover:text-[var(--text-primary)]"
              aria-label="Close"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
          <p className="leading-relaxed">{iosHint}</p>
        </div>
      ) : null}
    </div>
  );
}
