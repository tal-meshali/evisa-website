/**
 * The service layer against the real country configs from @evisa/countries (through the dev-only
 * "verified" wrapper), and the local-disk file store.
 */
import { randomBytes } from 'node:crypto';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { canGoLive, getCountry, listCountries, tripDateKeys, type OfferedCountry } from '@evisa/countries';
import { FileNotFoundError, quoteOrder, RULE_NAMES, unknownRules, WELL_KNOWN_KEYS, type Actor } from '@evisa/core';
import { devCountries } from './devCountries';
import * as svc from './index';
import { LocalDiskFileStore } from './localFileStore';
import { createTestDatabase, type TestDatabase } from './testing';

const offered = listCountries().filter((c): c is OfferedCountry => c.availability === 'offered');

describe('real country configs', () => {
  it.each(offered.map((c) => [c.code, c] as const))('%s uses only rules core implements, and the well-known keys', (_code, c) => {
    expect(unknownRules(c.fields)).toEqual([]);
    for (const key of [WELL_KNOWN_KEYS.surname, WELL_KNOWN_KEYS.givenNames, WELL_KNOWN_KEYS.dateOfBirth, WELL_KNOWN_KEYS.nationality, WELL_KNOWN_KEYS.passportNumber, WELL_KNOWN_KEYS.passportExpiry])
      expect(c.fields.some((f) => f.key === key && f.level === 'traveler'), key).toBe(true);
    expect(c.fields.some((f) => f.key === WELL_KNOWN_KEYS.passportMrz)).toBe(false);
    expect(() => tripDateKeys(c)).not.toThrow();
  });
  it('researched government child prices price real orders (LK under 12 free, VN multiple-entry under 14 USD 25)', () => {
    const fx = [{ from: 'USD', to: 'ILS' as const, rate: '3.7', source: 't', asOf: 't' }];
    const gov = (code: string, productCode: string, ageOnArrival: number) =>
      quoteOrder(getCountry(code) as OfferedCountry, { productCode, arrivalDate: '2027-01-10', fx, travelers: [{ ref: 'a', nationality: 'ISR', ageOnArrival }] })
        .lines.find((l) => l.kind === 'government_fee')!;
    expect([gov('VN', 'evisa-multiple', 13).original.amountMinor, gov('VN', 'evisa-multiple', 13).ageBand]).toEqual([2500, { underAge: 14 }]);
    expect([gov('VN', 'evisa-multiple', 14).original.amountMinor, gov('VN', 'evisa-multiple', 14).ageBand]).toEqual([5000, undefined]);
    expect(gov('VN', 'evisa-single', 5).original.amountMinor).toBe(2500);
    expect(gov('LK', 'tourist-eta-30', 11).ageBand).toEqual({ underAge: 12 });
  });
  it('core implements every rule name the countries package lists', async () => {
    const { KNOWN_RULES } = await import('@evisa/countries');
    for (const name of Object.keys(KNOWN_RULES)) expect(RULE_NAMES, name).toContain(name);
  });
});

describe('service layer on real configs', () => {
  let t: TestDatabase;
  let admin: Actor;
  const system: Actor = { kind: 'system', id: 'test' };
  beforeAll(async () => {
    t = await createTestDatabase({ countries: getCountry });
    admin = await t.staffActor('admin');
  });
  afterAll(async () => { await t.drop(); });

  it('no real config can go Live until its field list is verified; devCountries is refused in production', async () => {
    for (const c of offered) {
      if (canGoLive(c).ok) continue;
      await expect(svc.setCountryState(t.db, admin, { countryCode: c.code, state: 'live' })).rejects.toMatchObject({ code: 'cannot_go_live' });
    }
    for (const c of listCountries().filter((x) => x.availability !== 'offered'))
      await expect(svc.setCountryState(t.db, admin, { countryCode: c.code, state: 'live' })).rejects.toMatchObject({ code: 'country_not_offered' });
    expect(() => devCountries(getCountry, { NODE_ENV: 'production' })).toThrow(/production/);
    expect(canGoLive(devCountries(getCountry, {})('LK')!)).toEqual({ ok: true });
  });

  it('trip date fields of the config drive the order dates, in both directions', async () => {
    const dev = await createTestDatabase({ countries: devCountries(getCountry, {}) });
    try {
      const boss = await dev.staffActor('admin');
      dev.setNow(new Date('2026-11-29T08:00:00Z'));
      for (const c of offered) {
        await svc.setCountryState(dev.db, boss, { countryCode: c.code, state: 'live' });
        const keys = tripDateKeys(c);
        const { userId } = await svc.ensureUser(dev.db, system, { email: `real-${c.code.toLowerCase()}@example.test` });
        const user: Actor = { kind: 'traveler', id: userId };
        const order = await svc.createDraftOrder(dev.db, user, { countryCode: c.code, productCode: c.products[0]!.code, email: 'payer@example.test', travelerCount: 1, arrivalDate: '2027-01-10', exitDate: '2027-01-17' });
        expect(order.tripAnswers).toMatchObject({ [keys.arrival]: '2027-01-10', [keys.exit]: '2027-01-17' });
        const saved = await svc.saveTripAnswers(dev.db, user, { orderId: order.orderId, expectedVersion: order.tripAnswersVersion, answers: { [keys.arrival]: '2027-01-12', [keys.exit]: '2027-01-20' } });
        expect(saved.issues).toEqual([]);
        const after = await svc.resumeOrder(dev.db, user, { orderId: order.orderId });
        expect(after).toMatchObject({ arrivalDate: '2027-01-12', exitDate: '2027-01-20' });
        // Config rule: exit not before arrival. The answer is stored with its issue; the order column is cleared.
        const bad = await svc.saveTripAnswers(dev.db, user, { orderId: order.orderId, expectedVersion: saved.version, answers: { [keys.exit]: '2027-01-01' } });
        expect(bad.issues.map((i) => i.rule)).toContain('notBeforeField');
        expect((await svc.resumeOrder(dev.db, user, { orderId: order.orderId })).exitDate).toBeNull();
        const quote = await svc.quoteOrder(dev.db, user, { orderId: order.orderId, fx: [{ from: 'USD', to: 'ILS', rate: '3.7', source: 't', asOf: 't' }, { from: 'MAD', to: 'ILS', rate: '0.37', source: 't', asOf: 't' }] });
        expect(quote.lines.map((l) => l.kind)).toEqual(['government_fee', 'service_fee']);
      }
    } finally {
      await dev.drop();
    }
  });
});

describe('LocalDiskFileStore', () => {
  let dir: string;
  let now = new Date('2026-11-29T10:00:00Z');
  let store: LocalDiskFileStore;
  const fileKey = randomBytes(32);
  beforeAll(async () => {
    dir = await mkdtemp(join(tmpdir(), 'evisa-fs-'));
    store = new LocalDiskFileStore({ dir, signingKey: randomBytes(32), baseUrl: 'http://localhost.test/files', encryption: { currentKeyId: 'a', keys: { a: fileKey } }, now: () => now });
  });
  afterAll(async () => { await rm(dir, { recursive: true, force: true }); });

  it('put, get, delete: bytes come back exactly, delete is idempotent', async () => {
    const bytes = randomBytes(4096);
    await store.put('orders/o1/d1', bytes);
    expect(Buffer.from(await store.get('orders/o1/d1')).equals(bytes)).toBe(true);
    await store.delete('orders/o1/d1');
    await store.delete('orders/o1/d1');
    await expect(store.get('orders/o1/d1')).rejects.toBeInstanceOf(FileNotFoundError);
  });
  it('refuses keys that leave its directory', async () => {
    for (const key of ['../x', 'a/../../x', '/etc/passwd', 'a\\..\\b', ''])
      await expect(store.put(key, new Uint8Array([1])), key).rejects.toThrow(/invalid_storage_key/);
  });
  it('signed links work for 60 seconds and not for another store', async () => {
    await store.put('orders/o1/d2', new Uint8Array([1, 2, 3]));
    const url = await store.signedUrl('orders/o1/d2', { expiresInSeconds: 60, contentType: 'image/jpeg' });
    const token = new URL(url).searchParams.get('token')!;
    expect(await store.readSigned(token)).toEqual({ ok: true, bytes: new Uint8Array([1, 2, 3]), contentType: 'image/jpeg' });
    const other = new LocalDiskFileStore({ dir, signingKey: randomBytes(32), baseUrl: 'http://x.test', encryption: { currentKeyId: 'a', keys: { a: fileKey } } });
    expect(await other.readSigned(token)).toEqual({ ok: false, reason: 'bad_signature' });
    now = new Date('2026-11-29T10:01:00Z');
    expect(await store.readSigned(token)).toEqual({ ok: false, reason: 'expired' });
  });
});
