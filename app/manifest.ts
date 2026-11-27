import type { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'XELVIRO — Tools · AI · Workspace',
    short_name: 'XELVIRO',
    description:
      '50 browser-local developer, social, design, business, and education instruments paired with 8 AI Studio modules across 13 languages.',
    start_url: '/',
    display: 'standalone',
    background_color: '#F5F6F8',
    theme_color: '#07182C',
    icons: [
      {
        src: '/pwa-192x192.png',
        sizes: '192x192',
        type: 'image/png',
        purpose: 'any',
      },
      {
        src: '/pwa-512x512.png',
        sizes: '512x512',
        type: 'image/png',
        purpose: 'any',
      },
      {
        src: '/pwa-maskable-512x512.png',
        sizes: '512x512',
        type: 'image/png',
        purpose: 'maskable',
      },
    ],
  };
}
