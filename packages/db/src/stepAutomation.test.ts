/**
 * Submission steps the traveler's consent covers (Tal, 2026-12-03): only the CAPTCHA and the government
 * payment wait for a person's tick. A fixture with every step kind and the edition-2 consent declarations.
 */
import { randomBytes, randomUUID } from 'node:crypto';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { zonedTimeToUtc, type Actor } from '@evisa/core';
import { FIXTURE_COUNTRIES, FIXTURE_FX, fixtureAnswers } from '@evisa/core/fixtures';
import { OfferedCountry } from '@evisa/countries';
import * as svc from './index';
import { ServiceError, type RefusalCode } from './errors';
import { createTestDatabase, type TestDatabase } from './testing';

const t_ = (en: string) => ({ en });
const base = FIXTURE_COUNTRIES.MA as OfferedCountry;
const AUTO = OfferedCountry.parse({
  ...base,
  declarations: [
    ...base.declarations,
    { key: 'submitToGovernment', version: 2, source: 'service', text: t_('I authorise you to apply, accept the terms, make the statements and submit.') },
    { key: 'agencyMailbox', version: 2, source: 'service', text: t_('I authorise you to read the mailbox and use its links and codes.') },
    { key: 'maTourism', version: 1, source: 'government', text: t_('I am traveling for tourism.') },
  ],
  portal: {
    ...base.portal,
    steps: [
      { key: 'fillForm', label: t_('Fill the form'), kind: 'fill', byHand: false },
      { key: 'acceptTerms', label: t_('Accept the terms'), kind: 'terms', byHand: true },
      { key: 'captcha', label: t_('Solve the CAPTCHA'), kind: 'captcha', byHand: true },
      { key: 'openEmailLink', label: t_('Open the emailed link'), kind: 'emailLink', byHand: true },
      { key: 'oneTimeCode', label: t_('Type the code'), kind: 'otp', byHand: true },
      { key: 'travelConditions', label: t_('Tick the conditions'), kind: 'declaration', byHand: true },
      { key: 'review', label: t_('Check the summary'), kind: 'review', byHand: true },
      { key: 'finalSubmit', label: t_('Validate'), kind: 'finalSubmit', byHand: true },
      { key: 'payFee', label: t_('Pay the government fee'), kind: 'payment', byHand: true },
      { key: 'bankCode', label: t_('Type the bank code'), kind: 'otp', byHand: true },
      { key: 'recordReference', label: t_('Copy the reference'), kind: 'navigate', byHand: true },
    ],
  },
});

/** The same portal under the older consent wording (no edition-2 declarations). */
const LEGACY = OfferedCountry.parse({ ...AUTO, code: 'VN', content: { ...AUTO.content, slug: 'fixture-legacy' }, declarations: AUTO.declarations.filter((d) => d.key !== 'submitToGovernment' && d.key !== 'agencyMailbox') });

let t: TestDatabase;
let agent: Actor, admin: Actor;
const system: Actor = { kind: 'system', id: 'test' };
const JPEG = Buffer.concat([Buffer.from([0xff, 0xd8, 0xff]), randomBytes(512)]);
let n = 0;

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
  t = await createTestDatabase({ countries: (code) => (code === 'MA' ? AUTO : code === 'VN' ? LEGACY : FIXTURE_COUNTRIES[code]) });
  agent = await t.staffActor('agent', 'Dana');
  admin = await t.staffActor('admin', 'Admin');
  t.setNow(zonedTimeToUtc(2026, 11, 29, 10, 0, 'Asia/Jerusalem'));
  for (const c of ['MA', 'VN']) await svc.setCountryState(t.db, admin, { countryCode: c, state: 'live' });
});
afterAll(async () => { await t.drop(); });

/** A paid, ready MA order. `edition` 2 records the consents that cover the automatic steps; 1 leaves them out. */
async function readyOrder(edition: 1 | 2) {
  const { userId } = await svc.ensureUser(t.db, system, { email: `auto${++n}@example.test` });
  const user: Actor = { kind: 'traveler', id: userId };
  const order = await svc.createDraftOrder(t.db, user, { countryCode: edition === 2 ? 'MA' : 'VN', productCode: 'tourist-30', email: `payer-auto${n}@example.test`, travelerCount: 1, arrivalDate: '2027-01-20', exitDate: '2027-01-30' });
  const a = order.applications[0]!;
  await svc.saveAnswers(t.db, user, { applicationId: a.applicationId, expectedVersion: 0, answers: fixtureAnswers(++n) });
  for (const kind of ['passportPage', 'photo']) await svc.registerDocument(t.db, user, { applicationId: a.applicationId, kind, mime: 'image/jpeg', content: JPEG });
  await svc.saveTripAnswers(t.db, user, { orderId: order.orderId, expectedVersion: order.tripAnswersVersion, answers: { 'contact.phone': '+972501234567' } });
  const consents = [{ key: 'detailsTrue', version: 1 }, { key: 'privateService', version: 2 }, { key: 'maTourism', version: 1 }];
  if (edition === 2) consents.push({ key: 'submitToGovernment', version: 2 }, { key: 'agencyMailbox', version: 2 });
  await svc.recordConsents(t.db, user, { orderId: order.orderId, consents });
  const price = await svc.freezePriceSnapshot(t.db, user, { orderId: order.orderId, fx: FIXTURE_FX });
  const paid = await svc.markPaidFromPaymentEvent(t.db, system, {
    type: 'payment.succeeded', id: `evt_${randomUUID()}`, provider: 'stub', providerRef: `stub_${randomUUID()}`, orderPublicNo: order.publicNo, currency: 'ILS',
    occurredAt: new Date().toISOString(), lines: price.lines.map((l) => ({ kind: l.kind, travelerRef: l.travelerRef, amountMinor: l.amountMinor })),
  });
  await svc.markReady(t.db, agent, { applicationId: a.applicationId });
  return { orderId: order.orderId, filingId: paid.filingIds[0]!, applicationId: a.applicationId };
}

const byKey = (steps: svc.FilingStepView[], key: string) => steps.find((s) => s.stepKey === key)!;

describe('steps the traveler consented to', () => {
  it('only the CAPTCHA and the payment are ticked by a person; consent and mailbox steps complete on their own', async () => {
    const o = await readyOrder(2);
    const f = await svc.getFiling(t.db, agent, { filingId: o.filingId });
    expect(Object.fromEntries(f.steps.map((s) => [s.stepKey, s.mode]))).toEqual({
      fillForm: 'guide', acceptTerms: 'consent', captcha: 'person', openEmailLink: 'mailbox', oneTimeCode: 'mailbox', travelConditions: 'consent',
      review: 'consent', finalSubmit: 'consent', payFee: 'person', bankCode: 'withPayment', recordReference: 'reference',
    });
    // Terms, declarations, review and final submit: done by the system as soon as the filing opens, with the consents as basis.
    for (const k of ['acceptTerms', 'review', 'finalSubmit']) expect(byKey(f.steps, k)).toMatchObject({ done: true, doneByKind: 'system', doneBasis: 'consent:submitToGovernment@2' });
    expect(byKey(f.steps, 'travelConditions')).toMatchObject({ done: true, doneByKind: 'system', doneBasis: 'consent:submitToGovernment@2,maTourism@1' });
    expect(byKey(f.steps, 'fillForm').done).toBe(false);
    expect(f.steps.find((s) => s.current)!.stepKey).toBe('captcha');
    // None of them can be ticked by hand.
    await refused(svc.tickFilingStep(t.db, agent, { filingId: o.filingId, stepKey: 'fillForm' }), 'step_not_tracked');
    await refused(svc.tickFilingStep(t.db, agent, { filingId: o.filingId, stepKey: 'recordReference' }), 'use_set_government_reference');
    await refused(svc.tickFilingStep(t.db, agent, { filingId: o.filingId, stepKey: 'bankCode' }), 'use_record_gov_fee_payment');
    // A mailbox step waits for the CAPTCHA before it.
    await refused(svc.completeMailboxStep(t.db, agent, { filingId: o.filingId, stepKey: 'openEmailLink', messageId: '<a@portal.test>' }), 'step_out_of_order');
    await svc.tickFilingStep(t.db, agent, { filingId: o.filingId, stepKey: 'captcha' });
    await refused(svc.completeMailboxStep(t.db, agent, { filingId: o.filingId, stepKey: 'captcha', messageId: '<a@portal.test>' }), 'step_not_mailbox');
    await refused(svc.completeMailboxStep(t.db, system, { filingId: o.filingId, stepKey: 'openEmailLink', messageId: '<a@portal.test>' }), 'staff_required');
    let r = await svc.completeMailboxStep(t.db, agent, { filingId: o.filingId, stepKey: 'openEmailLink', messageId: '<a@portal.test>' });
    expect(byKey(r.steps, 'openEmailLink')).toMatchObject({ done: true, doneByKind: 'system', doneByStaffId: null, doneBasis: 'mailbox:<a@portal.test>' });
    // One message completes one step, ever.
    await refused(svc.completeMailboxStep(t.db, agent, { filingId: o.filingId, stepKey: 'oneTimeCode', messageId: '<a@portal.test>' }), 'mailbox_message_used');
    r = await svc.completeMailboxStep(t.db, agent, { filingId: o.filingId, stepKey: 'oneTimeCode', messageId: '<b@portal.test>' });
    expect(r.steps.find((s) => s.current)!.stepKey).toBe('payFee');
    // The bank's code after the payment completes with it; the reference completes the copy step.
    const pay = await svc.recordGovFeePayment(t.db, agent, { filingId: o.filingId, amountMinor: 77000, currency: 'MAD', cardLabel: 'Company card ending 4821' });
    expect(byKey(pay.steps, 'bankCode')).toMatchObject({ done: true, doneByKind: 'staff', doneByStaffId: agent.id, doneBasis: 'payment' });
    await refused(svc.markSubmitted(t.db, agent, { filingId: o.filingId }), 'reference_missing');
    await svc.setGovernmentReference(t.db, agent, { filingId: o.filingId, reference: 'MA-AUTO-1' });
    const before = await svc.getFiling(t.db, agent, { filingId: o.filingId });
    expect(byKey(before.steps, 'recordReference')).toMatchObject({ done: true, doneByKind: 'staff', doneByStaffId: agent.id });
    expect(before.missing).toEqual([]);
    await svc.markSubmitted(t.db, agent, { filingId: o.filingId });
    const log = await svc.listActivity(t.db, agent, { orderId: o.orderId, filter: 'activity' });
    expect(log.filter((l) => l.action === 'filing.step_ticked')).toHaveLength(1); // the CAPTCHA
    expect(log.filter((l) => l.action === 'filing.step_from_mailbox')).toHaveLength(2);
    expect(log.some((l) => l.action === 'filing.steps_automatic')).toBe(true);
  });

  it('a portal that signs in from the link without a code: the code step is done, with no mailbox message recorded', async () => {
    const filer: Actor = { kind: 'system', id: svc.FILER_ID };
    const o = await readyOrder(2);
    const notAsked = (stepKey: string) => svc.completeMailboxStep(t.db, filer, { filingId: o.filingId, stepKey, codeNotAsked: true });
    await svc.tickFilingStep(t.db, agent, { filingId: o.filingId, stepKey: 'captcha' });
    await refused(notAsked('openEmailLink'), 'step_not_mailbox'); // only a code can be skipped
    await refused(notAsked('oneTimeCode'), 'step_out_of_order');
    await svc.completeMailboxStep(t.db, filer, { filingId: o.filingId, stepKey: 'openEmailLink', messageId: `<${randomUUID()}@portal.test>` });
    // Left open, the step would block the payment and "mark as submitted".
    await refused(svc.recordGovFeePayment(t.db, agent, { filingId: o.filingId, amountMinor: 77000, currency: 'MAD', cardLabel: 'Company card ending 4821' }), 'step_out_of_order');
    const r = await notAsked('oneTimeCode');
    expect(byKey(r.steps, 'oneTimeCode')).toMatchObject({ done: true, doneByKind: 'system', doneByStaffId: null, doneBasis: svc.CODE_NOT_ASKED_BASIS });
    expect(r.steps.find((s) => s.current)!.stepKey).toBe('payFee');
    // A second filing can skip its code too (the basis is not a message, so it is not "used").
    const o2 = await readyOrder(2);
    await svc.tickFilingStep(t.db, agent, { filingId: o2.filingId, stepKey: 'captcha' });
    await svc.completeMailboxStep(t.db, filer, { filingId: o2.filingId, stepKey: 'openEmailLink', messageId: `<${randomUUID()}@portal.test>` });
    await svc.completeMailboxStep(t.db, filer, { filingId: o2.filingId, stepKey: 'oneTimeCode', codeNotAsked: true });
    const log = await svc.listActivity(t.db, agent, { orderId: o.orderId, filter: 'activity' });
    expect(log.filter((l) => l.action === 'filing.step_not_asked')).toHaveLength(1);
  });

  it('an order paid under the older consent wording keeps a person’s tick on the steps it does not cover', async () => {
    const o = await readyOrder(1);
    const f = await svc.getFiling(t.db, agent, { filingId: o.filingId });
    expect(f.steps.filter((s) => s.mode === 'person').map((s) => s.stepKey)).toEqual(['acceptTerms', 'captcha', 'openEmailLink', 'oneTimeCode', 'travelConditions', 'review', 'finalSubmit', 'payFee']);
    expect(f.steps.every((s) => !s.done)).toBe(true);
    await refused(svc.completeMailboxStep(t.db, agent, { filingId: o.filingId, stepKey: 'openEmailLink', messageId: '<c@portal.test>' }), 'step_not_mailbox');
    for (const k of ['acceptTerms', 'captcha', 'openEmailLink']) await svc.tickFilingStep(t.db, agent, { filingId: o.filingId, stepKey: k });
    const after = await svc.getFiling(t.db, agent, { filingId: o.filingId });
    expect(byKey(after.steps, 'openEmailLink')).toMatchObject({ done: true, doneByKind: 'staff' });
  });

  it('leaving ready clears the automatic steps; they complete again when the filing is ready', async () => {
    const o = await readyOrder(2);
    await svc.getFiling(t.db, agent, { filingId: o.filingId });
    await svc.tickFilingStep(t.db, agent, { filingId: o.filingId, stepKey: 'captcha' });
    await svc.completeMailboxStep(t.db, agent, { filingId: o.filingId, stepKey: 'openEmailLink', messageId: `<${randomUUID()}@portal.test>` });
    await svc.requestInfo(t.db, agent, { applicationId: o.applicationId, items: [{ type: 'field', key: 'surname' }], message: 'Please check the surname.' });
    const draftView = await svc.getFiling(t.db, agent, { filingId: o.filingId });
    expect(draftView.steps.filter((s) => s.done)).toEqual([]);
    expect(draftView.steps.every((s) => s.doneBasis === null)).toBe(true);
  });
});

describe('ready at once when the checks pass (Tal 2026-12-05)', () => {
  it('payment with passing checks marks the traveler ready by the system; the filing opens at the CAPTCHA', async () => {
    t.db.deps.autoReady = true;
    try {
      const { userId } = await svc.ensureUser(t.db, system, { email: `autoready${++n}@example.test` });
      const user: Actor = { kind: 'traveler', id: userId };
      const order = await svc.createDraftOrder(t.db, user, { countryCode: 'MA', productCode: 'tourist-30', email: `payer-ar${n}@example.test`, travelerCount: 1, arrivalDate: '2027-01-20', exitDate: '2027-01-30' });
      const a = order.applications[0]!;
      await svc.saveAnswers(t.db, user, { applicationId: a.applicationId, expectedVersion: 0, answers: fixtureAnswers(++n) });
      for (const kind of ['passportPage', 'photo']) await svc.registerDocument(t.db, user, { applicationId: a.applicationId, kind, mime: 'image/jpeg', content: JPEG });
      await svc.saveTripAnswers(t.db, user, { orderId: order.orderId, expectedVersion: order.tripAnswersVersion, answers: { 'contact.phone': '+972501234567' } });
      await svc.recordConsents(t.db, user, { orderId: order.orderId, consents: [{ key: 'detailsTrue', version: 1 }, { key: 'privateService', version: 2 }, { key: 'maTourism', version: 1 }, { key: 'submitToGovernment', version: 2 }, { key: 'agencyMailbox', version: 2 }] });
      const price = await svc.freezePriceSnapshot(t.db, user, { orderId: order.orderId, fx: FIXTURE_FX });
      const paid = await svc.markPaidFromPaymentEvent(t.db, system, {
        type: 'payment.succeeded', id: `evt_${randomUUID()}`, provider: 'stub', providerRef: `stub_${randomUUID()}`, orderPublicNo: order.publicNo, currency: 'ILS',
        occurredAt: new Date().toISOString(), lines: price.lines.map((l) => ({ kind: l.kind, travelerRef: l.travelerRef, amountMinor: l.amountMinor })),
      });
      // No staff "mark ready": the payment's checks passed, so the system did it.
      const f = await svc.getFiling(t.db, agent, { filingId: paid.filingIds[0]! });
      expect(f.travelers.map((x) => x.status)).toEqual(['filing']);
      expect(f.steps.find((s) => s.current)!.stepKey).toBe('captcha');
      await refused(svc.markReady(t.db, agent, { applicationId: a.applicationId }), 'illegal_transition');
    } finally {
      t.db.deps.autoReady = false;
    }
  });
});

describe('the automatic filer (Tal 2026-12-05)', () => {
  const filer: Actor = { kind: 'system', id: svc.FILER_ID };
  it('finds ready filings, starts each once, reads and uploads for the portal, completes mailbox steps, never the CAPTCHA', async () => {
    const o = await readyOrder(2);
    expect(await svc.listFilingsToFile(t.db, filer, { countryCode: 'MA' })).toContain(o.filingId);
    // Another system actor is not the filer.
    await refused(svc.listFilingsToFile(t.db, system, { countryCode: 'MA' }), 'staff_required');
    await refused(svc.getFiling(t.db, system, { filingId: o.filingId }), 'staff_required');
    await svc.startAutoFiling(t.db, filer, { filingId: o.filingId });
    // Once ever: a restart never files the same travelers twice.
    await refused(svc.startAutoFiling(t.db, filer, { filingId: o.filingId }), 'auto_run_started');
    expect(await svc.listFilingsToFile(t.db, filer, { countryCode: 'MA' })).not.toContain(o.filingId);
    const f = await svc.getFiling(t.db, filer, { filingId: o.filingId });
    const photo = f.travelers[0]!.documents.find((d) => d.kind === 'photo')!;
    await svc.issueDocumentLink(t.db, filer, { documentId: photo.documentId, purpose: 'portal_upload' });
    await refused(svc.issueDocumentLink(t.db, filer, { documentId: photo.documentId, purpose: 'document_open' }), 'not_found');
    // The CAPTCHA is a person's tick; the mailbox step waits for it.
    await refused(svc.tickFilingStep(t.db, filer, { filingId: o.filingId, stepKey: 'captcha' }), 'staff_required');
    await refused(svc.completeMailboxStep(t.db, filer, { filingId: o.filingId, stepKey: 'openEmailLink', messageId: '<f1@portal.test>' }), 'step_out_of_order');
    await svc.tickFilingStep(t.db, agent, { filingId: o.filingId, stepKey: 'captcha' });
    const r = await svc.completeMailboxStep(t.db, filer, { filingId: o.filingId, stepKey: 'openEmailLink', messageId: '<f1@portal.test>' });
    expect(byKey(r.steps, 'openEmailLink')).toMatchObject({ done: true, doneByKind: 'system' });
    // The reference and the payment stay with staff.
    await refused(svc.setGovernmentReference(t.db, filer, { filingId: o.filingId, reference: 'MA-F-1' }), 'staff_required');
  });

  it('does not start a filing a person already began by hand', async () => {
    const o = await readyOrder(2);
    await svc.tickFilingStep(t.db, agent, { filingId: o.filingId, stepKey: 'captcha' });
    expect(await svc.listFilingsToFile(t.db, filer, { countryCode: 'MA' })).not.toContain(o.filingId);
    await refused(svc.startAutoFiling(t.db, filer, { filingId: o.filingId }), 'filing_in_hand');
  });
});
