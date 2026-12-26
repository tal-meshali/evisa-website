/**
 * The traveler's "every detail is correct" confirmation (Tal's decision 1, migration 0008): the details revision
 * moves on every answer change, the confirmation is tied to it, and the pay step can require it.
 * Runs as the application role, like every db test. Fake data only.
 */
import { randomUUID } from 'node:crypto';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { zonedTimeToUtc, type Actor } from '@evisa/core';
import { FIXTURE_FX, fixtureAnswers } from '@evisa/core/fixtures';
import { ServiceError, type RefusalCode } from './errors';
import * as svc from './index';
import { createTestDatabase, type TestDatabase } from './testing';

let t: TestDatabase;
let admin: Actor, agent: Actor;
const system: Actor = { kind: 'system', id: 'test' };
const TEXT = 'I checked that every detail matches my passport and is correct.';
const JPEG = Buffer.concat([Buffer.from([0xff, 0xd8, 0xff]), Buffer.alloc(512, 7)]);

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

beforeAll(async () => {
  t = await createTestDatabase();
  admin = await t.staffActor('admin', 'Admin');
  agent = await t.staffActor('agent', 'Dana');
  t.setNow(zonedTimeToUtc(2026, 11, 29, 10, 0, 'Asia/Jerusalem'));
  await svc.setCountryState(t.db, admin, { countryCode: 'MA', state: 'live' });
});
afterAll(async () => { await t.drop(); });

let n = 900;
async function draft(count = 1) {
  const { userId } = await svc.ensureUser(t.db, system, { email: `details${++n}@example.test` });
  const user: Actor = { kind: 'traveler', id: userId };
  const order = await svc.createDraftOrder(t.db, user, { countryCode: 'MA', productCode: 'tourist-30', email: `details${n}@example.test`, travelerCount: count, arrivalDate: '2027-01-20', exitDate: '2027-01-30' });
  for (const a of order.applications) {
    await svc.saveAnswers(t.db, user, { applicationId: a.applicationId, expectedVersion: 0, answers: fixtureAnswers(++n) });
    for (const kind of ['passportPage', 'photo']) await svc.registerDocument(t.db, user, { applicationId: a.applicationId, kind, mime: 'image/jpeg', content: JPEG });
  }
  const trip = await svc.saveTripAnswers(t.db, user, { orderId: order.orderId, expectedVersion: order.tripAnswersVersion, answers: { 'contact.phone': '+972501234567' } });
  await svc.recordConsents(t.db, user, { orderId: order.orderId, consents: [{ key: 'detailsTrue', version: 1 }, { key: 'privateService', version: 2 }] });
  return { user, orderId: order.orderId, appIds: order.applications.map((a) => a.applicationId), tripVersion: trip.version };
}

describe('details confirmation', () => {
  it('moves the revision on every answer change and ties the confirmation to it', async () => {
    const d = await draft(2);
    const first = await svc.getDetailsConfirmation(t.db, d.user, { orderId: d.orderId });
    expect(first).toMatchObject({ confirmed: false, confirmedAt: null, confirmedRevision: null });

    const confirmed = await svc.confirmDetails(t.db, d.user, { orderId: d.orderId, revision: first.revision, text: TEXT });
    expect(confirmed).toMatchObject({ confirmed: true, revision: first.revision, confirmedRevision: first.revision });
    expect(confirmed.confirmedAt).toBeInstanceOf(Date);
    // Idempotent.
    await svc.confirmDetails(t.db, d.user, { orderId: d.orderId, revision: first.revision, text: TEXT });

    // A stale page cannot confirm the new answers.
    await svc.saveTripAnswers(t.db, d.user, { orderId: d.orderId, expectedVersion: d.tripVersion, answers: { 'contact.phone': '+972501234568' } });
    const afterTrip = await svc.getDetailsConfirmation(t.db, d.user, { orderId: d.orderId });
    expect(afterTrip.revision).toBeGreaterThan(first.revision);
    expect(afterTrip.confirmed).toBe(false);
    expect(afterTrip.confirmedRevision).toBe(first.revision);
    const stale = await refused(svc.confirmDetails(t.db, d.user, { orderId: d.orderId, revision: first.revision, text: TEXT }), 'details_changed');
    expect(stale.details).toEqual({ revision: afterTrip.revision });

    // A traveler's answers, a traveler added and a traveler removed each move it too.
    await svc.confirmDetails(t.db, d.user, { orderId: d.orderId, revision: afterTrip.revision, text: TEXT });
    await svc.saveAnswers(t.db, d.user, { applicationId: d.appIds[1]!, expectedVersion: 1, answers: { surname: 'TESTERSON' } });
    const afterTraveler = await svc.getDetailsConfirmation(t.db, d.user, { orderId: d.orderId });
    expect(afterTraveler.revision).toBeGreaterThan(afterTrip.revision);
    expect(afterTraveler.confirmed).toBe(false);

    await svc.confirmDetails(t.db, d.user, { orderId: d.orderId, revision: afterTraveler.revision, text: TEXT });
    const added = await svc.addTraveler(t.db, d.user, { orderId: d.orderId });
    const afterAdd = await svc.getDetailsConfirmation(t.db, d.user, { orderId: d.orderId });
    expect(afterAdd.revision).toBeGreaterThan(afterTraveler.revision);
    await svc.confirmDetails(t.db, d.user, { orderId: d.orderId, revision: afterAdd.revision, text: TEXT });
    await svc.removeTraveler(t.db, d.user, { applicationId: added.applicationId });
    const afterRemove = await svc.getDetailsConfirmation(t.db, d.user, { orderId: d.orderId });
    expect(afterRemove.revision).toBeGreaterThan(afterAdd.revision);
    expect(afterRemove.confirmed).toBe(false);

    // Stored as a consent row with the revision and the text's hash; no answer value.
    const rows = await t.owner.query("SELECT version, text_sha256, country_code FROM consents WHERE order_id = $1 AND declaration_key = 'details_accuracy' ORDER BY version", [d.orderId]);
    expect(rows.rows.map((r) => r.version)).toEqual([first.revision, afterTrip.revision, afterTraveler.revision, afterAdd.revision]);
    expect(rows.rows[0]).toMatchObject({ country_code: 'MA' });
    expect(rows.rows[0].text_sha256).toMatch(/^[0-9a-f]{64}$/);
  });

  it('the revision cannot be moved back by SQL', async () => {
    const d = await draft();
    await expect(t.db.pool.query('UPDATE orders SET details_revision = 0 WHERE id = $1', [d.orderId])).rejects.toThrow(/cannot go back/);
  });

  it('only the owner confirms; staff may read', async () => {
    const d = await draft();
    const other = await svc.ensureUser(t.db, system, { email: `other${++n}@example.test` });
    const view = await svc.getDetailsConfirmation(t.db, d.user, { orderId: d.orderId });
    await refused(svc.confirmDetails(t.db, { kind: 'traveler', id: other.userId }, { orderId: d.orderId, revision: view.revision, text: TEXT }), 'not_found');
    await refused(svc.confirmDetails(t.db, agent, { orderId: d.orderId, revision: view.revision, text: TEXT }), 'traveler_required');
    await refused(svc.confirmDetails(t.db, d.user, { orderId: d.orderId, revision: view.revision, text: '  ' }), 'invalid_input');
    await refused(svc.getDetailsConfirmation(t.db, { kind: 'traveler', id: other.userId }, { orderId: d.orderId }), 'not_found');
    expect((await svc.getDetailsConfirmation(t.db, agent, { orderId: d.orderId })).confirmed).toBe(false);
  });

  it('startPayment with requireDetailsConfirmed refuses until the current details are confirmed', async () => {
    const d = await draft();
    const quote = await svc.quoteOrder(t.db, d.user, { orderId: d.orderId, fx: FIXTURE_FX });
    const pay = { orderId: d.orderId, fx: FIXTURE_FX, expectedTotalMinor: quote.totals.totalMinor, requireDetailsConfirmed: true };
    const view = await svc.getDetailsConfirmation(t.db, d.user, { orderId: d.orderId });
    const e = await refused(svc.startPayment(t.db, d.user, pay), 'details_not_confirmed');
    expect(e.details).toEqual({ revision: view.revision });
    await svc.confirmDetails(t.db, d.user, { orderId: d.orderId, revision: view.revision, text: TEXT });
    const started = await svc.startPayment(t.db, d.user, pay);
    expect(started.orderPublicNo).toMatch(/^DV-\d{5,}$/);
    // Paid: no further confirmation is taken.
    const price = started.price;
    await svc.markPaidFromPaymentEvent(t.db, system, {
      id: `evt_${randomUUID()}`, provider: 'stub', providerRef: `stub_${randomUUID()}`, orderPublicNo: started.orderPublicNo, currency: 'ILS',
      lines: price.lines.map((l) => ({ kind: l.kind, travelerRef: l.travelerRef, amountMinor: l.amountMinor })),
    });
    await refused(svc.confirmDetails(t.db, d.user, { orderId: d.orderId, revision: view.revision, text: TEXT }), 'order_paid');
    // The back office detail shows when the traveler confirmed.
    const detail = await svc.getApplicationDetail(t.db, agent, { applicationId: d.appIds[0]! });
    expect(detail.detailsConfirmation).toMatchObject({ confirmed: true, revision: view.revision });
    expect(detail.detailsConfirmation.confirmedAt).toBeInstanceOf(Date);
  });
});

describe('the language of an order (migration 0013)', () => {
  it('is set at the start, follows the traveler and never touches another traveler', async () => {
    const mine = await draft();
    const other = await draft();
    const locales = async () => {
      const { rows } = await t.db.pool.query<{ id: string; locale: string }>('SELECT id, locale FROM orders WHERE id = ANY($1)', [[mine.orderId, other.orderId]]);
      return Object.fromEntries(rows.map((r) => [r.id === mine.orderId ? 'mine' : 'other', r.locale]));
    };
    expect(await locales()).toEqual({ mine: 'en', other: 'en' });
    expect(await svc.setTravelerLocale(t.db, mine.user, { locale: 'he' })).toEqual({ changed: 1 });
    expect(await svc.setTravelerLocale(t.db, mine.user, { locale: 'he' })).toEqual({ changed: 0 });
    expect(await locales()).toEqual({ mine: 'he', other: 'en' });
    await refused(svc.setTravelerLocale(t.db, mine.user, { locale: 'en', orderId: other.orderId }), 'not_found');
    await refused(svc.setTravelerLocale(t.db, agent, { locale: 'he' }), 'traveler_required');
    await refused(svc.setTravelerLocale(t.db, mine.user, { locale: 'fr' as 'he' }), 'invalid_input');

    const user: Actor = mine.user;
    const hebrew = await svc.createDraftOrder(t.db, user, { countryCode: 'MA', productCode: 'tourist-30', email: 'he@example.test', travelerCount: 1, locale: 'he' });
    const { rows } = await t.db.pool.query('SELECT locale FROM orders WHERE id = $1', [hebrew.orderId]);
    expect(rows).toEqual([{ locale: 'he' }]);
  });
});
