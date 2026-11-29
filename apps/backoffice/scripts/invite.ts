/**
 * Invite a staff member (there is no staff screen in release 1).
 *
 *   pnpm --filter @evisa/backoffice invite --email dana@example.test --role agent [--name "Dana K."]
 *
 * Creates the sign-in account and the `staff` row when they do not exist, and prints a link (valid 72
 * hours, single use) where the person sets a password. The first sign-in then forces authenticator set-up.
 */
import { parseArgs } from 'node:util';

const { values } = parseArgs({ options: { email: { type: 'string' }, role: { type: 'string' }, name: { type: 'string' } }, allowPositionals: true });
if (!values.email || (values.role !== 'agent' && values.role !== 'admin')) {
  console.error('Usage: pnpm --filter @evisa/backoffice invite --email <email> --role agent|admin [--name "Display name"]');
  process.exit(2);
}
const { inviteStaff } = await import('../lib/staff-admin');
const { closeDb } = await import('../lib/services');
const { authPool } = await import('../lib/auth');
try {
  const r = await inviteStaff({ email: values.email, role: values.role, name: values.name });
  console.log(`${r.createdStaff ? 'Created' : 'Found'} staff ${r.email} (${r.role}).`);
  if (r.note) console.log(`Note: ${r.note}`);
  console.log(`Invite link (valid until ${r.expiresAt.toISOString()}, works once):`);
  console.log(r.url);
} catch (e) {
  console.error(`Invite failed: ${(e as Error).message}`);
  process.exitCode = 1;
} finally {
  await closeDb();
  await authPool.end();
}
