'use client';

import { useEffect } from 'react';
import type { Locale, LocaleDirection } from '@/lib/i18n/config';

export function LocaleSync({ locale, dir }: { locale: Locale; dir: LocaleDirection }) {
  useEffect(() => {
    document.documentElement.lang = locale;
    document.documentElement.dir = dir;
  }, [locale, dir]);

  return null;
}
