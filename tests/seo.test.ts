import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { LOCALES, LOCALE_META } from '@/lib/i18n/config';
import { buildAlternates, getDictionary } from '@/lib/i18n';
import {
  buildArticleJsonLd,
  buildBreadcrumbJsonLd,
  buildFaqJsonLd,
  buildOrganizationJsonLd,
  buildPageMetadata,
  buildSoftwareApplicationJsonLd,
  buildWebSiteJsonLd,
} from '@/lib/seo/metadata';

describe('XELVIRO International SEO & Metadata Integrity', () => {
  it('provides localized SEO metadata and tool capability keys across all 13 locales', () => {
    for (const loc of LOCALES) {
      const dict = getDictionary(loc);
      expect(dict.seo.homeTitle).toContain('XELVIRO');
      expect(dict.seo.homeDescription.trim().length).toBeGreaterThan(40);
      expect(dict.seo.breadcrumbsHome.trim().length).toBeGreaterThan(0);
      expect(dict.seo.aiStudioAlt.trim().length).toBeGreaterThan(10);
      expect(dict.seo.keyCapabilitiesHeading.trim().length).toBeGreaterThan(2);
      expect(dict.seo.browseCategoryLabel.trim().length).toBeGreaterThan(2);
      expect(dict.seo.browseExploreLabel.trim().length).toBeGreaterThan(2);
      expect(dict.seo.toolCapabilities.developer.length).toBeGreaterThanOrEqual(2);
      expect(dict.seo.toolCapabilities.social.length).toBeGreaterThanOrEqual(2);
      expect(dict.seo.toolCapabilities['image-design'].length).toBeGreaterThanOrEqual(2);
      expect(dict.seo.toolCapabilities.business.length).toBeGreaterThanOrEqual(2);
      expect(dict.seo.toolCapabilities.education.length).toBeGreaterThanOrEqual(2);
    }
  });

  it('builds self-referencing canonical, 13 hreflang alternates + x-default, and OG/Twitter metadata', () => {
    const meta = buildPageMetadata({
      locale: 'ar',
      pathWithoutLocale: '/tools/json-formatter',
      title: 'JSON Formatter',
      description: 'Format and validate JSON cleanly.',
    });

    expect(meta.alternates?.canonical).toContain('/ar/tools/json-formatter');
    const langs = meta.alternates?.languages as Record<string, string>;
    for (const loc of LOCALES) {
      const hrefLang = LOCALE_META[loc].hrefLang;
      expect(langs[hrefLang]).toContain(`/${loc}/tools/json-formatter`);
    }
    expect(langs['x-default']).toContain('/en/tools/json-formatter');
    expect(meta.openGraph).toBeDefined();
    expect(meta.twitter).toBeDefined();
    expect((meta.robots as { index?: boolean; follow?: boolean })?.index).toBe(true);
    expect((meta.robots as { index?: boolean; follow?: boolean })?.follow).toBe(true);
  });

  it('builds bidirectional hreflang maps across every locale including zh-Hans', () => {
    const alt = buildAlternates('/explore', 'https://xelviro.example', 'ja');
    expect(alt.canonical).toBe('https://xelviro.example/ja/explore');
    expect(Object.keys(alt.languages)).toHaveLength(LOCALES.length + 1);
    expect(alt.languages['zh-Hans']).toBe('https://xelviro.example/zh-CN/explore');
    expect(alt.languages['x-default']).toBe('https://xelviro.example/en/explore');
  });

  it('locks down noIndex routes without canonical leakage or OpenGraph tags', () => {
    const meta = buildPageMetadata({
      locale: 'en',
      pathWithoutLocale: '/login',
      title: 'Sign in',
      description: 'Sign in to your account.',
      noIndex: true,
    });

    expect(meta.alternates).toBeUndefined();
    expect(meta.openGraph).toBeUndefined();
    expect(meta.twitter).toBeUndefined();
    expect((meta.robots as { index?: boolean; follow?: boolean })?.index).toBe(false);
    expect((meta.robots as { index?: boolean; follow?: boolean })?.follow).toBe(false);
  });

  it('emits truthful Schema.org JSON-LD without fabricated ratings or reviews', () => {
    const org = buildOrganizationJsonLd('https://xelviro.example');
    const site = buildWebSiteJsonLd('https://xelviro.example', 'en', 'Workspace');
    const app = buildSoftwareApplicationJsonLd({
      name: 'JSON Formatter',
      description: 'Validate and format JSON',
      url: 'https://xelviro.example/en/tools/json-formatter',
      locale: 'en',
    });
    const article = buildArticleJsonLd({
      url: 'https://xelviro.example/en/blog/json-guide',
      headline: 'JSON Guide',
      description: 'Learn JSON',
      datePublished: '2026-01-15',
      locale: 'en',
      baseUrl: 'https://xelviro.example',
    });
    const crumbs = buildBreadcrumbJsonLd([
      { name: 'Home', url: 'https://xelviro.example/en' },
      { name: 'Tools', url: 'https://xelviro.example/en/tools' },
    ]);
    const faq = buildFaqJsonLd([{ question: 'Q?', answer: 'A.' }]);

    expect(org['@type']).toBe('Organization');
    expect(site['@type']).toBe('WebSite');
    expect(app['@type']).toBe('SoftwareApplication');
    expect('aggregateRating' in app).toBe(false);
    expect('review' in app).toBe(false);
    expect(article['@type']).toBe('Article');
    expect(crumbs.itemListElement).toHaveLength(2);
    expect(faq.mainEntity).toHaveLength(1);
  });

  it('keeps the standalone LanguageSwitcher visible on mobile viewports outside the hamburger drawer', () => {
    const switcherSrc = fs.readFileSync(
      path.join(process.cwd(), 'components/layout/LanguageSwitcher.tsx'),
      'utf8'
    );
    expect(switcherSrc).toContain('ref={containerRef} className="relative inline-block"');
    expect(switcherSrc).toContain('fixed inset-x-3');
  });
});
