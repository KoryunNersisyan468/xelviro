import React from 'react';
import { notFound, redirect } from 'next/navigation';
import type { Metadata } from 'next';
import { isValidLocale, type Locale } from '@/lib/i18n/config';
import { getDictionary } from '@/lib/i18n';
import { buildPageMetadata } from '@/lib/seo/metadata';
import { getCurrentUser } from '@/lib/server/auth';
import { readStore } from '@/lib/server/store';
import { DashboardClient } from '@/components/account/DashboardClient';

export const dynamic = 'force-dynamic';

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  if (!isValidLocale(locale)) return {};
  const dict = getDictionary(locale);
  return buildPageMetadata({
    locale,
    pathWithoutLocale: '/dashboard',
    title: dict.dashboard.title,
    description: dict.dashboard.subtitle,
    noIndex: true,
  });
}

export default async function DashboardPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: rawLocale } = await params;
  if (!isValidLocale(rawLocale)) notFound();
  const locale = rawLocale as Locale;

  const user = await getCurrentUser();
  if (!user) redirect(`/${locale}/login`);

  const store = await readStore();
  const savedToolSlugs = store.savedTools
    .filter((s) => s.userId === user.id)
    .map((s) => s.toolSlug);
  const history = store.usageHistory
    .filter((h) => h.userId === user.id)
    .slice(-30)
    .reverse();

  return (
    <DashboardClient
      user={user}
      savedToolSlugs={savedToolSlugs}
      history={history}
      locale={locale}
      dict={getDictionary(locale)}
    />
  );
}
