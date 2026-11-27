import React from 'react';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { isValidLocale, type Locale } from '@/lib/i18n/config';
import { getDictionary } from '@/lib/i18n';
import { buildPageMetadata } from '@/lib/seo/metadata';
import { AuthFormClient } from '@/components/auth/AuthFormClient';

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  if (!isValidLocale(locale)) return {};
  const dict = getDictionary(locale);
  return buildPageMetadata({
    locale,
    pathWithoutLocale: '/reset-password',
    title: dict.auth.resetTitle,
    description: dict.auth.resetSubtitle,
    noIndex: true,
  });
}

export default async function ResetPasswordPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: rawLocale } = await params;
  if (!isValidLocale(rawLocale)) notFound();
  const locale = rawLocale as Locale;
  return <AuthFormClient mode="reset" locale={locale} dict={getDictionary(locale)} />;
}
