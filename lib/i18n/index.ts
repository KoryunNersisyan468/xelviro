import { DEFAULT_LOCALE, LOCALES, LOCALE_META, isValidLocale, type Locale } from './config';
import { en } from './dictionaries/en';
import { ru } from './dictionaries/ru';
import { hy } from './dictionaries/hy';
import { es } from './dictionaries/es';
import { zhCN } from './dictionaries/zh-CN';
import { hi } from './dictionaries/hi';
import { ar } from './dictionaries/ar';
import { fr } from './dictionaries/fr';
import { de } from './dictionaries/de';
import { pt } from './dictionaries/pt';
import { ja } from './dictionaries/ja';
import { ko } from './dictionaries/ko';
import { it } from './dictionaries/it';
import type { Dictionary } from './types';

export const DICTIONARIES: Record<Locale, Dictionary> = {
  en,
  ru,
  hy,
  es,
  'zh-CN': zhCN,
  hi,
  ar,
  fr,
  de,
  pt,
  ja,
  ko,
  it,
};

export function getDictionary(locale: Locale): Dictionary {
  return DICTIONARIES[locale] ?? DICTIONARIES[DEFAULT_LOCALE];
}

export function switchLocalePath(
  pathname: string,
  targetLocale: Locale,
  search?: string | null
): string {
  const segments = pathname.split('/').filter(Boolean);
  let nextPath: string;
  if (segments.length > 0 && isValidLocale(segments[0])) {
    segments[0] = targetLocale;
    nextPath = '/' + segments.join('/');
  } else {
    nextPath = `/${targetLocale}${pathname.startsWith('/') ? pathname : `/${pathname}`}`;
  }

  if (search && search.trim().length > 0) {
    const cleanSearch = search.startsWith('?') ? search : `?${search}`;
    return `${nextPath}${cleanSearch}`;
  }
  return nextPath;
}

export function buildAlternates(
  pathWithoutLocale: string,
  baseUrl: string,
  currentLocale: Locale = DEFAULT_LOCALE
) {
  const clean = pathWithoutLocale.startsWith('/') ? pathWithoutLocale : `/${pathWithoutLocale}`;
  const suffix = clean === '/' ? '' : clean;
  const languages: Record<string, string> = {};
  for (const loc of LOCALES) {
    languages[LOCALE_META[loc].hrefLang] = `${baseUrl}/${loc}${suffix}`;
  }
  languages['x-default'] = `${baseUrl}/${DEFAULT_LOCALE}${suffix}`;
  return {
    canonical: `${baseUrl}/${currentLocale}${suffix}`,
    languages,
  };
}
