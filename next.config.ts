import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  reactStrictMode: true,
  eslint: {
    ignoreDuringBuilds: true,
  },
  typescript: {
    ignoreBuildErrors: false,
  },
  images: {
    unoptimized: true,
  },
  output: 'standalone',
  transpilePackages: ['motion'],
  async redirects() {
    return [
      { source: '/about', destination: '/en/about', permanent: true },
      { source: '/contact', destination: '/en/contact', permanent: true },
      { source: '/privacy-policy', destination: '/en/privacy-policy', permanent: true },
      { source: '/terms-of-service', destination: '/en/terms-of-service', permanent: true },
      { source: '/cookie-policy', destination: '/en/cookie-policy', permanent: true },
      { source: '/cookie-settings', destination: '/en/cookie-settings', permanent: true },
      { source: '/disclaimer', destination: '/en/disclaimer', permanent: true },
      { source: '/help', destination: '/en/help', permanent: true },
      { source: '/privacy', destination: '/en/privacy-policy', permanent: true },
      { source: '/terms', destination: '/en/terms-of-service', permanent: true },
    ];
  },
  async headers() {
    return [
      {
        source: '/(.*)',
        headers: [
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
        ],
      },
    ];
  },
  webpack: (config, { dev }) => {
    // HMR is disabled in AI Studio via DISABLE_HMR env var.
    if (dev && process.env.DISABLE_HMR === 'true') {
      config.watchOptions = {
        ignored: /.*/,
      };
    }
    return config;
  },
};

export default nextConfig;
