/**
 * The one staff email: the password-reset link. Plain text, sent through the `Mailer` interface of
 * @evisa/emails from this app (it is not one of the traveler emails). No traveler data is involved.
 */
import 'server-only';
import { createMailer, type Mailer } from '@evisa/emails';
import { setResetSender } from './auth';
import { ENV } from './env';

let mailer: Mailer | null = null;
const esc = (s: string): string => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c] ?? c);

export function installResetSender(): void {
  setResetSender(async ({ email, url }) => {
    // The dev transports refuse to run outside development and tests; a provider transport does not exist yet.
    mailer ??= createMailer({ ...process.env, MAIL_OUTBOX_DIR: ENV.mailOutboxDir });
    const text = [
      'Someone asked to reset the password of your back office account.',
      '',
      `Choose a new password here (the link works for 30 minutes, once): ${url}`,
      '',
      'If this was not you, ignore this email. Your password stays as it is.',
      'You still need your authenticator code to sign in.',
    ].join('\n');
    await mailer.send({ to: email, from: ENV.mailFrom, subject: 'Reset your back office password', text, html: `<pre>${esc(text)}</pre>` });
  });
}
