import React from 'react';
import { notFound, redirect } from 'next/navigation';
import type { Metadata } from 'next';
import { isValidLocale, type Locale } from '@/lib/i18n/config';
import { getDictionary } from '@/lib/i18n';
import { buildPageMetadata } from '@/lib/seo/metadata';
import { getCurrentUser } from '@/lib/server/auth';
import { AuthFormClient } from '@/components/auth/AuthFormClient';

export const dynamic = 'force-dynamic';

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  if (!isValidLocale(locale)) return {};
  const dict = getDictionary(locale);
  return buildPageMetadata({
    locale,
    pathWithoutLocale: '/login',
    title: dict.auth.loginTitle,
    description: dict.auth.loginSubtitle,
    noIndex: true,
  });
}

export default async function LoginPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: rawLocale } = await params;
  if (!isValidLocale(rawLocale)) notFound();
  const locale = rawLocale as Locale;
  const user = await getCurrentUser();
  if (user) redirect(`/${locale}/dashboard`);
  return <AuthFormClient mode="login" locale={locale} dict={getDictionary(locale)} />;
}
