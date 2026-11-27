import type { Metadata } from 'next';
import { LOCALES, LOCALE_META, type Locale } from '@/lib/i18n/config';
import { buildAlternates } from '@/lib/i18n';

export const OG_IMAGE_PATH = '/brand/xelviro-og-preview.png';

export function getBaseUrl(): string {
  const raw = process.env.APP_URL || process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';
  return raw.replace(/\/+$/, '');
}

export interface LocalizedMetadataInput {
  locale: Locale;
  pathWithoutLocale: string;
  title: string;
  description: string;
  absoluteTitle?: boolean;
  type?: 'website' | 'article';
  publishedTime?: string;
  noIndex?: boolean;
}

export function buildPageMetadata({
  locale,
  pathWithoutLocale,
  title,
  description,
  absoluteTitle = false,
  type = 'website',
  publishedTime,
  noIndex = false,
}: LocalizedMetadataInput): Metadata {
  const baseUrl = getBaseUrl();
  const cleanPath = pathWithoutLocale.startsWith('/') ? pathWithoutLocale : `/${pathWithoutLocale}`;
  const suffix = cleanPath === '/' ? '' : cleanPath;
  const canonicalUrl = `${baseUrl}/${locale}${suffix}`;
  const alternates = noIndex ? undefined : buildAlternates(cleanPath, baseUrl, locale);
  const fullOgTitle = absoluteTitle || title.includes('XELVIRO') ? title : `${title} · XELVIRO`;

  return {
    title: absoluteTitle ? { absolute: title } : title,
    description,
    alternates,
    robots: noIndex
      ? {
          index: false,
          follow: false,
          googleBot: { index: false, follow: false },
        }
      : {
          index: true,
          follow: true,
          googleBot: {
            index: true,
            follow: true,
            'max-snippet': -1,
            'max-image-preview': 'large',
            'max-video-preview': -1,
          },
        },
    openGraph: noIndex
      ? undefined
      : {
          title: fullOgTitle,
          description,
          url: canonicalUrl,
          siteName: 'XELVIRO',
          locale: LOCALE_META[locale].ogLocale,
          alternateLocale: LOCALES.filter((l) => l !== locale).map((l) => LOCALE_META[l].ogLocale),
          type,
          ...(type === 'article' && publishedTime ? { publishedTime } : {}),
          images: [
            {
              url: OG_IMAGE_PATH,
              width: 1200,
              height: 630,
              alt: 'XELVIRO — Tools · AI · Workspace',
            },
          ],
        },
    twitter: noIndex
      ? undefined
      : {
          card: 'summary_large_image',
          title: fullOgTitle,
          description,
          images: [OG_IMAGE_PATH],
        },
  };
}

export interface BreadcrumbNode {
  name: string;
  url: string;
}

export function buildBreadcrumbJsonLd(items: BreadcrumbNode[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, idx) => ({
      '@type': 'ListItem',
      position: idx + 1,
      name: item.name,
      item: item.url,
    })),
  };
}

export function buildOrganizationJsonLd(baseUrl: string) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: 'XELVIRO',
    url: baseUrl,
    logo: `${baseUrl}/brand/xelviro-mark.png`,
  };
}

export function buildWebSiteJsonLd(baseUrl: string, locale: Locale, description: string) {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: 'XELVIRO',
    url: `${baseUrl}/${locale}`,
    inLanguage: LOCALE_META[locale].hrefLang,
    description,
    potentialAction: {
      '@type': 'SearchAction',
      target: `${baseUrl}/${locale}/tools?q={search_term_string}`,
      'query-input': 'required name=search_term_string',
    },
  };
}

export function buildWebPageJsonLd({
  url,
  name,
  description,
  locale,
}: {
  url: string;
  name: string;
  description: string;
  locale: Locale;
}) {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    url,
    name,
    description,
    inLanguage: LOCALE_META[locale].hrefLang,
  };
}

export function buildSoftwareApplicationJsonLd({
  name,
  description,
  url,
  locale,
  applicationCategory = 'UtilitiesApplication',
}: {
  name: string;
  description: string;
  url: string;
  locale: Locale;
  applicationCategory?: string;
}) {
  return {
    '@context': 'https://schema.org',
    '@type': 'SoftwareApplication',
    name,
    description,
    url,
    inLanguage: LOCALE_META[locale].hrefLang,
    applicationCategory,
    operatingSystem: 'All',
    isAccessibleForFree: true,
    offers: {
      '@type': 'Offer',
      price: '0',
      priceCurrency: 'USD',
    },
  };
}

export function buildArticleJsonLd({
  url,
  headline,
  description,
  datePublished,
  locale,
  baseUrl,
}: {
  url: string;
  headline: string;
  description: string;
  datePublished: string;
  locale: Locale;
  baseUrl: string;
}) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Article',
    mainEntityOfPage: url,
    headline,
    description,
    datePublished,
    inLanguage: LOCALE_META[locale].hrefLang,
    image: `${baseUrl}${OG_IMAGE_PATH}`,
    author: {
      '@type': 'Organization',
      name: 'XELVIRO',
      url: baseUrl,
    },
    publisher: {
      '@type': 'Organization',
      name: 'XELVIRO',
      logo: {
        '@type': 'ImageObject',
        url: `${baseUrl}/brand/xelviro-mark.png`,
      },
    },
  };
}

export function buildFaqJsonLd(items: Array<{ question: string; answer: string }>) {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: items.map((faq) => ({
      '@type': 'Question',
      name: faq.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: faq.answer,
      },
    })),
  };
}
