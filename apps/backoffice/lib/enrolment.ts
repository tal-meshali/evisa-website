/**
 * What the enrolment page shows. The authenticator secret and the recovery codes are created and stored
 * (encrypted) by the sign-in library; this reads them back for the person who is setting up, so the page
 * survives a reload. Nothing here is logged or cached.
 */
import 'server-only';
import { symmetricDecrypt } from 'better-auth/crypto';
import { createOTP } from '@better-auth/utils/otp';
import { auth, authPool, ISSUER } from './auth';

export async function pendingAuthenticator(userId: string, email: string): Promise<{ uri: string; key: string } | null> {
  const r = await authPool.query<{ secret: string; verified: boolean | null }>('SELECT "secret", "verified" FROM "twoFactor" WHERE "userId" = $1', [userId]);
  const row = r.rows[0];
  if (!row || row.verified === true) return null;
  const ctx = await auth.$context;
  const secret = await symmetricDecrypt({ key: ctx.secretConfig, data: row.secret });
  const uri = createOTP(secret, { digits: 6, period: 30 }).url(ISSUER, email);
  const key = new URL(uri).searchParams.get('secret') ?? '';
  return { uri, key };
}

export async function recoveryCodes(userId: string): Promise<string[]> {
  try {
    const r = await auth.api.viewBackupCodes({ body: { userId } });
    return r.backupCodes ?? [];
  } catch {
    return [];
  }
}
