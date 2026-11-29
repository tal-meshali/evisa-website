import { randomBytes } from 'node:crypto';
import { describe, expect, it } from 'vitest';
import { blindIndex, CryptoError, decryptJson, encryptJson, generateDataKey, keyFromBase64, LocalKeyWrapper, sha256Hex, signFileLink, verifyFileLink } from './server';

describe('answers envelope (AES-256-GCM)', () => {
  const master = randomBytes(32);
  const wrapper = new LocalKeyWrapper(master);
  const answers = { surname: 'TESTER', 'passport.number': 'ZZ1234567', dateOfBirth: '1990-03-15' };

  it('round trips through a wrapped per-order key', async () => {
    const dek = generateDataKey();
    const wrapped = await wrapper.wrap(dek, 'order-1');
    const blob = encryptJson(dek, answers, 'answers:app-1');
    expect(Buffer.from(blob).toString('latin1')).not.toContain('ZZ1234567');
    const dek2 = await new LocalKeyWrapper(master).unwrap(wrapped, 'order-1');
    expect(decryptJson(dek2, blob, 'answers:app-1')).toEqual(answers);
  });
  it('uses a fresh IV: the same plaintext encrypts differently', () => {
    const dek = generateDataKey();
    expect(encryptJson(dek, answers, 'a').equals(encryptJson(dek, answers, 'a'))).toBe(false);
  });
  it('detects tampering in every part of the blob', () => {
    const dek = generateDataKey();
    const blob = encryptJson(dek, answers, 'answers:app-1');
    for (const i of [0, 1, 12, 13, 28, 29, blob.length - 1]) {
      const bad = Buffer.from(blob);
      bad[i] = bad[i]! ^ 0x01;
      expect(() => decryptJson(dek, bad, 'answers:app-1'), `byte ${i}`).toThrow(CryptoError);
    }
    expect(() => decryptJson(dek, blob.subarray(0, 20), 'answers:app-1')).toThrow(/bad_format/);
  });
  it('refuses the wrong key and the wrong row (AAD)', () => {
    const dek = generateDataKey();
    const blob = encryptJson(dek, answers, 'answers:app-1');
    expect(() => decryptJson(generateDataKey(), blob, 'answers:app-1')).toThrow(/decrypt_failed/);
    expect(() => decryptJson(dek, blob, 'answers:app-2')).toThrow(/decrypt_failed/);
  });
  it('a wrapped key cannot be unwrapped for another order or with another master key', async () => {
    const wrapped = await wrapper.wrap(generateDataKey(), 'order-1');
    await expect(wrapper.unwrap(wrapped, 'order-2')).rejects.toThrow(/decrypt_failed/);
    await expect(new LocalKeyWrapper(randomBytes(32)).unwrap(wrapped, 'order-1')).rejects.toThrow(/decrypt_failed/);
    const bad = Buffer.from(wrapped); bad[bad.length - 1]! ^= 0xff;
    await expect(wrapper.unwrap(bad, 'order-1')).rejects.toThrow(/decrypt_failed/);
  });
  it('refuses keys of the wrong size', () => {
    expect(() => new LocalKeyWrapper(randomBytes(16))).toThrow(/bad_key/);
    expect(() => keyFromBase64('')).toThrow(/bad_key/);
    expect(keyFromBase64(randomBytes(32).toString('base64'))).toHaveLength(32);
  });
});

describe('passport blind index', () => {
  const key = randomBytes(32);
  it('is stable, normalised and keyed', () => {
    const a = blindIndex(key, 'ZZ1234567');
    expect(a).toMatch(/^[0-9a-f]{64}$/);
    expect(blindIndex(key, ' zz-1234 567 ')).toBe(a);
    expect(blindIndex(key, 'ZZ1234568')).not.toBe(a);
    expect(blindIndex(randomBytes(32), 'ZZ1234567')).not.toBe(a);
    expect(a).not.toContain('1234567');
  });
});

describe('signed file links', () => {
  const key = randomBytes(32);
  const now = new Date('2026-11-29T10:00:00Z');
  it('verifies inside 60 seconds and expires after', () => {
    const { token, expiresAt } = signFileLink(key, { key: 'orders/o1/d1', expiresInSeconds: 60, now });
    expect(expiresAt.toISOString()).toBe('2026-11-29T10:01:00.000Z');
    expect(verifyFileLink(key, token, new Date('2026-11-29T10:00:59Z'))).toEqual({ ok: true, claims: { key: 'orders/o1/d1', exp: expiresAt.getTime() / 1000 } });
    expect(verifyFileLink(key, token, new Date('2026-11-29T10:01:00Z'))).toEqual({ ok: false, reason: 'expired' });
  });
  it('refuses a changed token, another key and junk', () => {
    const { token } = signFileLink(key, { key: 'orders/o1/d1', expiresInSeconds: 60, now });
    const [body, sig] = token.split('.') as [string, string];
    const forged = Buffer.from(JSON.stringify({ key: 'orders/o2/d9', exp: 9999999999 })).toString('base64url');
    expect(verifyFileLink(key, `${forged}.${sig}`, now)).toEqual({ ok: false, reason: 'bad_signature' });
    expect(verifyFileLink(key, `${body}.${sig[0] === 'A' ? 'B' : 'A'}${sig.slice(1)}`, now)).toEqual({ ok: false, reason: 'bad_signature' });
    expect(verifyFileLink(randomBytes(32), token, now)).toEqual({ ok: false, reason: 'bad_signature' });
    expect(verifyFileLink(key, 'junk', now)).toEqual({ ok: false, reason: 'malformed' });
  });
  it('sha256Hex', () => {
    expect(sha256Hex('abc')).toBe('ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad');
  });
});
