import { NextRequest, NextResponse } from 'next/server';
import { DEFAULT_LOCALE, isValidLocale } from '@/lib/i18n/config';

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const firstSegment = pathname.split('/').filter(Boolean)[0] || '';
  const detectedLocale = isValidLocale(firstSegment) ? firstSegment : DEFAULT_LOCALE;

  const requestHeaders = new Headers(request.headers);
  requestHeaders.set('x-xelviro-locale', detectedLocale);

  return NextResponse.next({
    request: {
      headers: requestHeaders,
    },
  });
}

export const config = {
  matcher: [
    '/((?!api|_next/static|_next/image|favicon.ico|robots.txt|sitemap.xml|manifest.webmanifest|ads.txt|.*\\.(?:png|jpg|jpeg|svg|webp|ico|css|js|map)$).*)',
  ],
};
