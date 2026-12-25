/**
 * Seed a development database with FAKE data only: two staff and a few orders in different statuses.
 * Passports are ZZ + 7 digits, emails end in .test, people are "TESTER". Everything goes through the
 * service layer, so the seeded rows obey every rule.
 *
 *   pnpm --filter @evisa/db migrate && pnpm --filter @evisa/db seed
 *
 * Needs DATABASE_ADMIN_URL (owner; falls back to DATABASE_URL), DATABASE_URL (application role, created if missing), ANSWERS_MASTER_KEY, PASSPORT_HMAC_KEY, FILE_LINK_SIGNING_KEY (repo-root .env; keys from
 * scripts/dev-keys.mjs). Uses the real country configs through `devCountries()` (dev-only "verified").
 */
import { randomUUID } from 'node:crypto';
import { getCountry, listCountries, tripDateKeys, type Field, type OfferedCountry } from '@evisa/countries';
import { addDays, POLICY, zonedDate, type Actor, type Answers, type FxRate } from '@evisa/core';
import { sha256Hex } from '@evisa/core/server';
import { createDbFromEnv, versionedCountries } from './client';
import { devCountries } from './devCountries';
import { adminUrlFromEnv, migrateFromEnv } from './migrate';
import * as svc from './index';
import { staff } from './schema';

const system: Actor = { kind: 'system', id: 'seed' };
const FX: FxRate[] = [
  { from: 'USD', to: 'ILS', rate: '3.70', source: 'seed (fake rate)', asOf: '2026-11-29' },
  { from: 'MAD', to: 'ILS', rate: '0.37', source: 'seed (fake rate)', asOf: '2026-11-29' },
];
const FAKE_PDF = Buffer.from('%PDF-1.4\n% FAKE decision file created by the seed script. Not a government document.\n');
const FAKE_JPEG = Buffer.concat([Buffer.from([0xff, 0xd8, 0xff, 0xe0]), Buffer.from('FAKE seed image, not a real passport or photo')]);

let counter = 0;

/** A fake value that satisfies a field's type and the rules the configs use. */
function fakeValue(f: Field, n: number, dates: { arrival: string; exit: string }, keys: { arrival: string; exit: string }): Answers[string] {
  const special: Record<string, Answers[string]> = {
    surname: 'TESTER', givenNames: `FAKE ${'ABCDEFGHIJ'[n % 10]}`, dateOfBirth: '1990-03-15', nationality: 'ISR',
    'passport.number': `ZZ${String(1000000 + n).slice(-7)}`, 'passport.issueDate': '2022-01-10', 'passport.expiryDate': '2032-01-09',
    [keys.arrival]: dates.arrival, [keys.exit]: dates.exit,
  };
  if (f.key in special) return special[f.key]!;
  const oneOf = f.rules.find((r) => r.name === 'oneOf')?.params?.values as unknown[] | undefined;
  if (f.type === 'boolean') return oneOf ? (oneOf[0] as boolean) : false;
  if (f.type === 'select') return f.options![0]!.value;
  if (f.type === 'country') return 'ISR';
  if (f.type === 'email') return `traveler${n}@example.test`;
  if (f.type === 'phone') return '+972500000000';
  if (f.type === 'number') return Math.max(1, Number(f.rules.find((r) => r.name === 'min')?.params?.min ?? 1));
  if (f.type === 'date') return f.rules.some((r) => r.name === 'notFuture') ? '2020-01-01' : dates.arrival;
  const max = Number(f.rules.find((r) => r.name === 'maxLength')?.params?.max ?? 40);
  const text = f.rules.some((r) => r.name === 'latinName') ? 'Fake Value' : `Fake ${f.key.split('.').pop()} 1`;
  return text.slice(0, max);
}

function fakeAnswers(config: OfferedCountry, level: 'traveler' | 'trip', n: number, dates: { arrival: string; exit: string }): Answers {
  const keys = tripDateKeys(config);
  const out: Answers = {};
  // Two passes so that `when` conditions see the values they depend on.
  for (let pass = 0; pass < 2; pass++)
    for (const f of config.fields) {
      if (f.level !== level) continue;
      if (f.when && out[f.when.field] !== f.when.equals) { delete out[f.key]; continue; }
      if (f.required || f.key in out) out[f.key] = fakeValue(f, n, dates, keys);
    }
  return out;
}

async function main() {
  if (process.env.NODE_ENV === 'production') throw new Error('The seed script creates fake data and must not run in production.');
  for (const k of ['ANSWERS_MASTER_KEY', 'PASSPORT_HMAC_KEY', 'FILE_LINK_SIGNING_KEY', 'FILE_ENCRYPTION_KEY'])
    if (!process.env[k]) throw new Error(`${k} is not set. Run "node scripts/dev-keys.mjs >> .env" in the repo root first.`);
  // Migrations and the seed run as the owner (DATABASE_ADMIN_URL); the apps connect as the application role (DATABASE_URL).
  for (const line of await migrateFromEnv()) console.log(line);
  const db = createDbFromEnv({ countries: devCountries(versionedCountries), fileBaseUrl: `${process.env.BACKOFFICE_URL ?? 'http://localhost:3001'}/files`, env: { ...process.env, DATABASE_URL: adminUrlFromEnv() }, autoReady: false });
  try {
    const existing = await db.orm.select().from(staff);
    if (existing.some((s) => s.email === 'admin@staff.test')) {
      console.log('Already seeded (admin@staff.test exists). Nothing done.');
      return;
    }
    const { staffId: adminId } = await svc.createStaff(db, system, { email: 'admin@staff.test', displayName: 'Admin A. (fake)', role: 'admin' });
    const { staffId: agentId } = await svc.createStaff(db, system, { email: 'agent@staff.test', displayName: 'Dana K. (fake)', role: 'agent' });
    const admin: Actor = { kind: 'staff', id: adminId, role: 'admin', mfaVerifiedAt: new Date() };
    const agent: Actor = { kind: 'staff', id: agentId, role: 'agent', mfaVerifiedAt: new Date() };

    const offered = listCountries().filter((c): c is OfferedCountry => c.availability === 'offered');
    for (const c of offered) await svc.setCountryState(db, admin, { countryCode: c.code, state: 'live' });

    const today = zonedDate(new Date(), POLICY.workWeek.timeZone);
    const dates = { arrival: addDays(today, 30), exit: addDays(today, 37) };

    type Stage = 'unpaid' | 'paid' | 'needs_fixes' | 'ready' | 'submitted' | 'approved' | 'rejected';
    const make = async (code: string, travelers: number, stage: Stage, assign: boolean, urgent = false) => {
      const config = devCountries(getCountry)(code) as OfferedCountry;
      const n = ++counter;
      const { userId } = await svc.ensureUser(db, system, { email: `traveler${n}@example.test` });
      const user: Actor = { kind: 'traveler', id: userId };
      const order = await svc.createDraftOrder(db, user, { countryCode: code, productCode: config.products[0]!.code, email: `traveler${n}@example.test`, travelerCount: travelers, arrivalDate: dates.arrival, exitDate: dates.exit });
      await svc.saveTripAnswers(db, user, { orderId: order.orderId, expectedVersion: order.tripAnswersVersion, answers: fakeAnswers(config, 'trip', n, dates) });
      for (const a of order.applications) {
        // Religion / health answers need the traveler's consent first (migration 0007). The seed has no browser:
        // the notice hash is of a fixed text that says so, never the real notice's.
        if (svc.specialCategoryFields(config).length)
          await svc.recordSpecialCategoryConsent(db, user, { applicationId: a.applicationId, noticeVersion: 1, noticeSha256: sha256Hex('SEED (fake): special-category notice not shown to anyone') });
        await svc.saveAnswers(db, user, { applicationId: a.applicationId, expectedVersion: 0, answers: fakeAnswers(config, 'traveler', n * 10 + a.position, dates) });
        for (const d of config.documents.filter((x) => x.required))
          await svc.registerDocument(db, user, { applicationId: a.applicationId, kind: d.kind, mime: d.accept[0]!, content: FAKE_JPEG });
      }
      await svc.recordConsents(db, user, { orderId: order.orderId, consents: config.declarations.map((d) => ({ key: d.key, version: d.version })) });
      const appIds = order.applications.map((a) => a.applicationId);
      const done = (extra = '') => console.log(`  ${order.publicNo}  ${code}  ${travelers} traveler(s)  ${stage}${urgent ? '  urgent track' : ''}${extra}`);
      if (stage === 'unpaid') return done();

      // The government's urgent track (pricing, Tal): the order is filed as the urgent-track product.
      if (urgent) await svc.setOrderUrgent(db, user, { orderId: order.orderId, urgent: true });
      const quote = await svc.quoteOrder(db, user, { orderId: order.orderId, fx: FX });
      // The traveler confirms every detail before paying (decision 1, migration 0008), as the site requires.
      const details = await svc.getDetailsConfirmation(db, user, { orderId: order.orderId });
      await svc.confirmDetails(db, user, { orderId: order.orderId, revision: details.revision, text: 'I checked that every detail matches my passport and is correct. (seed)' });
      const { price } = await svc.startPayment(db, user, { orderId: order.orderId, fx: FX, expectedTotalMinor: quote.totals.totalMinor, requireDetailsConfirmed: true });
      const paid = await svc.markPaidFromPaymentEvent(db, system, {
        id: `seed-evt-${randomUUID()}`, provider: 'stub', providerRef: `seed-${randomUUID()}`, orderPublicNo: order.publicNo, currency: 'ILS',
        lines: price.lines.map((l) => ({ kind: l.kind, travelerRef: l.travelerRef, amountMinor: l.amountMinor })),
      });
      if (assign) await svc.assignOrder(db, admin, { orderId: order.orderId, toStaffId: agentId });
      if (stage === 'paid') return done();
      if (stage === 'needs_fixes') {
        await svc.requestInfo(db, agent, { applicationId: appIds[0]!, items: [{ type: 'field', key: 'givenNames' }], message: 'Please check the spelling of the given names against the passport page.' });
        return done();
      }
      for (const id of appIds) {
        // Seed data is generated, not typed by a person: anything a check still flags is overridden, visibly.
        const detail = await svc.getApplicationDetail(db, admin, { applicationId: id });
        for (const r of detail.checks?.results ?? []) if (r.result === 'fail' && !r.override) await svc.overrideCheck(db, admin, { checkResultId: r.id, reason: 'Seed data: generated fake answers' });
        await svc.markReady(db, agent, { applicationId: id });
      }
      if (stage === 'ready') return done();
      let i = 0;
      for (const filingId of paid.filingIds) {
        const f = await svc.getFiling(db, agent, { filingId });
        for (const s of f.steps) {
    if (s.done || s.mode === 'guide' || s.mode === 'consent' || s.mode === 'reference' || s.mode === 'withPayment') continue;
    if (s.kind === 'payment') await svc.recordGovFeePayment(db, agent, { filingId, amountMinor: f.feeDue.original[0]?.amountMinor ?? 0, currency: f.feeDue.original[0]?.currency ?? 'USD', cardLabel: 'Fake company card ending 0000' });
    else if (s.mode === 'mailbox') await svc.completeMailboxStep(db, agent, { filingId, stepKey: s.stepKey, messageId: `<test-${randomUUID()}@mailbox.test>` });
    else await svc.tickFilingStep(db, agent, { filingId, stepKey: s.stepKey });
        }
        await svc.setGovernmentReference(db, agent, { filingId, reference: `FAKE-${code}-${order.publicNo.slice(3)}-${++i}` });
        await svc.markSubmitted(db, agent, { filingId });
      }
      if (stage === 'submitted') return done();
      for (const id of appIds)
        await svc.recordDecision(db, agent, { applicationId: id, outcome: stage, govReference: `FAKE-DEC-${order.publicNo.slice(3)}`, decisionDate: today, file: { bytes: FAKE_PDF, mime: 'application/pdf' } });
      done();
    };

    console.log('Staff: admin@staff.test (admin), agent@staff.test (agent). Sign-in is set up by the back office app.');
    console.log('Orders:');
    const has = (code: string) => offered.some((c) => c.code === code);
    const pick = (code: string) => (has(code) ? code : offered[0]!.code);
    await make(pick('LK'), 2, 'unpaid', false);
    await make(pick('LK'), 2, 'paid', false);
    await make(pick('MA'), 2, 'needs_fixes', true);
    await make(pick('VN'), 2, 'ready', true);
    await make(pick('LK'), 1, 'submitted', true);
    await make(pick('MA'), 1, 'approved', true);
    await make(pick('VN'), 1, 'rejected', true);
    // Last, so the numbers above stay as they were: a Morocco order on the government's urgent track (Express).
    if (has('MA')) await make('MA', 1, 'ready', true, true);
    // The back office end-to-end run only: a Morocco family larger than one portal request, filed in two parts.
    if (process.env.SEED_SPLIT_FAMILY_ORDER === '1' && has('MA')) await make('MA', 12, 'paid', false);
    // The back office end-to-end run only: a Morocco order paid with passing checks, so the system marks it
    // ready on its own and automatic filing starts it (Tal 2026-12-05). After the others: nothing above moves.
    if (process.env.SEED_AUTO_FILING_ORDER === '1' && has('MA')) {
      db.deps.autoReady = true;
      await make('MA', 2, 'paid', false);
      db.deps.autoReady = false;
    }
    console.log('Done. All of it is fake data.');
  } finally {
    await db.close();
  }
}

main().catch((e) => {
  console.error(`Seed failed: ${e?.code ?? ''} ${e?.message ?? e}`, e?.details ?? '');
  process.exit(1);
});
