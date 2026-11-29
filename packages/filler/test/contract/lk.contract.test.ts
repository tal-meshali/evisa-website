/**
 * Contract test: Sri Lanka config -> assist sheet -> lk-mock target -> LOCAL MOCK over HTTP (127.0.0.1).
 * Stops before the confirm call (declaration + final submit). Skips when python3 or the mock is missing.
 */
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { getOffered } from '@evisa/countries';
import { buildAssistSheet, mappingFindings, planFilingSheets, targetOverrides, type AssistSheet } from '../../src/index';
import { getMockTarget } from '../../src/targets/index';
import { lkMockAcceptTermsAndOpenDraft } from '../mock-only/human-stand-in';
import { mockRequest } from '../mock-only/loopback-http';
import { mockAvailability, startMock, type RunningMock } from '../mock-only/mock-server';
import { isoDate, syntheticOrder } from '../synthetic-order';

/** The mocks check dates against their own clock, so the order is generated for the real today (printed below). */
const TODAY = new Date();
import { bodyFromSheet, reportFindings, stepOf } from './sheet-to-api';

/** What the mock refuses to go on without (its `APPLICANT_FIELDS`, the start call and the contact call). */
const MOCK_REQUIRES = {
  start: ['applicationType', 'etaType'],
  applicant: ['title', 'surname', 'otherNames', 'dateOfBirth', 'gender', 'nationality', 'countryOfBirth', 'occupation', 'passportNumber',
    'passportIssueDate', 'passportExpiryDate', 'purpose', 'intendedArrivalDate', 'addressInSriLanka', 'homeAddress'],
  contact: ['email', 'confirmEmail'],
};

const available = mockAvailability('LK');
if (!available.ok) console.warn(`SKIPPED: Sri Lanka contract test: ${available.reason}`);

describe.skipIf(!available.ok)(`LK contract against the local mock${available.ok ? '' : ` (skipped: ${available.reason})`}`, () => {
  const config = getOffered('LK');
  const target = getMockTarget('LK')!;
  const product = config.products[0]!.code;
  let mock: RunningMock;
  let sheet: AssistSheet;

  beforeAll(async () => {
    mock = await startMock('LK');
    const plan = planFilingSheets(config, syntheticOrder(config, { travelers: 3, today: TODAY }));
    expect(plan).toHaveLength(1);
    sheet = buildAssistSheet(config, plan[0]!.filingData, { overrides: targetOverrides(target) });
  }, 30_000);
  afterAll(async () => mock?.stop());

  it('runs on loopback only, against the mock in safe mode', async () => {
    expect(mock.baseUrl).toMatch(/^http:\/\/127\.0\.0\.1:\d+$/);
    expect((await mockRequest(`${mock.baseUrl}/healthz`)).json).toEqual({ ok: true, mode: 'safe' });
    await expect(mockRequest('http://eta.example.org/healthz')).rejects.toThrow(/Refusing/);
  });

  it('fills a group of three from the sheet and stops before the declaration and the submit', async () => {
    // start page: values from the target constants; the terms are the person's (mock-only stand-in)
    const start = bodyFromSheet(sheet, stepOf(target, 'chooseApplication'), 0, { product });
    expect(start.missing).toEqual([]);
    expect(Object.keys(start.body).sort()).toEqual([...MOCK_REQUIRES.start].sort());
    expect(start.body).toEqual({ applicationType: 'group', etaType: 'tourist' });
    const draft = await lkMockAcceptTermsAndOpenDraft(mock.baseUrl, start.body as { applicationType: string; etaType: string });
    const auth = { 'X-Draft-Token': draft.draftToken };

    // one applicant page per traveler, in filing order
    const sent: Array<Record<string, string>> = [];
    for (const traveler of sheet.travelers) {
      const built = bodyFromSheet(sheet, stepOf(target, 'applicants'), traveler.index, { product });
      expect(built.missing, `traveler ${traveler.index + 1}`).toEqual([]);
      for (const name of MOCK_REQUIRES.applicant) expect(built.sources[name], `mock requires ${name}`).toMatch(/^sheet: /);
      const r = await mockRequest(`${mock.baseUrl}/api/v1/applications/${draft.id}/applicants/${traveler.index}`, { method: 'PUT', headers: auth, json: built.body });
      expect({ status: r.status, error: r.json?.error, fields: r.json?.fields }).toEqual({ status: 200, error: undefined, fields: undefined });
      sent.push(built.body);
    }

    // contact page: the agency mailbox, typed twice
    const contact = bodyFromSheet(sheet, stepOf(target, 'contact'), 0, { product });
    expect(contact.missing).toEqual([]);
    for (const name of MOCK_REQUIRES.contact) expect(contact.sources[name]).toBe('sheet.mailbox');
    expect(contact.body['email']).toBe('filing-dv00000@agency.example.test');
    expect(contact.body['phone']).toMatch(/^\+\d+$/);
    const c = await mockRequest(`${mock.baseUrl}/api/v1/applications/${draft.id}/contact`, { method: 'PUT', headers: auth, json: contact.body });
    expect(c.status).toBe(200);

    // read back: the mock holds exactly what the sheet said, and nothing was filed
    const stored = (await mockRequest(`${mock.baseUrl}/api/v1/applications/${draft.id}`, { headers: auth })).json;
    expect(stored.applicants).toHaveLength(3);
    stored.applicants.forEach((a: Record<string, string>, i: number) => {
      for (const name of MOCK_REQUIRES.applicant) expect(a[name], `${name} of traveler ${i + 1}`).toBe(sent[i]![name]);
    });
    expect(stored.contact).toEqual({ email: contact.body['email'], phone: contact.body['phone'] });
    expect(stored).toMatchObject({ status: 'draft', referenceNumber: null, applicationType: 'group' });
    const outbox = (await mockRequest(`${mock.baseUrl}/_mock/outbox`)).json as Array<{ to: string }>;
    expect(outbox.filter((m) => m.to === contact.body['email'])).toEqual([]);
  });

  it('the mock really checks: a value in the live form format is refused', async () => {
    const liveSheet = buildAssistSheet(config, planFilingSheets(config, syntheticOrder(config, { travelers: 1, today: TODAY }))[0]!.filingData);
    const built = bodyFromSheet(liveSheet, stepOf(target, 'applicants'), 0, { product });
    expect(built.missing).toEqual(['homeAddress']); // the config gives it no official mapping
    const draft = await lkMockAcceptTermsAndOpenDraft(mock.baseUrl, { applicationType: 'individual', etaType: 'tourist' });
    const r = await mockRequest(`${mock.baseUrl}/api/v1/applications/${draft.id}/applicants/0`, {
      method: 'PUT',
      headers: { 'X-Draft-Token': draft.draftToken },
      json: { ...built.body, homeAddress: 'x' },
    });
    expect(r.status).toBe(422); // "Female", "Sightseeing or Holidaying", MM-DD-YYYY are the live form's, not the mock's
  });

  it('reports where config and mock differ', () => {
    const findings = mappingFindings(target, config);
    expect(findings.filter((f) => f.kind === 'notMappedInConfig').map((f) => f.key)).toEqual(['homeAddress']);
    reportFindings(`LK config vs srilanka-eta-mock (synthetic order dated ${isoDate(TODAY)})`, findings.map((f) => `${f.kind}: ${f.key} (${f.detail})`));
  });
});
