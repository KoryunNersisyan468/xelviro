import type { Metadata } from 'next';
import { headers } from 'next/headers';
import './globals.css';
import { AppProviders } from '@/components/providers/AppProviders';
import { isValidPublisherId, resolveEffectiveAdvertisingConfig } from '@/lib/advertising/config';
import { DEFAULT_LOCALE, isValidLocale, LOCALE_META, type Locale } from '@/lib/i18n/config';
import { buildOrganizationJsonLd, getBaseUrl, OG_IMAGE_PATH } from '@/lib/seo/metadata';
import { readStore } from '@/lib/server/store';

const appUrl = getBaseUrl();
const googleVerification = (process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION || '').trim();

export const metadata: Metadata = {
  metadataBase: new URL(appUrl),
  title: {
    default: 'XELVIRO — Tools · AI · Workspace',
    template: '%s · XELVIRO',
  },
  description:
    'Your entire digital world. One workspace. Create, explore and accomplish more with 50 browser-local instruments and 8 AI Studio modules across 13 languages.',
  verification: googleVerification ? { google: googleVerification } : undefined,
  appleWebApp: {
    capable: true,
    statusBarStyle: 'default',
    title: 'XELVIRO',
  },
  openGraph: {
    title: 'XELVIRO — Tools · AI · Workspace',
    description:
      '50 browser-local developer, social, design, business, and education utilities paired with 8 AI Studio modules in 13 languages.',
    type: 'website',
    siteName: 'XELVIRO',
    images: [
      {
        url: OG_IMAGE_PATH,
        width: 1200,
        height: 630,
        alt: 'XELVIRO — Tools · AI · Workspace',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'XELVIRO — Tools · AI · Workspace',
    description:
      'Your entire digital world. One workspace. Available across 13 global languages with light, dark, and system themes.',
    images: [OG_IMAGE_PATH],
  },
};

const themeAndLocaleInitScript = `
(function() {
  try {
    var t = localStorage.getItem('toolbox_theme') || 'system';
    if (t === 'dark' || (t === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches)) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
    var seg = (window.location.pathname || '').split('/').filter(Boolean)[0];
    var supported = ['en','ru','hy','es','zh-CN','hi','ar','fr','de','pt','ja','ko','it'];
    if (seg && supported.indexOf(seg) !== -1) {
      document.documentElement.lang = seg;
      document.documentElement.dir = seg === 'ar' ? 'rtl' : 'ltr';
    }
  } catch (e) {}
})();
`;

const consentDefaultScript = `
window.dataLayer = window.dataLayer || [];
function gtag(){dataLayer.push(arguments);}
gtag('consent', 'default', {
  'ad_storage': 'denied',
  'ad_user_data': 'denied',
  'ad_personalization': 'denied',
  'analytics_storage': 'denied',
  'functionality_storage': 'granted',
  'security_storage': 'granted',
  'wait_for_update': 500
});
`;

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const reqHeaders = await headers();
  const headerLocale = reqHeaders.get('x-xelviro-locale') || '';
  const ssrLocale: Locale = isValidLocale(headerLocale) ? headerLocale : DEFAULT_LOCALE;
  const ssrDir = LOCALE_META[ssrLocale].dir;

  let adsenseAccountId = '';
  try {
    const store = await readStore();
    const effective = resolveEffectiveAdvertisingConfig(store.advertisingConfig);
    if (isValidPublisherId(effective.publisherId)) {
      adsenseAccountId = effective.publisherId;
    }
  } catch {
    const envPub = (process.env.NEXT_PUBLIC_ADSENSE_PUBLISHER_ID || '').trim();
    if (isValidPublisherId(envPub)) {
      adsenseAccountId = envPub;
    }
  }

  const orgSchema = buildOrganizationJsonLd(appUrl);

  return (
    <html lang={ssrLocale} dir={ssrDir} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeAndLocaleInitScript }} />
        <script dangerouslySetInnerHTML={{ __html: consentDefaultScript }} />
        {adsenseAccountId ? (
          <meta name="google-adsense-account" content={adsenseAccountId} />
        ) : null}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(orgSchema) }}
        />
      </head>
      <body suppressHydrationWarning className="min-h-screen flex flex-col overflow-x-clip">
        <AppProviders>{children}</AppProviders>
      </body>
    </html>
  );
}
