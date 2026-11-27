export const LOCALES = [
  'en',
  'ru',
  'hy',
  'es',
  'zh-CN',
  'hi',
  'ar',
  'fr',
  'de',
  'pt',
  'ja',
  'ko',
  'it',
] as const;

export type Locale = (typeof LOCALES)[number];

export const DEFAULT_LOCALE: Locale = 'en';

export type LocaleDirection = 'ltr' | 'rtl';

export interface LocaleMeta {
  code: Locale;
  shortLabel: string;
  flag: string;
  nativeName: string;
  englishName: string;
  dir: LocaleDirection;
  hrefLang: string;
  ogLocale: string;
}

export const LOCALE_META: Record<Locale, LocaleMeta> = {
  en: {
    code: 'en',
    shortLabel: 'EN',
    flag: '🇺🇸',
    nativeName: 'English',
    englishName: 'English',
    dir: 'ltr',
    hrefLang: 'en',
    ogLocale: 'en_US',
  },
  ru: {
    code: 'ru',
    shortLabel: 'RU',
    flag: '🇷🇺',
    nativeName: 'Русский',
    englishName: 'Russian',
    dir: 'ltr',
    hrefLang: 'ru',
    ogLocale: 'ru_RU',
  },
  hy: {
    code: 'hy',
    shortLabel: 'HY',
    flag: '🇦🇲',
    nativeName: 'Հայերեն',
    englishName: 'Armenian',
    dir: 'ltr',
    hrefLang: 'hy',
    ogLocale: 'hy_AM',
  },
  es: {
    code: 'es',
    shortLabel: 'ES',
    flag: '🇪🇸',
    nativeName: 'Español',
    englishName: 'Spanish',
    dir: 'ltr',
    hrefLang: 'es',
    ogLocale: 'es_ES',
  },
  'zh-CN': {
    code: 'zh-CN',
    shortLabel: 'ZH',
    flag: '🇨🇳',
    nativeName: '简体中文',
    englishName: 'Simplified Chinese',
    dir: 'ltr',
    hrefLang: 'zh-Hans',
    ogLocale: 'zh_CN',
  },
  hi: {
    code: 'hi',
    shortLabel: 'HI',
    flag: '🇮🇳',
    nativeName: 'हिन्दी',
    englishName: 'Hindi',
    dir: 'ltr',
    hrefLang: 'hi',
    ogLocale: 'hi_IN',
  },
  ar: {
    code: 'ar',
    shortLabel: 'AR',
    flag: '🇸🇦',
    nativeName: 'العربية',
    englishName: 'Arabic',
    dir: 'rtl',
    hrefLang: 'ar',
    ogLocale: 'ar_SA',
  },
  fr: {
    code: 'fr',
    shortLabel: 'FR',
    flag: '🇫🇷',
    nativeName: 'Français',
    englishName: 'French',
    dir: 'ltr',
    hrefLang: 'fr',
    ogLocale: 'fr_FR',
  },
  de: {
    code: 'de',
    shortLabel: 'DE',
    flag: '🇩🇪',
    nativeName: 'Deutsch',
    englishName: 'German',
    dir: 'ltr',
    hrefLang: 'de',
    ogLocale: 'de_DE',
  },
  pt: {
    code: 'pt',
    shortLabel: 'PT',
    flag: '🇵🇹',
    nativeName: 'Português',
    englishName: 'Portuguese',
    dir: 'ltr',
    hrefLang: 'pt',
    ogLocale: 'pt_PT',
  },
  ja: {
    code: 'ja',
    shortLabel: 'JA',
    flag: '🇯🇵',
    nativeName: '日本語',
    englishName: 'Japanese',
    dir: 'ltr',
    hrefLang: 'ja',
    ogLocale: 'ja_JP',
  },
  ko: {
    code: 'ko',
    shortLabel: 'KO',
    flag: '🇰🇷',
    nativeName: '한국어',
    englishName: 'Korean',
    dir: 'ltr',
    hrefLang: 'ko',
    ogLocale: 'ko_KR',
  },
  it: {
    code: 'it',
    shortLabel: 'IT',
    flag: '🇮🇹',
    nativeName: 'Italiano',
    englishName: 'Italian',
    dir: 'ltr',
    hrefLang: 'it',
    ogLocale: 'it_IT',
  },
};

export function isValidLocale(value: string): value is Locale {
  return (LOCALES as readonly string[]).includes(value);
}

export function normalizeLocale(value?: string | null): Locale {
  if (value && isValidLocale(value)) return value;
  return DEFAULT_LOCALE;
}

export function isRtlLocale(locale: Locale): boolean {
  return LOCALE_META[locale].dir === 'rtl';
}
