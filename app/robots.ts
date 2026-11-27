import type { MetadataRoute } from 'next';
import { LOCALES } from '@/lib/i18n/config';

export default function robots(): MetadataRoute.Robots {
  const baseUrl = (process.env.APP_URL || 'http://localhost:3000').replace(/\/$/, '');
  const privatePrefixes = LOCALES.flatMap((loc) => [
    `/${loc}/admin`,
    `/${loc}/dashboard`,
    `/${loc}/settings`,
    `/${loc}/login`,
    `/${loc}/register`,
    `/${loc}/reset-password`,
  ]);

  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        disallow: ['/api/', ...privatePrefixes],
      },
    ],
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}
