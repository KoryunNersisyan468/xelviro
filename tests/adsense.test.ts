import { describe, expect, it } from 'vitest';
import {
  DEFAULT_ADVERTISING_CONFIG,
  isPathExcludedFromAds,
  isValidAdSlotId,
  isValidPublisherId,
  normalizePathWithoutLocale,
  resolveEffectiveAdvertisingConfig,
} from '@/lib/advertising/config';
import { TOOL_REGISTRY } from '@/lib/tools/registry';
import { getToolGuide, TOOL_GUIDES } from '@/lib/tools/guides';
import { LOCALES, LOCALE_META } from '@/lib/i18n/config';
import { buildAlternates, getDictionary } from '@/lib/i18n';

describe('AdSense Readiness, Consent Defaults & 13-Language SEO Guides', () => {
  it('validates Google AdSense publisher IDs and numeric slot IDs strictly', () => {
    expect(isValidPublisherId('ca-pub-1234567890123456')).toBe(true);
    expect(isValidPublisherId('ca-pub-12345')).toBe(false);
    expect(isValidPublisherId('pub-1234567890123456')).toBe(false);
    expect(isValidPublisherId('')).toBe(false);

    expect(isValidAdSlotId('')).toBe(true);
    expect(isValidAdSlotId('1234567890')).toBe(true);
    expect(isValidAdSlotId('abc123')).toBe(false);
  });

  it('keeps advertising disabled and consent-gated by default', () => {
    const resolved = resolveEffectiveAdvertisingConfig();
    expect(resolved.enabled).toBe(false);
    expect(resolved.requireConsent).toBe(true);
    expect(resolved.publisherId).toBe('');
  });

  it('normalizes paths and excludes auth, admin, dashboard, legal routes across all 13 locales', () => {
    expect(normalizePathWithoutLocale('/zh-CN/tools/json-formatter')).toBe('/tools/json-formatter');
    expect(normalizePathWithoutLocale('/ar/privacy-policy')).toBe('/privacy-policy');
    expect(normalizePathWithoutLocale('/de/tools/sql-formatter')).toBe('/tools/sql-formatter');
    expect(normalizePathWithoutLocale('/ko/cookie-settings')).toBe('/cookie-settings');
    expect(normalizePathWithoutLocale('/es')).toBe('/');

    const cfg = {
      ...DEFAULT_ADVERTISING_CONFIG,
      excludedPaths: ['/pricing'],
      excludedTools: ['password-generator'],
    };

    expect(isPathExcludedFromAds('/en/login', cfg)).toBe(true);
    expect(isPathExcludedFromAds('/ru/register', cfg)).toBe(true);
    expect(isPathExcludedFromAds('/hy/admin', cfg)).toBe(true);
    expect(isPathExcludedFromAds('/es/dashboard', cfg)).toBe(true);
    expect(isPathExcludedFromAds('/zh-CN/privacy-policy', cfg)).toBe(true);
    expect(isPathExcludedFromAds('/hi/cookie-settings', cfg)).toBe(true);
    expect(isPathExcludedFromAds('/ar/contact', cfg)).toBe(true);
    expect(isPathExcludedFromAds('/fr/pricing', cfg)).toBe(true);
    expect(isPathExcludedFromAds('/de/login', cfg)).toBe(true);
    expect(isPathExcludedFromAds('/pt/privacy-policy', cfg)).toBe(true);
    expect(isPathExcludedFromAds('/ja/admin', cfg)).toBe(true);
    expect(isPathExcludedFromAds('/ko/dashboard', cfg)).toBe(true);
    expect(isPathExcludedFromAds('/it/pricing', cfg)).toBe(true);
    expect(isPathExcludedFromAds('/en/tools/password-generator', cfg)).toBe(true);

    expect(isPathExcludedFromAds('/ar/tools/json-formatter', cfg)).toBe(false);
    expect(isPathExcludedFromAds('/ja/tools/markdown-editor', cfg)).toBe(false);
    expect(isPathExcludedFromAds('/zh-CN/blog/best-free-online-developer-tools', cfg)).toBe(false);
  });

  it('provides unique 13-language tool guides (SEO meta, steps, example, FAQs) for all 50 tools', () => {
    expect(Object.keys(TOOL_GUIDES)).toHaveLength(50);

    const seenTitles = new Set<string>();
    const seenDescriptions = new Set<string>();

    for (const tool of TOOL_REGISTRY) {
      const guide = getToolGuide(tool.slug);
      expect(guide).toBeDefined();
      if (!guide) continue;

      expect(guide.faqs.length).toBeGreaterThanOrEqual(2);
      expect(guide.relatedBlogSlugs.length).toBeGreaterThanOrEqual(1);

      for (const loc of LOCALES) {
        expect(guide.seoTitle[loc].trim().length).toBeGreaterThan(8);
        expect(guide.seoDescription[loc].trim().length).toBeGreaterThan(20);
        expect(guide.explanation[loc].trim().length).toBeGreaterThan(30);
        expect(guide.howToSteps[loc].length).toBeGreaterThanOrEqual(3);
        expect(guide.example.input[loc].trim().length).toBeGreaterThan(0);
        expect(guide.example.output[loc].trim().length).toBeGreaterThan(0);
        expect(guide.example.note[loc].trim().length).toBeGreaterThan(6);

        const titleKey = `${loc}:${guide.seoTitle[loc]}`;
        const descKey = `${loc}:${guide.seoDescription[loc]}`;
        expect(seenTitles.has(titleKey)).toBe(false);
        expect(seenDescriptions.has(descKey)).toBe(false);
        seenTitles.add(titleKey);
        seenDescriptions.add(descKey);
      }
    }
  });

  it('generates self-referencing canonicals and full 13-language hreflang alternates', () => {
    const base = 'https://xelviro.example.com';
    const zhAlt = buildAlternates('/tools/json-formatter', base, 'zh-CN');
    expect(zhAlt.canonical).toBe(`${base}/zh-CN/tools/json-formatter`);
    for (const loc of LOCALES) {
      expect(zhAlt.languages[LOCALE_META[loc].hrefLang]).toBe(`${base}/${loc}/tools/json-formatter`);
    }
    expect(zhAlt.languages['zh-Hans']).toBe(`${base}/zh-CN/tools/json-formatter`);
    expect(zhAlt.languages.ar).toBe(`${base}/ar/tools/json-formatter`);
    expect(zhAlt.languages.de).toBe(`${base}/de/tools/json-formatter`);
    expect(zhAlt.languages.ja).toBe(`${base}/ja/tools/json-formatter`);
    expect(zhAlt.languages['x-default']).toBe(`${base}/en/tools/json-formatter`);
  });

  it('contains complete 13-language translations for consent, legal, help, workbench, admin, and 404 copy', () => {
    expect(LOCALES).toHaveLength(13);
    expect(LOCALE_META.ar.dir).toBe('rtl');
    expect(LOCALE_META.en.dir).toBe('ltr');

    for (const loc of LOCALES) {
      const dict = getDictionary(loc);
      expect(dict.consent.acceptAll.length).toBeGreaterThan(1);
      expect(dict.consent.rejectAll.length).toBeGreaterThan(1);
      expect(dict.consent.customize.length).toBeGreaterThan(1);
      expect(dict.staticPages.cookiePolicySections.length).toBeGreaterThanOrEqual(3);
      expect(dict.staticPages.disclaimerSections.length).toBeGreaterThanOrEqual(3);
      expect(dict.staticPages.helpFaqs.length).toBeGreaterThanOrEqual(3);
      expect(dict.notFound.title.length).toBeGreaterThan(3);
      expect(dict.workbench.saveToTape.length).toBeGreaterThan(1);
      expect(dict.workbench.markdownSourceLabel.length).toBeGreaterThan(1);
      expect(dict.workbench.pomodoroFocusLabel.length).toBeGreaterThan(1);
      expect(dict.admin.ads.configTitle.length).toBeGreaterThan(3);
    }
  });
});
