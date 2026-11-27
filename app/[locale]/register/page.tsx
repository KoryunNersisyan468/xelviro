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
    pathWithoutLocale: '/register',
    title: dict.auth.registerTitle,
    description: dict.auth.registerSubtitle,
    noIndex: true,
  });
}

export default async function RegisterPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: rawLocale } = await params;
  if (!isValidLocale(rawLocale)) notFound();
  const locale = rawLocale as Locale;
  const user = await getCurrentUser();
  if (user) redirect(`/${locale}/dashboard`);
  return <AuthFormClient mode="register" locale={locale} dict={getDictionary(locale)} />;
}
