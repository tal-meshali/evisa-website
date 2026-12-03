/**
 * Attempt limits and one-time codes against a real database (review B1, S1, S2, S7, N6).
 * A scratch database from `createTestDatabase()` (dropped afterwards); one fake staff sign-in account.
 */
import { randomBytes, randomUUID } from 'node:crypto';
import { createOTP } from '@better-auth/utils/otp';
import { symmetricEncrypt } from 'better-auth/crypto';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createTestDatabase, type TestDatabase } from '@evisa/db/testing';

type Lockout = typeof import('@/lib/lockout');
type Guard = typeof import('@/lib/totp-guard');
type Auth = typeof import('@/lib/auth');
type Session = typeof import('@/lib/session');

let t: TestDatabase;
let lockout: Lockout;
let guard: Guard;
let authMod: Auth;
let session: Session;
const SECRET = 'fake-authenticator-secret-for-tests-only';
const otp = createOTP(SECRET, { digits: 6, period: 30 });
const codeAt = (step: number) => otp.hotp(step);

async function makeUser(): Promise<string> {
  const id = randomUUID();
  const email = `fake-${id.slice(0, 8)}@staff.test`;
  await t.owner.query('INSERT INTO bo_auth."user" ("id", "name", "email", "emailVerified", "twoFactorEnabled") VALUES ($1, $2, $3, true, true)', [id, 'Fake Staff', email]);
  const ctx = await authMod.auth.$context;
  const secret = await symmetricEncrypt({ key: ctx.secretConfig as Parameters<typeof symmetricEncrypt>[0]['key'], data: SECRET });
  await t.owner.query('INSERT INTO bo_auth."twoFactor" ("secret", "backupCodes", "userId", "verified") VALUES ($1, $2, $3, true)', [secret, 'x', id]);
  return id;
}
async function addSession(userId: string, expiresInMs = 10 * 60_000): Promise<string> {
  const r = await t.owner.query<{ id: string }>(
    `INSERT INTO bo_auth."session" ("expiresAt", "token", "updatedAt", "userId") VALUES (now() + make_interval(secs => $1), $2, now(), $3) RETURNING "id"`,
    [expiresInMs / 1000, randomUUID(), userId],
  );
  return r.rows[0]!.id;
}
const sessionsOf = async (userId: string) => Number((await t.owner.query('SELECT count(*)::int AS n FROM bo_auth."session" WHERE "userId" = $1', [userId])).rows[0].n);
/** The library's own check, as `auth.api.verifyTOTP` does it (window of one step either side). */
const libraryVerify = (code: string) => async () => { if (!(await otp.verify(code))) throw new Error('INVALID_CODE'); };

beforeAll(async () => {
  t = await createTestDatabase();
  process.env.DATABASE_URL = t.connectionString;
  // Throwaway keys for the service layer's Db (the attempt counters key their rows with an HMAC).
  for (const k of ['ANSWERS_MASTER_KEY', 'PASSPORT_HMAC_KEY', 'FILE_LINK_SIGNING_KEY', 'FILE_ENCRYPTION_KEY']) process.env[k] = randomBytes(32).toString('base64');
  process.env.FILE_STORE_DIR = t.fileDir;
  authMod = await import('@/lib/auth');
  lockout = await import('@/lib/lockout');
  guard = await import('@/lib/totp-guard');
  session = await import('@/lib/session');
});
afterAll(async () => {
  await authMod?.authPool.end();
  await (await import('@/lib/services')).closeDb();
  await t?.drop();
});

describe('password attempts (review S2)', () => {
  it('reserves attempts atomically: 25 parallel tries check at most 5 passwords', async () => {
    const key = lockout.passwordKey(`parallel-${randomUUID()}@staff.test`);
    const slots = await Promise.all(Array.from({ length: 25 }, () => lockout.reserveAttempt(key)));
    expect(slots.filter((s) => s.allowed)).toHaveLength(5);
    expect(slots.filter((s) => s.last)).toHaveLength(1);
    expect((await lockout.reserveAttempt(key)).allowed).toBe(false);
  });
  it('a success clears the count; email case and spaces share one key', async () => {
    const email = `Case-${randomUUID()}@Staff.Test`;
    for (let i = 0; i < 4; i++) await lockout.reserveAttempt(lockout.passwordKey(email));
    expect(lockout.passwordKey(` ${email.toUpperCase()} `)).toBe(lockout.passwordKey(email.toLowerCase()));
    await lockout.clearAttempts(lockout.passwordKey(email));
    expect((await lockout.reserveAttempt(lockout.passwordKey(email))).count).toBe(1);
  });
});

describe('step-up and enrolment codes (review B1, N6)', () => {
  it('five wrong codes lock, end every session, and a right code is then refused', async () => {
    const userId = await makeUser();
    await addSession(userId);
    await addSession(userId);
    const now = guard.stepOf(Date.now());
    const right = await codeAt(now);
    const wrong = right === '000000' ? '111111' : '000000';
    const outcomes = [];
    for (let i = 0; i < 5; i++) outcomes.push(await guard.verifySessionCode(userId, wrong, libraryVerify(wrong)));
    expect(outcomes).toEqual(['wrong', 'wrong', 'wrong', 'wrong', 'locked']);
    expect(await sessionsOf(userId)).toBe(0);
    await addSession(userId);
    expect(await guard.verifySessionCode(userId, right, libraryVerify(right))).toBe('locked');
    expect(await sessionsOf(userId)).toBe(0);
  });
  it('parallel wrong codes cannot get past the limit', async () => {
    const userId = await makeUser();
    const right = await codeAt(guard.stepOf(Date.now()));
    const wrong = right === '000000' ? '111111' : '000000';
    let verified = 0;
    const outcomes = await Promise.all(Array.from({ length: 20 }, () => guard.verifySessionCode(userId, wrong, async () => { verified++; throw new Error('INVALID_CODE'); })));
    // A wrong code never matches a step, so the library is not even asked; nothing gets in.
    expect(outcomes.filter((o) => o === 'ok')).toHaveLength(0);
    expect(outcomes.filter((o) => o === 'wrong').length).toBeLessThanOrEqual(4);
    expect(verified).toBe(0);
  });
  it('a right code clears the count', async () => {
    const userId = await makeUser();
    const step = guard.stepOf(Date.now());
    const right = await codeAt(step);
    const wrong = right === '000000' ? '111111' : '000000';
    for (let i = 0; i < 3; i++) await guard.verifySessionCode(userId, wrong, libraryVerify(wrong));
    expect(await guard.verifySessionCode(userId, right, libraryVerify(right))).toBe('ok');
    expect((await lockout.reserveAttempt(lockout.codeKey(userId))).count).toBe(1);
  });
});

describe('a code is used once (review S1)', () => {
  it('works out the step of a code, and none for a wrong one', async () => {
    const userId = await makeUser();
    const now = guard.stepOf(Date.now());
    expect(await guard.matchedStep(userId, await codeAt(now))).toBe(now);
    expect(await guard.matchedStep(userId, await codeAt(now - 1))).toBe(now - 1);
    expect(await guard.matchedStep(userId, await codeAt(now - 5))).toBeNull();
  });
  it('refuses the same code twice, and an older code after a newer one', async () => {
    const userId = await makeUser();
    const now = guard.stepOf(Date.now());
    const current = await codeAt(now);
    expect(await guard.verifySessionCode(userId, current, libraryVerify(current))).toBe('ok');
    expect(await guard.verifySessionCode(userId, current, libraryVerify(current))).toBe('wrong');
    const previous = await codeAt(now - 1);
    expect(await guard.verifySessionCode(userId, previous, libraryVerify(previous))).toBe('wrong');
    expect(await guard.lastAcceptedStep(userId)).toBe(now);
  });
  it('two parallel uses of one code: exactly one is accepted', async () => {
    const userId = await makeUser();
    const step = guard.stepOf(Date.now());
    const claims = await Promise.all(Array.from({ length: 8 }, () => guard.claimStep(userId, step)));
    expect(claims.filter(Boolean)).toHaveLength(1);
  });
  it('the sign-in code path refuses a code whose step was already used', async () => {
    const userId = await makeUser();
    const code = await codeAt(guard.stepOf(Date.now()));
    expect(await guard.claimSignInCode(userId, code)).toBe(true);
    expect(await guard.claimSignInCode(userId, code)).toBe(false);
    // A wrong code is left to the library, which counts it.
    expect(await guard.claimSignInCode(userId, '00000x')).toBe(true);
  });
});

describe('idle window on the server (review S7)', () => {
  const expiry = async (id: string) => new Date((await t.owner.query('SELECT "expiresAt" FROM bo_auth."session" WHERE "id" = $1', [id])).rows[0].expiresAt).getTime();
  it('an action moves the deadline to 30 minutes from now, at most once a minute', async () => {
    const userId = await makeUser();
    const id = await addSession(userId, 5 * 60_000);
    await session.extendIdleWindow(id);
    const first = await expiry(id);
    expect(first - Date.now()).toBeGreaterThan(29 * 60_000);
    await session.extendIdleWindow(id);
    expect(await expiry(id)).toBe(first);
  });
  it('an expired session is never revived', async () => {
    const userId = await makeUser();
    const id = await addSession(userId, -60_000);
    const before = await expiry(id);
    await session.extendIdleWindow(id);
    expect(await expiry(id)).toBe(before);
  });
});
