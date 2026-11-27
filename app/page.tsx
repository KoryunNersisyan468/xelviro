import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { DEFAULT_LOCALE, isValidLocale } from '@/lib/i18n/config';

export default async function RootRedirectPage() {
  const cookieStore = await cookies();
  const preferred = cookieStore.get('NEXT_LOCALE')?.value;
  const target = preferred && isValidLocale(preferred) ? preferred : DEFAULT_LOCALE;
  redirect(`/${target}`);
}
