import type { MetadataRoute } from 'next';
import { LOCALES } from '@/lib/i18n/config';
import { buildAlternates } from '@/lib/i18n';
import { TOOL_REGISTRY } from '@/lib/tools/registry';
import { TOOL_CATEGORIES } from '@/lib/tools/categories';
import { AI_MODULES } from '@/lib/ai/modules';
import { getBaseUrl } from '@/lib/seo/metadata';
import { readStore } from '@/lib/server/store';

export const dynamic = 'force-dynamic';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = getBaseUrl();
  const now = new Date();
  const store = await readStore();

  const staticPaths: Array<{ path: string; priority: number; changeFrequency: 'weekly' | 'monthly' }> = [
    { path: '', priority: 1.0, changeFrequency: 'weekly' },
    { path: '/tools', priority: 0.9, changeFrequency: 'weekly' },
    { path: '/ai', priority: 0.85, changeFrequency: 'weekly' },
    { path: '/explore', priority: 0.85, changeFrequency: 'weekly' },
    { path: '/blog', priority: 0.8, changeFrequency: 'weekly' },
    { path: '/pricing', priority: 0.75, changeFrequency: 'monthly' },
    { path: '/help', priority: 0.75, changeFrequency: 'monthly' },
    { path: '/about', priority: 0.7, changeFrequency: 'monthly' },
    { path: '/contact', priority: 0.65, changeFrequency: 'monthly' },
    { path: '/privacy-policy', priority: 0.5, changeFrequency: 'monthly' },
    { path: '/terms-of-service', priority: 0.5, changeFrequency: 'monthly' },
    { path: '/cookie-policy', priority: 0.5, changeFrequency: 'monthly' },
    { path: '/cookie-settings', priority: 0.4, changeFrequency: 'monthly' },
    { path: '/disclaimer', priority: 0.5, changeFrequency: 'monthly' },
  ];

  const publishedPosts = store.blogPosts.filter((b) => b.published);
  const enabledTools = TOOL_REGISTRY.filter((t) => {
    const cfg = store.toolConfigs[t.slug];
    return cfg ? cfg.enabled : true;
  });

  const entries: MetadataRoute.Sitemap = [];

  for (const locale of LOCALES) {
    for (const item of staticPaths) {
      const alt = buildAlternates(item.path || '/', baseUrl, locale);
      entries.push({
        url: `${baseUrl}/${locale}${item.path}`,
        lastModified: now,
        changeFrequency: item.changeFrequency,
        priority: item.priority,
        alternates: { languages: alt.languages },
      });
    }

    for (const cat of TOOL_CATEGORIES) {
      const alt = buildAlternates(`/categories/${cat.slug}`, baseUrl, locale);
      entries.push({
        url: `${baseUrl}/${locale}/categories/${cat.slug}`,
        lastModified: now,
        changeFrequency: 'weekly',
        priority: 0.8,
        alternates: { languages: alt.languages },
      });
    }

    for (const tool of enabledTools) {
      const alt = buildAlternates(`/tools/${tool.slug}`, baseUrl, locale);
      entries.push({
        url: `${baseUrl}/${locale}/tools/${tool.slug}`,
        lastModified: now,
        changeFrequency: 'monthly',
        priority: 0.85,
        alternates: { languages: alt.languages },
      });
    }

    for (const mod of AI_MODULES) {
      const alt = buildAlternates(`/ai/${mod.slug}`, baseUrl, locale);
      entries.push({
        url: `${baseUrl}/${locale}/ai/${mod.slug}`,
        lastModified: now,
        changeFrequency: 'monthly',
        priority: 0.8,
        alternates: { languages: alt.languages },
      });
    }

    for (const post of publishedPosts) {
      const alt = buildAlternates(`/blog/${post.slug}`, baseUrl, locale);
      entries.push({
        url: `${baseUrl}/${locale}/blog/${post.slug}`,
        lastModified: new Date(post.publishedAt),
        changeFrequency: 'monthly',
        priority: 0.7,
        alternates: { languages: alt.languages },
      });
    }
  }

  return entries;
}
