import React from 'react';
import Link from 'next/link';
import { notFound, redirect } from 'next/navigation';
import type { Metadata } from 'next';
import { isValidLocale, type Locale } from '@/lib/i18n/config';
import { getDictionary } from '@/lib/i18n';
import { buildPageMetadata } from '@/lib/seo/metadata';
import { getCurrentUser } from '@/lib/server/auth';
import { AdminConsoleClient } from '@/components/admin/AdminConsoleClient';

export const dynamic = 'force-dynamic';

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  if (!isValidLocale(locale)) return {};
  const dict = getDictionary(locale);
  return buildPageMetadata({
    locale,
    pathWithoutLocale: '/admin',
    title: dict.admin.title,
    description: dict.admin.subtitle,
    noIndex: true,
  });
}

export default async function AdminPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: rawLocale } = await params;
  if (!isValidLocale(rawLocale)) notFound();
  const locale = rawLocale as Locale;
  const dict = getDictionary(locale);

  const user = await getCurrentUser();
  if (!user) redirect(`/${locale}/login`);

  if (user.role !== 'admin') {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 text-center space-y-4">
        <h1 className="text-2xl font-bold">{dict.admin.title}</h1>
        <p className="text-sm text-rose-600 dark:text-rose-400">{dict.admin.unauthorized}</p>
        <Link
          href={`/${locale}/dashboard`}
          className="inline-flex h-10 items-center rounded-lg border border-[var(--border-strong)] px-4 text-xs font-semibold"
        >
          {dict.nav.dashboard}
        </Link>
      </div>
    );
  }

  return <AdminConsoleClient locale={locale} dict={dict} />;
}
