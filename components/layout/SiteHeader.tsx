'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  Check,
  Menu,
  Monitor,
  Moon,
  Search,
  Sun,
  X,
  User,
  Shield,
  ArrowRight,
} from 'lucide-react';
import type { Locale } from '@/lib/i18n/config';
import type { Dictionary } from '@/lib/i18n/types';
import { useApp, type ThemePreference } from '@/components/providers/AppProviders';
import { TOOL_REGISTRY } from '@/lib/tools/registry';
import { AI_MODULES } from '@/lib/ai/modules';
import { LanguageSwitcher } from '@/components/layout/LanguageSwitcher';
import { XelviroLogo } from '@/components/brand/XelviroLogo';
import { PWAInstallButton } from '@/components/pwa/PWAInstallButton';

interface SiteHeaderProps {
  locale: Locale;
  dict: Dictionary;
  announcement?: string | null;
}

export function SiteHeader({ locale, dict, announcement }: SiteHeaderProps) {
  const pathname = usePathname() || `/${locale}`;
  const { theme, themePreference, setTheme, user, authLoading } = useApp();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [themeMenuOpen, setThemeMenuOpen] = useState(false);
  const [query, setQuery] = useState('');
  const themeMenuRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!themeMenuOpen) return;
    const onDown = (e: MouseEvent) => {
      if (themeMenuRef.current && !themeMenuRef.current.contains(e.target as Node)) {
        setThemeMenuOpen(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setThemeMenuOpen(false);
    };
    document.addEventListener('mousedown', onDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [themeMenuOpen]);

  useEffect(() => {
    if (!mobileOpen && !searchOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMobileOpen(false);
        setSearchOpen(false);
      }
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [mobileOpen, searchOpen]);

  const searchResults = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return { tools: TOOL_REGISTRY.slice(0, 6), ai: AI_MODULES.slice(0, 3) };
    const tools = TOOL_REGISTRY.filter(
      (t) =>
        t.name[locale].toLowerCase().includes(q) ||
        t.description[locale].toLowerCase().includes(q) ||
        t.keywords[locale].some((k) => k.toLowerCase().includes(q)) ||
        t.slug.includes(q)
    ).slice(0, 8);
    const ai = AI_MODULES.filter(
      (m) =>
        m.name[locale].toLowerCase().includes(q) ||
        m.description[locale].toLowerCase().includes(q)
    ).slice(0, 4);
    return { tools, ai };
  }, [query, locale]);

  const navItems = [
    { href: `/${locale}/tools`, label: dict.nav.tools },
    { href: `/${locale}/ai`, label: dict.nav.aiStudio },
    { href: `/${locale}/categories/developer`, label: dict.nav.categories },
    { href: `/${locale}/explore`, label: dict.nav.explore },
    { href: `/${locale}/blog`, label: dict.nav.blog },
  ];

  return (
    <>
      {announcement ? (
        <div className="bg-[#07182C] dark:bg-[#2166F5] text-white text-xs font-medium py-1.5 px-4 text-center">
          {announcement}
        </div>
      ) : null}

      <header className="sticky top-0 z-40 border-b border-[var(--border-hairline)] bg-[var(--bg-surface)]/92 backdrop-blur-md no-print">
        <div className="mx-auto flex h-14 sm:h-[68px] max-w-7xl items-center justify-between gap-2 sm:gap-4 px-3 sm:px-6 lg:px-8">
          {/* Zone 1: Official XELVIRO Brand Mark & Wordmark */}
          <Link
            href={`/${locale}`}
            aria-label={dict.brand.name}
            className="inline-flex items-center whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2166F5] rounded-lg"
          >
            <XelviroLogo variant="header" />
          </Link>

          {/* Zone 2: Clean Desktop Nav Links */}
          <nav
            aria-label="Primary"
            className="hidden lg:flex items-center gap-7 text-sm font-medium text-[var(--text-secondary)]"
          >
            {navItems.map((item) => {
              const active = pathname === item.href || (item.href !== `/${locale}` && pathname.startsWith(item.href));
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`whitespace-nowrap shrink-0 py-1 transition-colors border-b-2 ${
                    active
                      ? 'border-[var(--accent-primary)] text-[var(--text-primary)]'
                      : 'border-transparent hover:text-[var(--text-primary)] hover:border-[var(--border-strong)]'
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          {/* Zone 3: Compact Functional Controls (Search + Standalone Language SELECT + Theme + Account/Menu) */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                setSearchOpen(true);
              }}
              aria-label={dict.nav.openSearch}
              className="inline-flex h-10 w-10 sm:w-auto items-center justify-center gap-2 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] sm:px-3 text-xs font-medium text-[var(--text-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)] transition-colors whitespace-nowrap shrink-0"
            >
              <Search className="h-4 w-4" aria-hidden="true" />
              <span className="hidden xl:inline">{dict.nav.openSearch}</span>
            </button>

            {/* PWA Install Action */}
            <div className="hidden md:inline-block">
              <PWAInstallButton
                variant="compact"
                label={dict.nav.installApp}
                iosHint={dict.nav.installOnIos}
              />
            </div>

            {/* Standalone Language SELECT Control (Always visible in Header on Mobile & Desktop) */}
            <LanguageSwitcher locale={locale} dict={dict} />

            {/* 3-State Theme Selector (Light / Dark / System) */}
            <div ref={themeMenuRef} className="relative">
              <button
                type="button"
                onClick={() => setThemeMenuOpen((v) => !v)}
                aria-expanded={themeMenuOpen}
                aria-haspopup="menu"
                aria-label={dict.nav.switchTheme}
                className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)] transition-colors shrink-0"
              >
                {themePreference === 'system' ? (
                  <Monitor className="h-4 w-4" aria-hidden="true" />
                ) : theme === 'dark' ? (
                  <Moon className="h-4 w-4" aria-hidden="true" />
                ) : (
                  <Sun className="h-4 w-4" aria-hidden="true" />
                )}
              </button>

              {themeMenuOpen ? (
                <div
                  role="menu"
                  aria-label={dict.nav.switchTheme}
                  className="fixed inset-x-3 top-[60px] sm:inset-auto sm:top-auto sm:absolute sm:end-0 sm:mt-2 sm:w-44 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-1.5 shadow-lg z-50 space-y-0.5"
                >
                  {([
                    { id: 'light' as ThemePreference, label: dict.nav.themeLight, Icon: Sun },
                    { id: 'dark' as ThemePreference, label: dict.nav.themeDark, Icon: Moon },
                    { id: 'system' as ThemePreference, label: dict.nav.themeSystem, Icon: Monitor },
                  ]).map(({ id, label, Icon }) => {
                    const active = themePreference === id;
                    return (
                      <button
                        key={id}
                        type="button"
                        role="menuitemradio"
                        aria-checked={active}
                        onClick={() => {
                          setTheme(id);
                          setThemeMenuOpen(false);
                        }}
                        className={`flex w-full items-center justify-between gap-2 rounded-lg px-2.5 py-2.5 sm:py-2 text-xs transition-colors ${
                          active
                            ? 'bg-[var(--bg-surface-muted)] font-semibold text-[var(--text-primary)]'
                            : 'text-[var(--text-secondary)] hover:bg-[var(--bg-surface-muted)] hover:text-[var(--text-primary)]'
                        }`}
                      >
                        <span className="inline-flex items-center gap-2">
                          <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>{label}</span>
                        </span>
                        {active ? <Check className="h-3.5 w-3.5 text-[var(--accent-primary)]" aria-hidden="true" /> : null}
                      </button>
                    );
                  })}
                </div>
              ) : null}
            </div>

            {/* Account Action */}
            {!authLoading && user ? (
              <div className="hidden sm:flex items-center gap-2">
                {user.role === 'admin' ? (
                  <Link
                    href={`/${locale}/admin`}
                    className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3 text-xs font-medium text-[var(--text-primary)] hover:border-[var(--border-strong)] transition-colors whitespace-nowrap shrink-0"
                  >
                    <Shield className="h-3.5 w-3.5 text-[var(--accent-primary)]" />
                    <span>{dict.nav.admin}</span>
                  </Link>
                ) : null}
                <Link
                  href={`/${locale}/dashboard`}
                  className="inline-flex h-10 items-center gap-2 rounded-lg bg-[var(--text-primary)] px-3.5 text-xs font-medium text-[var(--bg-canvas)] hover:opacity-90 transition-opacity whitespace-nowrap shrink-0"
                >
                  <User className="h-3.5 w-3.5" />
                  <span className="max-w-[110px] truncate">{user.displayName}</span>
                </Link>
              </div>
            ) : (
              <Link
                href={`/${locale}/login`}
                className="hidden sm:inline-flex h-10 items-center rounded-lg bg-[var(--accent-primary)] px-4 text-xs font-semibold text-white hover:bg-[var(--accent-primary-hover)] transition-colors whitespace-nowrap shrink-0"
              >
                {dict.nav.login}
              </Link>
            )}

            {/* Mobile Menu Button */}
            <button
              type="button"
              onClick={() => setMobileOpen((v) => !v)}
              aria-expanded={mobileOpen}
              aria-label={mobileOpen ? dict.nav.closeMenu : dict.nav.menu}
              className="inline-flex lg:hidden h-10 w-10 items-center justify-center rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--text-primary)] hover:border-[var(--border-strong)] transition-colors shrink-0"
            >
              {mobileOpen ? <X className="h-5 w-5" aria-hidden="true" /> : <Menu className="h-5 w-5" aria-hidden="true" />}
            </button>
          </div>
        </div>

        {/* Accessible Mobile Navigation Drawer (Clean nav links + account + install; language switcher stays standalone in header) */}
        {mobileOpen ? (
          <div className="lg:hidden max-h-[calc(100dvh-3.5rem)] overflow-y-auto border-t border-[var(--border-hairline)] bg-[var(--bg-surface)] px-4 py-4 space-y-4 shadow-lg">
            <nav aria-label="Mobile" className="grid gap-1">
              {[...navItems, { href: `/${locale}/pricing`, label: dict.nav.pricing }].map((item) => {
                const active =
                  pathname === item.href ||
                  (item.href !== `/${locale}` && pathname.startsWith(item.href));
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    aria-current={active ? 'page' : undefined}
                    onClick={() => setMobileOpen(false)}
                    className={`flex h-11 items-center justify-between rounded-lg px-3 text-sm font-medium transition-colors ${
                      active
                        ? 'bg-[var(--bg-surface-muted)] text-[var(--text-primary)] font-semibold'
                        : 'text-[var(--text-primary)] hover:bg-[var(--bg-surface-muted)]'
                    }`}
                  >
                    <span>{item.label}</span>
                    <ArrowRight className="h-4 w-4 text-[var(--text-muted)] rtl:rotate-180" aria-hidden="true" />
                  </Link>
                );
              })}
            </nav>

            <div className="pt-3 border-t border-[var(--border-hairline)] flex flex-col gap-3">
              <div className="md:hidden">
                <PWAInstallButton
                  variant="compact"
                  label={dict.nav.installApp}
                  iosHint={dict.nav.installOnIos}
                />
              </div>

              {user ? (
                <div className="flex flex-wrap items-center gap-2">
                  {user.role === 'admin' ? (
                    <Link
                      href={`/${locale}/admin`}
                      onClick={() => setMobileOpen(false)}
                      className="inline-flex h-11 items-center gap-1.5 rounded-lg border border-[var(--border-hairline)] px-4 text-xs font-medium text-[var(--text-primary)]"
                    >
                      <Shield className="h-3.5 w-3.5 text-[var(--accent-primary)]" aria-hidden="true" />
                      <span>{dict.nav.admin}</span>
                    </Link>
                  ) : null}
                  <Link
                    href={`/${locale}/dashboard`}
                    onClick={() => setMobileOpen(false)}
                    className="inline-flex h-11 flex-1 justify-center items-center gap-2 rounded-lg bg-[var(--text-primary)] px-4 text-xs font-medium text-[var(--bg-canvas)]"
                  >
                    <User className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{dict.nav.dashboard}</span>
                  </Link>
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-2">
                  <Link
                    href={`/${locale}/login`}
                    onClick={() => setMobileOpen(false)}
                    className="inline-flex h-11 items-center justify-center rounded-lg border border-[var(--border-hairline)] px-4 text-xs font-medium text-[var(--text-primary)]"
                  >
                    {dict.nav.login}
                  </Link>
                  <Link
                    href={`/${locale}/register`}
                    onClick={() => setMobileOpen(false)}
                    className="inline-flex h-11 items-center justify-center rounded-lg bg-[var(--accent-primary)] px-4 text-xs font-semibold text-white"
                  >
                    {dict.nav.register}
                  </Link>
                </div>
              )}
            </div>
          </div>
        ) : null}
      </header>

      {/* Search Modal */}
      {searchOpen ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={dict.nav.openSearch}
          className="fixed inset-0 z-50 flex items-start justify-center bg-black/50 p-4 pt-16 sm:pt-24"
          onClick={() => setSearchOpen(false)}
        >
          <div
            className="w-full max-w-2xl rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] shadow-xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-3 border-b border-[var(--border-hairline)] px-4 py-3">
              <Search className="h-4 w-4 text-[var(--text-muted)] shrink-0" />
              <input
                type="search"
                autoFocus
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={dict.nav.searchPlaceholder}
                className="w-full bg-transparent text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setSearchOpen(false)}
                aria-label={dict.nav.closeMenu}
                className="inline-flex h-8 w-8 items-center justify-center rounded-md text-[var(--text-muted)] hover:text-[var(--text-primary)]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="max-h-96 overflow-y-auto p-3 space-y-4">
              {searchResults.tools.length === 0 && searchResults.ai.length === 0 ? (
                <p className="py-8 text-center text-sm text-[var(--text-muted)]">
                  {dict.home.noToolsFound}
                </p>
              ) : null}

              {searchResults.tools.length > 0 ? (
                <div>
                  <p className="px-2 pb-1.5 text-xs font-medium text-[var(--text-muted)]">
                    {dict.explore.allInstruments}
                  </p>
                  <div className="divide-y divide-[var(--border-hairline)]">
                    {searchResults.tools.map((tool) => (
                      <Link
                        key={tool.id}
                        href={`/${locale}/tools/${tool.slug}`}
                        onClick={() => setSearchOpen(false)}
                        className="flex items-center justify-between gap-3 px-2 py-2.5 rounded-lg hover:bg-[var(--bg-surface-muted)] transition-colors"
                      >
                        <div className="min-w-0">
                          <div className="text-sm font-medium text-[var(--text-primary)] truncate">
                            {tool.name[locale]}
                          </div>
                          <div className="text-xs text-[var(--text-secondary)] truncate">
                            {tool.description[locale]}
                          </div>
                        </div>
                        <ArrowRight className="h-4 w-4 text-[var(--text-muted)] shrink-0 rtl:rotate-180" />
                      </Link>
                    ))}
                  </div>
                </div>
              ) : null}

              {searchResults.ai.length > 0 ? (
                <div>
                  <p className="px-2 pb-1.5 text-xs font-medium text-[var(--text-muted)]">
                    {dict.explore.aiModules}
                  </p>
                  <div className="divide-y divide-[var(--border-hairline)]">
                    {searchResults.ai.map((mod) => (
                      <Link
                        key={mod.id}
                        href={`/${locale}/ai/${mod.slug}`}
                        onClick={() => setSearchOpen(false)}
                        className="flex items-center justify-between gap-3 px-2 py-2.5 rounded-lg hover:bg-[var(--bg-surface-muted)] transition-colors"
                      >
                        <div className="min-w-0">
                          <div className="text-sm font-medium text-[var(--text-primary)] truncate">
                            {mod.name[locale]}
                          </div>
                          <div className="text-xs text-[var(--text-secondary)] truncate">
                            {mod.description[locale]}
                          </div>
                        </div>
                        <ArrowRight className="h-4 w-4 text-[var(--accent-primary)] shrink-0 rtl:rotate-180" />
                      </Link>
                    ))}
                  </div>
                </div>
              ) : null}
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}
