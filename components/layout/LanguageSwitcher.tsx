'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { Check, ChevronDown, Globe, Search } from 'lucide-react';
import { LOCALES, LOCALE_META, type Locale } from '@/lib/i18n/config';
import { switchLocalePath } from '@/lib/i18n';
import type { Dictionary } from '@/lib/i18n/types';
import { useApp } from '@/components/providers/AppProviders';

interface LanguageSwitcherProps {
  locale: Locale;
  dict: Dictionary;
  variant?: 'dropdown' | 'grid';
  onSelectComplete?: () => void;
}

function setLocaleCookie(targetLocale: Locale) {
  if (typeof document !== 'undefined') {
    document.cookie = `NEXT_LOCALE=${targetLocale}; path=/; max-age=31536000; SameSite=Lax`;
  }
}

export function LanguageSwitcher({
  locale,
  dict,
  variant = 'dropdown',
  onSelectComplete,
}: LanguageSwitcherProps) {
  const pathname = usePathname() || `/${locale}`;
  const router = useRouter();
  const { user } = useApp();
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState('');
  const [activeIdx, setActiveIdx] = useState(0);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const searchInputRef = useRef<HTMLInputElement | null>(null);

  const filteredLocales = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return [...LOCALES];
    return LOCALES.filter((loc) => {
      const m = LOCALE_META[loc];
      return (
        m.nativeName.toLowerCase().includes(q) ||
        m.englishName.toLowerCase().includes(q) ||
        m.shortLabel.toLowerCase().includes(q) ||
        m.code.toLowerCase().includes(q)
      );
    });
  }, [search]);

  const closeMenu = () => {
    setOpen(false);
    setSearch('');
    setActiveIdx(0);
  };

  const toggleMenu = () => {
    if (open) {
      closeMenu();
    } else {
      setSearch('');
      setActiveIdx(0);
      setOpen(true);
    }
  };

  useEffect(() => {
    if (!open) return;
    const timer = setTimeout(() => {
      searchInputRef.current?.focus();
    }, 20);
    const handlePointerDown = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        closeMenu();
      }
    };
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        closeMenu();
        triggerRef.current?.focus();
      }
    };
    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('keydown', handleEscape);
    return () => {
      clearTimeout(timer);
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('keydown', handleEscape);
    };
  }, [open]);

  const handleSelect = (targetLocale: Locale) => {
    const currentSearch = typeof window !== 'undefined' ? window.location.search : '';
    const nextHref = switchLocalePath(pathname, targetLocale, currentSearch);
    setLocaleCookie(targetLocale);
    if (user && targetLocale !== user.preferredLocale) {
      fetch('/api/auth/me', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ preferredLocale: targetLocale }),
      }).catch(() => {});
    }
    closeMenu();
    onSelectComplete?.();
    router.push(nextHref);
  };

  const handleSearchKeyDown = (e: React.KeyboardEvent) => {
    if (filteredLocales.length === 0) return;
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIdx((prev) => (prev + 1) % filteredLocales.length);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIdx((prev) => (prev - 1 + filteredLocales.length) % filteredLocales.length);
    } else if (e.key === 'Home') {
      e.preventDefault();
      setActiveIdx(0);
    } else if (e.key === 'End') {
      e.preventDefault();
      setActiveIdx(filteredLocales.length - 1);
    } else if (e.key === 'Enter') {
      e.preventDefault();
      const target = filteredLocales[Math.min(activeIdx, filteredLocales.length - 1)];
      if (target) handleSelect(target);
    }
  };

  if (variant === 'grid') {
    return (
      <div role="group" aria-label={dict.nav.language} className="grid grid-cols-2 gap-1.5 w-full">
        {LOCALES.map((loc) => {
          const meta = LOCALE_META[loc];
          const active = locale === loc;
          return (
            <button
              key={loc}
              type="button"
              onClick={() => handleSelect(loc)}
              aria-current={active ? 'true' : undefined}
              className={`flex items-center justify-between gap-2 rounded-lg border px-2.5 py-2 text-xs transition-colors ${
                active
                  ? 'border-[var(--text-primary)] bg-[var(--text-primary)] text-[var(--bg-canvas)] font-semibold'
                  : 'border-[var(--border-hairline)] bg-[var(--bg-canvas)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              <span className="inline-flex items-center gap-1.5 min-w-0">
                <span aria-hidden="true" className="shrink-0">{meta.flag}</span>
                <span className="truncate">{meta.nativeName}</span>
              </span>
              <span className="font-mono text-[10px] opacity-80 shrink-0">{meta.shortLabel}</span>
            </button>
          );
        })}
      </div>
    );
  }

  return (
    <div ref={containerRef} className="relative inline-block">
      <button
        ref={triggerRef}
        type="button"
        onClick={toggleMenu}
        aria-expanded={open}
        aria-haspopup="listbox"
        aria-label={dict.nav.selectLanguage}
        className="inline-flex h-10 items-center gap-1 sm:gap-1.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-2 sm:px-3 text-xs font-medium text-[var(--text-primary)] hover:border-[var(--border-strong)] transition-colors whitespace-nowrap shrink-0"
      >
        <Globe className="hidden sm:inline-block h-3.5 w-3.5 text-[var(--text-muted)]" aria-hidden="true" />
        <span aria-hidden="true" className="text-sm leading-none">{LOCALE_META[locale].flag}</span>
        <span className="font-mono font-semibold">{LOCALE_META[locale].shortLabel}</span>
        <span className="hidden md:inline text-[var(--text-secondary)]">
          · {LOCALE_META[locale].nativeName}
        </span>
        <ChevronDown
          className={`h-3.5 w-3.5 text-[var(--text-muted)] transition-transform ${open ? 'rotate-180' : ''}`}
          aria-hidden="true"
        />
      </button>

      {open ? (
        <div className="fixed inset-x-3 top-[60px] sm:inset-auto sm:top-auto sm:absolute sm:end-0 sm:mt-2 sm:w-72 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-2 shadow-lg z-50 space-y-2">
          <div className="relative flex items-center">
            <Search className="pointer-events-none absolute start-2.5 h-3.5 w-3.5 text-[var(--text-muted)]" aria-hidden="true" />
            <input
              ref={searchInputRef}
              type="search"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setActiveIdx(0);
              }}
              onKeyDown={handleSearchKeyDown}
              placeholder={dict.nav.searchLanguagePlaceholder}
              aria-label={dict.nav.searchLanguagePlaceholder}
              className="h-9 sm:h-8 w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] ps-8 pe-2.5 text-xs text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent-primary)] focus:outline-none"
            />
          </div>

          <div
            role="listbox"
            aria-label={dict.nav.selectLanguage}
            className="max-h-72 overflow-y-auto space-y-0.5 pe-0.5"
          >
            {filteredLocales.length === 0 ? (
              <div className="py-6 text-center text-xs text-[var(--text-muted)]">
                {dict.nav.noLanguageMatch}
              </div>
            ) : (
              filteredLocales.map((loc, idx) => {
                const meta = LOCALE_META[loc];
                const active = locale === loc;
                const focused = idx === activeIdx;
                return (
                  <button
                    key={loc}
                    type="button"
                    role="option"
                    aria-selected={active}
                    onClick={() => handleSelect(loc)}
                    onMouseEnter={() => setActiveIdx(idx)}
                    className={`flex w-full items-center justify-between gap-2 rounded-lg px-2.5 py-2.5 sm:py-2 text-start text-xs transition-colors ${
                      active || focused
                        ? 'bg-[var(--bg-surface-muted)] text-[var(--text-primary)]'
                        : 'text-[var(--text-secondary)] hover:bg-[var(--bg-surface-muted)] hover:text-[var(--text-primary)]'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span aria-hidden="true" className="text-sm shrink-0">
                        {meta.flag}
                      </span>
                      <div className="min-w-0">
                        <div className={`truncate text-[var(--text-primary)] ${active ? 'font-semibold' : ''}`}>
                          {meta.nativeName}
                        </div>
                        <div className="truncate text-[10px] text-[var(--text-muted)]">
                          {meta.englishName}
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <span className="inline-flex w-7 justify-center rounded border border-[var(--border-hairline)] bg-[var(--bg-canvas)] py-0.5 font-mono text-[10px] text-[var(--text-muted)]">
                        {meta.shortLabel}
                      </span>
                      {active ? (
                        <Check className="h-3.5 w-3.5 text-[var(--accent-primary)]" aria-hidden="true" />
                      ) : null}
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </div>
      ) : null}
    </div>
  );
}
