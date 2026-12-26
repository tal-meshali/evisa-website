/** The visitor's language for one request, and the messages in it. */
import 'server-only';
import { cache } from 'react';
import { cookies, headers } from 'next/headers';
import { LANG_COOKIE, resolveLocale, type LocaleDecision } from '@/i18n/locale';
import { messagesFor, type Messages } from './index';

export const localeDecision = cache(async (): Promise<LocaleDecision> => {
  const [h, jar] = await Promise.all([headers(), cookies()]);
  return resolveLocale((name) => h.get(name), jar.get(LANG_COOKIE)?.value);
});

export const getMessages = cache(async (): Promise<Messages> => messagesFor((await localeDecision()).locale));
