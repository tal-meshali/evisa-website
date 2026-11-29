/**
 * The two emails the site sends itself (sign_in_code, resume_link) and the context every render needs.
 * Wording lives in @evisa/emails. The dev mailers fail closed outside development and test.
 */
import 'server-only';
import { POLICY } from '@evisa/core';
import { listCountries } from '@evisa/countries';
import { createMailer, renderEmail, type EmailContext, type EmailKind, type EmailPayload, type Mailer } from '@evisa/emails';
import { MAIL_FROM, SITE_URL } from './env';

let mailer: Mailer | undefined;
let context: EmailContext | undefined;

/** Built once from SITE_URL and the country configs: what may appear in an email. */
export function emailContext(): EmailContext {
  if (context) return context;
  const labels = new Set<string>();
  const safeLabel = /^[A-Za-z .'/(),&-]+$/;
  for (const c of listCountries()) {
    if (c.availability !== 'offered') continue;
    for (const f of c.fields) if (safeLabel.test(f.label.en)) labels.add(f.label.en);
    for (const d of c.documents) if (safeLabel.test(d.label.en)) labels.add(d.label.en);
  }
  context = { allowedOrigins: [SITE_URL], destinationNames: listCountries().map((c) => c.content.name.en), fieldLabels: [...labels] };
  return context;
}

export async function sendEmail<K extends EmailKind>(kind: K, payload: EmailPayload<K>, to: string, orderPublicNo?: string): Promise<{ id: string }> {
  mailer ??= createMailer(process.env);
  const email = renderEmail(kind, payload, POLICY.brand, emailContext());
  return mailer.send({ ...email, to, from: MAIL_FROM, kind, orderPublicNo });
}
