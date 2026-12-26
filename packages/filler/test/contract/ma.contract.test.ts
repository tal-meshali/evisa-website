/**
 * Contract test: Morocco config -> assist sheet -> ma-mock target -> LOCAL MOCK over HTTP (127.0.0.1).
 * Stops before the submit call (declaration + final submit). Skips when python3 or the mock is missing.
 */
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { getOffered } from '@evisa/countries';
import { buildAssistSheet, mappingFindings, planFilingSheets, targetOverrides, type AssistSheet } from '../../src/index';
import { getMockTarget } from '../../src/targets/index';
import { maMockOpenEmailedLink, maMockSolveCaptchaAndSendEmail, maMockTickTravelConditions } from '../mock-only/human-stand-in';
import { fakeFileBytes, mockRequest } from '../mock-only/loopback-http';
import { mockAvailability, startMock, type RunningMock } from '../mock-only/mock-server';
import { isoDate, syntheticOrder } from '../synthetic-order';

/** The mocks check dates against their own clock, so the order is generated for the real today (printed below). */
const TODAY = new Date();
import { bodyFromSheet, reportFindings, stepOf } from './sheet-to-api';

/** What the mock refuses to go on without (its eligibility call, `APPLICANT_FIELDS`, `TRIP_FIELDS`, required documents). */
const MOCK_REQUIRES = {
  eligibility: ['nationality', 'passportType', 'purpose'],
  person: ['surname', 'givenNames', 'dateOfBirth', 'placeOfBirth', 'sex', 'nationality', 'occupation', 'mobile', 'passportType',
    'passportNumber', 'passportIssuingAuthority', 'passportIssueDate', 'passportExpiryDate'],
  trip: ['purpose', 'arrivalDate', 'departureDate', 'addressInMorocco', 'processing'],
  documents: ['passport_bio', 'photo'],
};

/** From the sheet, or a target constant for what only the mock asks (sex, address in Morocco). */
const FROM = /^(sheet: |target constant)/;

const available = mockAvailability('MA');
if (!available.ok) console.warn(`SKIPPED: Morocco contract test: ${available.reason}`);

describe.skipIf(!available.ok)(`MA contract against the local mock${available.ok ? '' : ` (skipped: ${available.reason})`}`, () => {
  const config = getOffered('MA');
  const target = getMockTarget('MA')!;
  const product = 'evisa-express';
  let mock: RunningMock;
  let sheet: AssistSheet;
  const mockOnlyFindings: string[] = [];

  beforeAll(async () => {
    mock = await startMock('MA');
    const plan = planFilingSheets(config, syntheticOrder(config, { travelers: 3, today: TODAY }));
    expect(plan).toHaveLength(1);
    sheet = buildAssistSheet(config, plan[0]!.filingData, { overrides: targetOverrides(target) });
  }, 30_000);
  afterAll(async () => mock?.stop());

  it('runs on loopback only, against the mock in safe mode', async () => {
    expect(mock.baseUrl).toMatch(/^http:\/\/127\.0\.0\.1:\d+$/);
    expect((await mockRequest(`${mock.baseUrl}/healthz`)).json).toEqual({ ok: true, ctf: false });
    await expect(mockRequest('https://127.0.0.1/')).rejects.toThrow(/Refusing/);
  });

  it('fills a family file (applicant and two beneficiaries) from the sheet and stops before the submit', async () => {
    const base = mock.baseUrl;
    const mailbox = sheet.mailbox.address!;
    expect(sheet.mailbox.portalEmailsIt).toBe(true);

    // 1. eligibility check with the applicant's values
    const elig = bodyFromSheet(sheet, stepOf(target, 'eligibilityCheck'), 0, { product });
    expect(elig.missing).toEqual([]);
    for (const name of MOCK_REQUIRES.eligibility) expect(elig.sources[name], `mock requires ${name}`).toMatch(/^sheet: /);
    const e = await mockRequest(`${base}/api/v1/eligibility`, { method: 'POST', json: elig.body });
    expect(e.json).toMatchObject({ eligible: true, category: 'A', nationality: 'ISR' });

    // 2. the email page: the address comes from the sheet; CAPTCHA, emailed link and travel conditions are
    //    the person's steps, done here by the mock-only stand-in
    const email = bodyFromSheet(sheet, stepOf(target, 'enterEmail'), 0, { product });
    expect(email.body).toEqual({ email: mailbox, confirmEmail: mailbox });
    await maMockSolveCaptchaAndSendEmail(base, { email: mailbox, confirmEmail: mailbox, eligibilityToken: e.json.eligibilityToken });
    const { applicationId, session } = await maMockOpenEmailedLink(base, mailbox);
    const auth = { 'X-Session': session };
    const conditions = await maMockTickTravelConditions(base, session, applicationId);
    const sworn = config.declarations.filter((d) => d.source === 'government').length;
    if (conditions.length !== sworn) mockOnlyFindings.push(`the mock has ${conditions.length} travel conditions, the config has ${sworn} government declarations`);

    // 3. applicant
    const applicant = bodyFromSheet(sheet, stepOf(target, 'personalInformation'), 0, { product });
    expect(applicant.missing).toEqual([]);
    for (const name of MOCK_REQUIRES.person) expect(applicant.sources[name], `mock requires ${name}`).toMatch(FROM);
    const a = await mockRequest(`${base}/api/v1/applications/${applicationId}/applicant`, { method: 'PUT', headers: auth, json: applicant.body });
    expect({ status: a.status, error: a.json?.error, fields: a.json?.fields ?? a.json?.field }).toEqual({ status: 200, error: undefined, fields: undefined });

    // 4. trip, with the processing speed of the product bought
    const trip = bodyFromSheet(sheet, stepOf(target, 'tripDetails'), 0, { product });
    expect(trip.missing).toEqual([]);
    expect(Object.keys(trip.body).sort()).toEqual([...MOCK_REQUIRES.trip].sort());
    expect(trip.body['processing']).toBe('express');
    const t = await mockRequest(`${base}/api/v1/applications/${applicationId}/trip`, { method: 'PUT', headers: auth, json: trip.body });
    expect({ status: t.status, error: t.json?.error }).toEqual({ status: 200, error: undefined });

    // 5. family members
    const members: Array<Record<string, string>> = [];
    for (const traveler of sheet.travelers.slice(1)) {
      expect(traveler.role).toBe('beneficiary');
      const built = bodyFromSheet(sheet, stepOf(target, 'familyMembers'), traveler.index, { product });
      expect(built.missing).toEqual([]);
      for (const name of MOCK_REQUIRES.person) expect(built.sources[name], `mock requires ${name}`).toMatch(FROM);
      const r = await mockRequest(`${base}/api/v1/applications/${applicationId}/beneficiaries`, { method: 'POST', headers: auth, json: built.body });
      expect({ status: r.status, error: r.json?.error }).toEqual({ status: 201, error: undefined });
      members.push(built.body);
    }

    // 6. attachments: the applicant's prepared files, under the names the sheet lists
    const files = sheet.files[0]!.files;
    for (const f of stepOf(target, 'attachments').files) {
      const row = files.find((x) => x.kind === f.documentKind)!;
      expect(row.missing).toBe(false);
      const fake = fakeFileBytes(row.fileName!);
      const r = await mockRequest(`${base}/api/v1/applications/${applicationId}/documents`, {
        method: 'POST',
        headers: auth,
        json: { type: f.api, filename: row.fileName, dataBase64: fake.data.toString('base64') },
      });
      expect({ type: f.api, status: r.status, error: r.json?.error }).toEqual({ type: f.api, status: 201, error: undefined });
    }
    mockOnlyFindings.push('the mock keeps one set of attachments per file; the config asks for a photo and a passport page per person');

    // read back: the mock holds what the sheet said; nothing was filed
    const stored = (await mockRequest(`${base}/api/v1/applications/${applicationId}`, { headers: auth })).json;
    for (const name of MOCK_REQUIRES.person) expect(stored.applicant[name], name).toBe(applicant.body[name]);
    expect(stored.trip).toEqual(trip.body);
    expect(stored.beneficiaries).toHaveLength(2);
    stored.beneficiaries.forEach((b: Record<string, string>, i: number) => {
      for (const name of MOCK_REQUIRES.person) expect(b[name], `${name} of member ${i + 1}`).toBe(members[i]![name]);
    });
    expect(stored.email).toBe(mailbox);
    expect(Object.keys(stored.documents).sort()).toEqual([...MOCK_REQUIRES.documents].sort());
    expect(stored.requiredDocuments.sort()).toEqual([...MOCK_REQUIRES.documents].sort());
    expect(stored).toMatchObject({ status: 'draft', applicationNumber: null, paid: false });
    expect(stored.requestCode).toMatch(/^ISR-\d{2}-\d{6}$/);
  });

  it('the mock really checks: a value in the live form format is refused', async () => {
    const liveSheet = buildAssistSheet(config, planFilingSheets(config, syntheticOrder(config, { travelers: 1, today: TODAY }))[0]!.filingData);
    const elig = bodyFromSheet(liveSheet, stepOf(target, 'eligibilityCheck'), 0, { product });
    expect(elig.body['nationality']).toBe('ISRAEL');
    const r = await mockRequest(`${mock.baseUrl}/api/v1/eligibility`, { method: 'POST', json: elig.body });
    expect(r.status).toBe(422); // the mock takes ISR; the live list says ISRAEL
  });

  it('reports where config and mock differ', async () => {
    const findings = mappingFindings(target, config);
    expect(findings.filter((f) => f.kind === 'notMappedInConfig').map((f) => f.key)).toEqual([]);
    const reference = (await mockRequest(`${mock.baseUrl}/api/v1/reference`)).json;
    const max = reference.rules.maxBeneficiaries + 1;
    if (config.portal.maxGroup !== max) mockOnlyFindings.push(`the mock takes at most ${max} people per file; config portal.maxGroup is ${config.portal.maxGroup ?? 'not set'}`);
    reportFindings(`MA config vs morocco-evisa-mock (synthetic order dated ${isoDate(TODAY)})`, [...findings.map((f) => `${f.kind}: ${f.key} (${f.detail})`), ...mockOnlyFindings.map((f) => `mock: ${f}`)]);
  });
});
