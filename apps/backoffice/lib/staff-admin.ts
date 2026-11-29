/**
 * Staff administration without a staff screen (release 1): used by the CLI commands in `scripts/`.
 * Accounts are created by invite only. There is no public sign-up route in this app.
 */
import 'server-only';
import { randomBytes } from 'node:crypto';
import { auth, authPool, INVITE_SECONDS } from './auth';
import { ENV } from './env';
import { createStaffRow, findStaffByEmail, logStaffAdminEvent } from './services';

export interface InviteResult {
  url: string;
  email: string;
  role: 'agent' | 'admin';
  staffId: string;
  createdStaff: boolean;
  /** Set when a staff row already existed with another role: the row is not changed by an invite. */
  note?: string;
  expiresAt: Date;
}

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function inviteStaff(input: { email: string; role: 'agent' | 'admin'; name?: string }): Promise<InviteResult> {
  const email = input.email.trim().toLowerCase();
  if (!EMAIL.test(email)) throw new Error('That is not an email address.');
  if (input.role !== 'agent' && input.role !== 'admin') throw new Error('Role must be agent or admin.');
  const ctx = await auth.$context;

  let found = await ctx.internalAdapter.findUserByEmail(email);
  if (!found) {
    // The account starts with a random password nobody knows; the invite link sets the real one.
    await auth.api.signUpEmail({ body: { email, password: randomBytes(36).toString('base64url'), name: input.name?.trim() || email.split('@')[0] || 'Staff' } });
    found = await ctx.internalAdapter.findUserByEmail(email);
  }
  if (!found) throw new Error('The sign-in account could not be created.');

  let staff = await findStaffByEmail(email);
  let createdStaff = false;
  let note: string | undefined;
  if (!staff) {
    const r = await createStaffRow({ email, displayName: input.name?.trim() || found.user.name, role: input.role, id: found.user.id });
    if (!r.ok) throw new Error(`The staff row could not be created (${r.code}).`);
    createdStaff = true;
    staff = await findStaffByEmail(email);
  } else if (staff.role !== input.role) {
    note = `A staff row for this email already exists with the role "${staff.role}". The invite does not change it.`;
  }
  if (!staff) throw new Error('The staff row could not be read back.');

  const token = randomBytes(24).toString('base64url');
  const expiresAt = new Date(Date.now() + INVITE_SECONDS * 1000);
  // Same record the library's own password-reset link uses, with the invite's longer life. Single use.
  await ctx.internalAdapter.createVerificationValue({ value: found.user.id, identifier: `reset-password:${token}`, expiresAt });
  await logStaffAdminEvent('staff.invited', staff.id);
  return { url: `${ENV.backofficeUrl}/invite/${token}`, email, role: staff.role, staffId: staff.id, createdStaff, note, expiresAt };
}

/** Lost phone and no recovery codes: removes the authenticator and every session. The next sign-in enrols again. */
export async function resetSecondFactor(emailRaw: string): Promise<{ email: string; found: boolean }> {
  const email = emailRaw.trim().toLowerCase();
  const ctx = await auth.$context;
  const found = await ctx.internalAdapter.findUserByEmail(email);
  if (!found) return { email, found: false };
  const id = found.user.id;
  await authPool.query('DELETE FROM "twoFactor" WHERE "userId" = $1', [id]);
  await authPool.query('UPDATE "user" SET "twoFactorEnabled" = false, "enrolledAt" = NULL WHERE "id" = $1', [id]);
  await authPool.query('DELETE FROM "session" WHERE "userId" = $1', [id]);
  const staff = await findStaffByEmail(email);
  if (staff) await logStaffAdminEvent('staff.mfa_reset', staff.id);
  return { email, found: true };
}

/** Is this invite or reset token still usable? (Read only; the library consumes it when the password is set.) */
export async function tokenState(token: string): Promise<{ valid: false } | { valid: true; email: string; role: 'agent' | 'admin' | null }> {
  if (!/^[A-Za-z0-9_-]{16,64}$/.test(token)) return { valid: false };
  const r = await authPool.query<{ value: string; expiresAt: Date }>('SELECT "value", "expiresAt" FROM "verification" WHERE "identifier" = $1', [`reset-password:${token}`]);
  const row = r.rows[0];
  if (!row || new Date(row.expiresAt).getTime() < Date.now()) return { valid: false };
  const u = await authPool.query<{ email: string }>('SELECT "email" FROM "user" WHERE "id" = $1', [row.value]);
  const email = u.rows[0]?.email;
  if (!email) return { valid: false };
  const staff = await findStaffByEmail(email);
  return { valid: true, email, role: staff?.role ?? null };
}
