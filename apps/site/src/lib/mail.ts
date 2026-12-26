/**
 * The two emails the site sends itself (sign_in_code, resume_link) and the context every render needs.
 * Wording lives in @evisa/emails. The dev mailers fail closed outside development and test.
 */
import 'server-only';
import { POLICY } from '@evisa/core';
import { listCountries } from '@evisa/countries';
import { createMailer, renderEmail, type EmailContext, type EmailKind, type EmailPayload, type Mailer } from '@evisa/emails';
import { MAIL_FROM, SITE_URL } from './env';
import { LOCALES, type Locale } from '@/i18n/locale';
import { messagesFor } from '@/messages';

let mailer: Mailer | undefined;
let context: EmailContext | undefined;

/** Built once from SITE_URL and the country configs: what may appear in an email. */
export function emailContext(): EmailContext {
  if (context) return context;
  // Every language: which one an email uses is decided per email.
  const languages = LOCALES.map((l) => messagesFor(l));
  const labels = new Set<string>();
  // The label shape @evisa/emails accepts: letters and light punctuation, no digits.
  const safeLabel = /^\p{L}[\p{L} .'’/(),&-]*$/u;
  for (const c of listCountries()) {
    if (c.availability !== 'offered') continue;
    for (const { label } of [...c.fields, ...c.documents]) for (const { loc } of languages) if (safeLabel.test(loc(label))) labels.add(loc(label));
  }
  const destinationNames = [...new Set(listCountries().flatMap((c) => languages.map(({ loc }) => loc(c.content.name))))];
  context = { allowedOrigins: [SITE_URL], destinationNames, fieldLabels: [...labels] };
  return context;
}

export async function sendEmail<K extends EmailKind>(locale: Locale, kind: K, payload: EmailPayload<K>, to: string, orderPublicNo?: string): Promise<{ id: string }> {
  mailer ??= createMailer(process.env);
  const email = renderEmail(kind, payload, POLICY.brand, emailContext(), locale);
  return mailer.send({ ...email, to, from: MAIL_FROM, kind, orderPublicNo });
}
