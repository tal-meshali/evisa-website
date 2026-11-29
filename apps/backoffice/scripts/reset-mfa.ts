/**
 * A staff member lost the authenticator and the recovery codes.
 *
 *   pnpm --filter @evisa/backoffice staff:reset-mfa --email dana@example.test
 *
 * Removes the authenticator and signs the person out everywhere. The next sign-in forces set-up again.
 */
import { parseArgs } from 'node:util';

const { values, positionals } = parseArgs({ options: { email: { type: 'string' } }, allowPositionals: true });
const email = values.email ?? positionals[0];
if (!email) {
  console.error('Usage: pnpm --filter @evisa/backoffice staff:reset-mfa --email <email>');
  process.exit(2);
}
const { resetSecondFactor } = await import('../lib/staff-admin');
const { closeDb } = await import('../lib/services');
const { authPool } = await import('../lib/auth');
try {
  const r = await resetSecondFactor(email);
  console.log(r.found ? `Second factor removed for ${r.email}. The next sign-in sets it up again.` : `No sign-in account for ${r.email}.`);
  if (!r.found) process.exitCode = 1;
} finally {
  await closeDb();
  await authPool.end();
}
