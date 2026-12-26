'use server';

import { cookies, headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { attempt, setTravelerLocale } from '@evisa/db';
import { asLocale, LANG_COOKIE, LANG_COOKIE_OPTIONS, LANG_PARAM } from '@/i18n/locale';
import { db } from '@/lib/data';
import { currentSession } from '@/lib/session';

/**
 * The visitor's own choice of language: remembered for a year and stronger than where they are. Next.js then
 * renders the open page again in place, so what was typed and not saved yet stays. Works without JavaScript.
 */
export async function setLanguageAction(form: FormData): Promise<void> {
  const locale = asLocale(form.get('locale'));
  if (!locale) return;
  (await cookies()).set(LANG_COOKIE, locale, LANG_COOKIE_OPTIONS);
  const session = await currentSession();
  // Emails about their orders follow. The page must change language even if this fails.
  if (session) {
    const saved = await attempt(() => setTravelerLocale(db(), session.actor, { locale })).catch(() => null);
    if (!saved?.ok) console.error('order language not saved');
  }
  // `?lang=` in the address would win over the choice on the next load: go to the same page without it.
  const here = new URL((await headers()).get('x-pathname') ?? '/', 'http://site.invalid');
  if (here.searchParams.has(LANG_PARAM)) {
    here.searchParams.delete(LANG_PARAM);
    redirect(`/${here.pathname.replace(/^\/+/, '')}${here.search}`);
  }
}
