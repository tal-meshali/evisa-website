/**
 * Tal's decisions of 2026-11-30.
 * A: religion (Vietnam) and COVID-19 (Sri Lanka) answers only after an explicit, recorded consent per traveler;
 *    the values stay in the encrypted answers only; filing is refused without the consent.
 * B: documents sealed at rest (AES-256-GCM, key id with the file and the row), decrypted when served.
 * Real configs through devCountries (dev-only "verified"). Fake data only.
 */
import { randomBytes, randomUUID } from 'node:crypto';
import { mkdtemp, readFile, readdir, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { tripDateKeys, type CountryConfig, type Field, type OfferedCountry } from '@evisa/countries';
import { FileNotFoundError, type Actor, type Answers, type FxRate } from '@evisa/core';
import { sha256Hex } from '@evisa/core/server';
import { versionedCountries } from './client';
import { devCountries } from './devCountries';
import { ServiceError, type RefusalCode } from './errors';
import * as svc from './index';
import { FileIntegrityError, LocalDiskFileStore } from './localFileStore';
import { reencryptAll } from './reencryptFiles';
import { createTestDatabase, type TestDatabase } from './testing';

const system: Actor = { kind: 'system', id: 'test' };
const FX: FxRate[] = [
  { from: 'USD', to: 'ILS', rate: '3.70', source: 'test', asOf: '2026-11-29' },
  { from: 'MAD', to: 'ILS', rate: '0.37', source: 'test', asOf: '2026-11-29' },
];
const JPEG = Buffer.concat([Buffer.from([0xff, 0xd8, 0xff, 0xe0]), Buffer.from('FAKE test image, not a passport')]);
const RELIGION = 'Zzfakereligionmarker';
const NOTICE_SHA = sha256Hex('test notice text');

async function refused(p: Promise<unknown>, code: RefusalCode): Promise<ServiceError> {
  try {
    await p;
  } catch (e) {
    expect(e).toBeInstanceOf(ServiceError);
    expect((e as ServiceError).code).toBe(code);
    return e as ServiceError;
  }
  throw new Error(`expected refusal ${code}, but the call succeeded`);
}

/** A fake value that passes the real configs' rules (as the seed does). */
function fakeValue(f: Field, dates: { arrival: string; exit: string }, keys: { arrival: string; exit: string }): Answers[string] {
  const special: Record<string, Answers[string]> = {
    surname: 'TESTER', givenNames: 'FAKE A', dateOfBirth: '1990-03-15', nationality: 'ISR', 'passport.number': 'ZZ7000001',
    'passport.issueDate': '2022-01-10', 'passport.expiryDate': '2032-01-09', religion: RELIGION, [keys.arrival]: dates.arrival, [keys.exit]: dates.exit,
  };
  if (f.key in special) return special[f.key]!;
  const oneOf = f.rules.find((r) => r.name === 'oneOf')?.params?.values as unknown[] | undefined;
  if (f.type === 'boolean') return oneOf ? (oneOf[0] as boolean) : true;
  if (f.type === 'select') return f.options![0]!.value;
  if (f.type === 'country') return 'ISR';
  if (f.type === 'email') return 'traveler@example.test';
  if (f.type === 'phone') return '+972500000000';
  if (f.type === 'number') return Math.max(1, Number(f.rules.find((r) => r.name === 'min')?.params?.min ?? 1));
  if (f.type === 'date') return f.rules.some((r) => r.name === 'notFuture') ? '2020-01-01' : dates.arrival;
  const max = Number(f.rules.find((r) => r.name === 'maxLength')?.params?.max ?? 40);
  return (f.rules.some((r) => r.name === 'latinName') ? 'Fake Value' : `Fake ${f.key.split('.').pop()} 1`).slice(0, max);
}
function fakeAnswers(config: OfferedCountry, level: 'traveler' | 'trip', dates: { arrival: string; exit: string }): Answers {
  const keys = tripDateKeys(config);
  const out: Answers = {};
  for (let pass = 0; pass < 2; pass++)
    for (const f of config.fields) {
      if (f.level !== level) continue;
      if (f.when && out[f.when.field] !== f.when.equals) { delete out[f.key]; continue; }
      if (f.required || f.key in out) out[f.key] = fakeValue(f, dates, keys);
    }
  return out;
}

/** Text of every row of the tables an answer value must never reach. */
async function leakSurface(t: TestDatabase): Promise<string> {
  const parts: string[] = [];
  for (const table of ['activity_log', 'access_log', 'email_log', 'outbox', 'consents', 'check_results', 'info_requests', 'documents'])
    parts.push(JSON.stringify((await t.owner.query(`SELECT * FROM ${table}`)).rows));
  return parts.join('\n');
}

describe('special-category answers (decision A)', () => {
  let t: TestDatabase;
  let admin: Actor;
  let agent: Actor;
  /** While true, the configs come without `specialCategory`: how answers saved before the rule look. */
  let legacy = false;
  const dev = devCountries(versionedCountries, {});
  const countries = (code: string, version?: number): CountryConfig | undefined => {
    const c = dev(code, version);
    if (!legacy || !c || c.availability !== 'offered') return c;
    return { ...c, fields: c.fields.map(({ specialCategory: _s, ...f }) => f) } as CountryConfig;
  };
  const dates = { arrival: '2027-01-20', exit: '2027-01-27' };

  beforeAll(async () => {
    t = await createTestDatabase({ countries });
    t.setNow(new Date('2026-11-30T08:00:00Z'));
    admin = await t.staffActor('admin');
    agent = await t.staffActor('agent');
    for (const c of ['LK', 'VN', 'MA']) await svc.setCountryState(t.db, admin, { countryCode: c, state: 'live' });
  });
  afterAll(async () => { await t.drop(); });

  let n = 0;
  async function draft(code: 'VN' | 'LK' | 'MA', travelers = 1) {
    const config = countries(code) as OfferedCountry;
    const { userId } = await svc.ensureUser(t.db, system, { email: `sc${++n}@example.test` });
    const user: Actor = { kind: 'traveler', id: userId };
    const order = await svc.createDraftOrder(t.db, user, { countryCode: code, productCode: config.products[0]!.code, email: `payer${n}@example.test`, travelerCount: travelers, arrivalDate: dates.arrival, exitDate: dates.exit });
    await svc.saveTripAnswers(t.db, user, { orderId: order.orderId, expectedVersion: order.tripAnswersVersion, answers: fakeAnswers(config, 'trip', dates) });
    return { user, config, order, appIds: order.applications.map((a) => a.applicationId) };
  }

  it('refuses a religion answer until this traveler consented; the consent row holds no value', async () => {
    const { user, config, order, appIds } = await draft('VN', 2);
    const answers = fakeAnswers(config, 'traveler', dates);
    expect(answers.religion).toBe(RELIGION);
    const e = await refused(svc.saveAnswers(t.db, user, { applicationId: appIds[0]!, expectedVersion: 0, answers }), 'special_category_consent_missing');
    expect(e.details).toEqual({ applicationId: appIds[0], keys: ['religion'], categories: ['religion'] });
    expect(JSON.stringify(e.details) + e.message).not.toContain(RELIGION);
    // Nothing was stored: the version did not move. Clearing the value needs no consent; the other answers save.
    const { religion: _r, ...rest } = answers;
    const saved = await svc.saveAnswers(t.db, user, { applicationId: appIds[0]!, expectedVersion: 0, answers: { ...rest, religion: null } });
    expect(saved.version).toBe(1);

    const before = await svc.getSpecialCategoryConsents(t.db, user, { orderId: order.orderId });
    expect(before).toMatchObject({ categories: ['religion'], keys: ['religion'], travelers: [{ consent: null }, { consent: null }] });
    await refused(svc.recordSpecialCategoryConsent(t.db, user, { applicationId: appIds[0]!, noticeVersion: 1, noticeSha256: 'not-a-hash' }), 'invalid_input');
    await refused(svc.recordSpecialCategoryConsent(t.db, user, { applicationId: appIds[0]!, noticeVersion: 1, noticeSha256: NOTICE_SHA, categories: ['health'] }), 'invalid_input');
    const other: Actor = { kind: 'traveler', id: (await svc.ensureUser(t.db, system, { email: 'stranger@example.test' })).userId };
    await refused(svc.recordSpecialCategoryConsent(t.db, other, { applicationId: appIds[0]!, noticeVersion: 1, noticeSha256: NOTICE_SHA }), 'not_found');

    const consent = await svc.recordSpecialCategoryConsent(t.db, user, { applicationId: appIds[0]!, noticeVersion: 1, noticeSha256: NOTICE_SHA });
    expect(consent).toMatchObject({ categories: ['religion'], noticeVersion: 1, noticeSha256: NOTICE_SHA, locale: 'en' });
    await svc.recordSpecialCategoryConsent(t.db, user, { applicationId: appIds[0]!, noticeVersion: 1, noticeSha256: NOTICE_SHA }); // idempotent
    const rows = (await t.owner.query(`SELECT * FROM consents WHERE application_id = $1`, [appIds[0]])).rows;
    expect(rows).toHaveLength(1);
    expect(rows[0]).toMatchObject({ kind: 'special_category', declaration_key: 'special_category', version: 1, text_sha256: NOTICE_SHA, categories: ['religion'], country_code: 'VN' });

    await svc.saveAnswers(t.db, user, { applicationId: appIds[0]!, expectedVersion: 1, answers: { religion: RELIGION } });
    // The second traveler of the same order has not consented: still refused.
    await refused(svc.saveAnswers(t.db, user, { applicationId: appIds[1]!, expectedVersion: 0, answers: { religion: RELIGION } }), 'special_category_consent_missing');
    const after = await svc.getSpecialCategoryConsents(t.db, user, { orderId: order.orderId });
    expect(after.travelers.find((x) => x.applicationId === appIds[0])?.consent?.acceptedAt).toBeInstanceOf(Date);
    expect(after.travelers.find((x) => x.applicationId === appIds[1])?.consent).toBeNull();
    // The answer is there for its owner, and nowhere else in plain text.
    expect((await svc.resumeOrder(t.db, user, { orderId: order.orderId })).applications[0]!.answers.religion).toBe(RELIGION);
    expect(await leakSurface(t)).not.toContain(RELIGION);
    // Consent rows cannot be changed or deleted by the application role.
    await expect(t.db.pool.query(`UPDATE consents SET categories = '{health}' WHERE application_id = $1`, [appIds[0]])).rejects.toThrow();
    await expect(t.db.pool.query(`DELETE FROM consents WHERE application_id = $1`, [appIds[0]])).rejects.toThrow();
  });

  it('Sri Lanka: the COVID-19 answer is health data and needs the same consent; Morocco asks none', async () => {
    const lk = await draft('LK');
    await refused(svc.saveAnswers(t.db, lk.user, { applicationId: lk.appIds[0]!, expectedVersion: 0, answers: { covidVaccinated: false } }), 'special_category_consent_missing');
    const c = await svc.recordSpecialCategoryConsent(t.db, lk.user, { applicationId: lk.appIds[0]!, noticeVersion: 1, noticeSha256: NOTICE_SHA });
    expect(c.categories).toEqual(['health']);
    await svc.saveAnswers(t.db, lk.user, { applicationId: lk.appIds[0]!, expectedVersion: 0, answers: { covidVaccinated: false } });
    const ma = await draft('MA');
    await refused(svc.recordSpecialCategoryConsent(t.db, ma.user, { applicationId: ma.appIds[0]!, noticeVersion: 1, noticeSha256: NOTICE_SHA }), 'no_special_category');
  });

  async function payAndOpen(d: Awaited<ReturnType<typeof draft>>) {
    for (const a of d.appIds) {
      for (const doc of d.config.documents.filter((x) => x.required)) await svc.registerDocument(t.db, d.user, { applicationId: a, kind: doc.kind, mime: 'image/jpeg', content: JPEG });
    }
    await svc.recordConsents(t.db, d.user, { orderId: d.order.orderId, consents: d.config.declarations.map((x) => ({ key: x.key, version: x.version })) });
    const price = await svc.freezePriceSnapshot(t.db, d.user, { orderId: d.order.orderId, fx: FX });
    const paid = await svc.markPaidFromPaymentEvent(t.db, system, {
      id: `evt_${randomUUID()}`, provider: 'stub', providerRef: `stub_${randomUUID()}`, orderPublicNo: d.order.publicNo, currency: 'ILS',
      lines: price.lines.map((l) => ({ kind: l.kind, travelerRef: l.travelerRef, amountMinor: l.amountMinor })),
    });
    return paid.filingIds;
  }

  it('filing cannot be marked submitted while a religion answer has no consent; the agent sees the consent date', async () => {
    // Answers saved before the rule existed (the config without the marker), then the rule is on.
    legacy = true;
    const bare = await draft('VN');
    await svc.saveAnswers(t.db, bare.user, { applicationId: bare.appIds[0]!, expectedVersion: 0, answers: fakeAnswers(bare.config, 'traveler', dates) });
    const [bareFiling] = await payAndOpen(bare);
    legacy = false;
    const e = await refused(svc.markSubmitted(t.db, agent, { filingId: bareFiling! }), 'special_category_consent_missing');
    expect(e.details).toEqual({ applicationId: bare.appIds[0] });
    expect((await svc.getFiling(t.db, agent, { filingId: bareFiling! })).missing[0]).toEqual({ code: 'special_category_consent_missing', applicationId: bare.appIds[0] });
    const bareDetail = await svc.getApplicationDetail(t.db, agent, { applicationId: bare.appIds[0]! });
    expect(bareDetail.specialCategory).toMatchObject({ categories: ['religion'], answered: ['religion'], consent: null, answeredWithoutConsent: true });

    // With the consent: no such gap, and the detail carries the date for the badge.
    const ok = await draft('VN');
    await svc.recordSpecialCategoryConsent(t.db, ok.user, { applicationId: ok.appIds[0]!, noticeVersion: 1, noticeSha256: NOTICE_SHA });
    await svc.saveAnswers(t.db, ok.user, { applicationId: ok.appIds[0]!, expectedVersion: 0, answers: fakeAnswers(ok.config, 'traveler', dates) });
    const [okFiling] = await payAndOpen(ok);
    const f = await svc.getFiling(t.db, agent, { filingId: okFiling! });
    expect(f.missing.map((m) => m.code)).not.toContain('special_category_consent_missing');
    const tried = await svc.attempt(() => svc.markSubmitted(t.db, agent, { filingId: okFiling! }));
    expect(tried.ok ? 'submitted' : tried.code).not.toBe('special_category_consent_missing');
    const detail = await svc.getApplicationDetail(t.db, agent, { applicationId: ok.appIds[0]! });
    expect(detail.specialCategory).toMatchObject({ answered: ['religion'], answeredWithoutConsent: false, consent: { noticeVersion: 1, categories: ['religion'] } });
    expect(detail.answers.religion).toBe(RELIGION);

    // The values never left the encrypted answers: not in any log, the outbox or email records.
    await svc.logEmail(t.db, system, { orderId: ok.order.orderId, kind: 'payment_received', toEmail: 'payer@example.test', status: 'sent' });
    expect(await leakSurface(t)).not.toContain(RELIGION);

    // Retention: the purge drops the encrypted answers; the consent record (no value) stays.
    const purge = await svc.purgeExpired(t.db, system, { now: new Date('2030-01-01T00:00:00Z') });
    expect(purge.purgedOrderIds).toContain(ok.order.orderId);
    const app = (await t.owner.query(`SELECT answers_enc FROM applications WHERE id = $1`, [ok.appIds[0]])).rows[0];
    expect(app.answers_enc).toBeNull();
    expect((await t.owner.query(`SELECT count(*)::int AS c FROM consents WHERE application_id = $1`, [ok.appIds[0]])).rows[0].c).toBe(1);
    await refused(svc.getApplicationDetail(t.db, agent, { applicationId: ok.appIds[0]! }), 'order_purged');
  });
});

describe('documents encrypted at rest (decision B)', () => {
  let dir: string;
  const k1 = randomBytes(32);
  const k2 = randomBytes(32);
  const make = (o: Partial<ConstructorParameters<typeof LocalDiskFileStore>[0]> = {}) =>
    new LocalDiskFileStore({ dir, signingKey: Buffer.alloc(32, 7), baseUrl: 'http://localhost.test/files', encryption: { currentKeyId: 'k1', keys: { k1 } }, ...o });
  beforeAll(async () => { dir = await mkdtemp(join(tmpdir(), 'evisa-enc-')); });
  afterAll(async () => { await rm(dir, { recursive: true, force: true }); });

  it('the bytes on disk are not the upload; get and signed links give the upload back', async () => {
    const store = make();
    const upload = Buffer.concat([JPEG, randomBytes(2048)]);
    await store.put('orders/o1/d1.jpg', upload);
    const disk = await readFile(join(dir, 'orders/o1/d1.jpg'));
    expect(disk.equals(upload)).toBe(false);
    expect(disk.includes(upload.subarray(0, 32))).toBe(false);
    expect(disk.subarray(0, 4).toString()).toBe('EVF1');
    expect(await store.inspect('orders/o1/d1.jpg')).toEqual({ kind: 'sealed', keyId: 'k1' });
    expect(Buffer.from(await store.get('orders/o1/d1.jpg')).equals(upload)).toBe(true);
    const token = new URL(await store.signedUrl('orders/o1/d1.jpg', { expiresInSeconds: 60, contentType: 'image/jpeg' })).searchParams.get('token')!;
    const served = await store.readSigned(token);
    expect(served.ok && Buffer.from(served.bytes).equals(upload)).toBe(true);
    // Same content twice: a fresh IV each time, so the sealed files differ.
    await store.put('orders/o1/d2.jpg', upload);
    expect((await readFile(join(dir, 'orders/o1/d2.jpg'))).equals(disk)).toBe(false);
    expect((await readdir(join(dir, 'orders/o1'))).filter((f) => f.endsWith('.tmp'))).toEqual([]);
  });

  it('refuses a tampered file, a file moved to another key, and a key id it does not hold', async () => {
    const store = make();
    await store.put('orders/o2/a.pdf', Buffer.from('%PDF-1.4 fake'));
    const p = join(dir, 'orders/o2/a.pdf');
    const sealed = await readFile(p);
    const flipped = Buffer.from(sealed);
    flipped[flipped.length - 1]! ^= 0x01;
    await writeFile(p, flipped);
    await expect(store.get('orders/o2/a.pdf')).rejects.toMatchObject({ reason: 'tampered' });
    const token = new URL(await store.signedUrl('orders/o2/a.pdf', { expiresInSeconds: 60 })).searchParams.get('token')!;
    expect(await store.readSigned(token)).toEqual({ ok: false, reason: 'integrity' });
    // The right bytes under another storage key (the path is authenticated too).
    await writeFile(join(dir, 'orders/o2/b.pdf'), sealed);
    await expect(store.get('orders/o2/b.pdf')).rejects.toBeInstanceOf(FileIntegrityError);
    // A store without key k1 cannot read k1 files.
    await store.put('orders/o2/c.pdf', Buffer.from('x'));
    await expect(make({ encryption: { currentKeyId: 'k2', keys: { k2 } } }).get('orders/o2/c.pdf')).rejects.toMatchObject({ reason: 'unknown_key' });
    await expect(store.get('orders/o2/none.pdf')).rejects.toBeInstanceOf(FileNotFoundError);
    expect(() => make({ encryption: { currentKeyId: 'k1', keys: {} } })).toThrow(/file_encryption_key_missing/);
    expect(() => make({ encryption: { currentKeyId: 'k1', keys: { k1: randomBytes(16) } } })).toThrow(/file_encryption_key_invalid/);
  });

  it('legacy plaintext files: refused unless asked for, then sealed by reencrypt; keys rotate', async () => {
    await writeFile(join(dir, 'legacy.jpg'), JPEG);
    await expect(make().get('legacy.jpg')).rejects.toMatchObject({ reason: 'plaintext_refused' });
    expect(Buffer.from(await make({ legacyPlaintext: 'read' }).get('legacy.jpg')).equals(JPEG)).toBe(true);
    expect(await make().reencrypt('legacy.jpg')).toBe('sealed_plaintext');
    expect(Buffer.from(await make().get('legacy.jpg')).equals(JPEG)).toBe(true);
    const rotated = make({ encryption: { currentKeyId: 'k2', keys: { k1, k2 } } });
    expect(Buffer.from(await rotated.get('legacy.jpg')).equals(JPEG)).toBe(true); // old key still reads
    expect(await rotated.reencrypt('legacy.jpg')).toBe('rotated');
    expect(await rotated.inspect('legacy.jpg')).toEqual({ kind: 'sealed', keyId: 'k2' });
    expect(await rotated.reencrypt('legacy.jpg')).toBe('current');
  });

  it('through the service layer: documents rows carry the key id; the re-encrypt job updates them', async () => {
    const t = await createTestDatabase({ countries: devCountries(versionedCountries, {}) });
    try {
      const admin = await t.staffActor('admin');
      await svc.setCountryState(t.db, admin, { countryCode: 'MA', state: 'live' });
      const { userId } = await svc.ensureUser(t.db, system, { email: 'enc@example.test' });
      const user: Actor = { kind: 'traveler', id: userId };
      const order = await svc.createDraftOrder(t.db, user, { countryCode: 'MA', productCode: (devCountries(versionedCountries, {})('MA') as OfferedCountry).products[0]!.code, email: 'enc@example.test', travelerCount: 1, arrivalDate: '2027-01-20', exitDate: '2027-01-27' });
      const doc = await svc.registerDocument(t.db, user, { applicationId: order.applications[0]!.applicationId, kind: 'photo', mime: 'image/jpeg', content: JPEG });
      const [row] = (await t.owner.query(`SELECT storage_key, enc_key_id, sha256 FROM documents WHERE id = $1`, [doc.documentId])).rows;
      expect(row.enc_key_id).toBe('test1');
      expect((await readFile(join(t.fileDir, row.storage_key))).equals(JPEG)).toBe(false);
      expect(sha256Hex(Buffer.from(await t.fileStore.get(row.storage_key)))).toBe(row.sha256);
      // Rotation: a new current key, the old one kept for reading; the job re-seals and updates the row.
      const old = (t.fileStore as unknown as { opts: { encryption: { keys: Record<string, Uint8Array> } } }).opts.encryption.keys.test1!;
      const next = new LocalDiskFileStore({ dir: t.fileDir, signingKey: randomBytes(32), baseUrl: 'http://x.test', encryption: { currentKeyId: 'test2', keys: { test1: old, test2: randomBytes(32) } } });
      const counts = await reencryptAll({ ...t.db, fileStore: next } as never);
      expect(counts).toMatchObject({ rotated: 1, failed: 0 });
      expect((await t.owner.query(`SELECT enc_key_id FROM documents WHERE id = $1`, [doc.documentId])).rows[0].enc_key_id).toBe('test2');
      expect(Buffer.from(await next.get(row.storage_key)).equals(JPEG)).toBe(true);
    } finally {
      await t.drop();
    }
  });
});
