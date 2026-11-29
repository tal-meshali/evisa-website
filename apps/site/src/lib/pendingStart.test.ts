import { describe, expect, it } from 'vitest';
import { openPendingStart, pendingStartCookie, sealPendingStart, tripOnly, type PendingStart } from './pendingStart';

const SECRET = 'test-secret-not-real';
const start = (over: Partial<PendingStart> = {}): PendingStart => ({
  email: 'noa@example.test',
  country: 'LK',
  product: 'eta-tourist-30',
  travelers: 2,
  answers: { email: 'noa@example.test', arrivalDate: '2027-01-10', purpose: 'tourism' },
  exp: 10_000,
  ...over,
});

describe('pending start cookie (review B1)', () => {
  it('opens what it sealed, and the sealed text shows none of it', () => {
    const sealed = sealPendingStart(start(), SECRET);
    expect(sealed).not.toContain('noa');
    expect(Buffer.from(sealed, 'base64url').toString('utf8')).not.toContain('2027-01-10');
    expect(openPendingStart(sealed, SECRET, 5_000)).toEqual(start());
  });
  it('refuses a changed, foreign, expired or empty value', () => {
    const sealed = sealPendingStart(start(), SECRET);
    const raw = Buffer.from(sealed, 'base64url');
    raw[raw.length - 1] = raw[raw.length - 1]! ^ 1;
    expect(openPendingStart(raw.toString('base64url'), SECRET, 5_000)).toBeNull();
    expect(openPendingStart(sealed, 'other-secret', 5_000)).toBeNull();
    expect(openPendingStart(sealed, SECRET, 10_000)).toBeNull();
    expect(openPendingStart('', SECRET, 0)).toBeNull();
    expect(openPendingStart('not-base64!', SECRET, 0)).toBeNull();
  });
  it('keeps only trip-level keys', () => {
    expect(tripOnly({ arrivalDate: '2027-01-10', 'passport.number': 'ZZ1234567', dateOfBirth: '1990-03-15' }, ['arrivalDate'])).toEqual({ arrivalDate: '2027-01-10' });
  });
  it('is HttpOnly, scoped to /sign-in and short-lived', () => {
    const cookie = pendingStartCookie('abc', true);
    expect(cookie).toContain('HttpOnly');
    expect(cookie).toContain('Path=/sign-in');
    expect(cookie).toContain('Max-Age=900');
    expect(cookie).toContain('Secure');
    expect(pendingStartCookie('abc', false)).not.toContain('Secure');
  });
});
