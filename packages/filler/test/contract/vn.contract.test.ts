/**
 * Contract test: Vietnam config -> assist sheet -> vn-mock target -> LOCAL MOCK over HTTP (127.0.0.1).
 *
 * The mock's API has ONE call for the whole form, and that call is also the declaration, the CAPTCHA and
 * the final submit. So this test uploads the two files, then sends the form with the declaration
 * unticked: the mock validates every field and refuses to file. Nothing is ever submitted.
 * Skips when python3 or the mock is missing.
 */
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { getOffered } from '@evisa/countries';
import { buildAssistSheet, mappingFindings, planFilingSheets, targetOverrides, type AssistSheet } from '../../src/index';
import { getMockTarget } from '../../src/targets/index';
import { vnMockValidateWithoutFiling } from '../mock-only/human-stand-in';
import { fakeFileBytes, mockRequest, multipartFile } from '../mock-only/loopback-http';
import { mockAvailability, startMock, type RunningMock } from '../mock-only/mock-server';
import { isoDate, syntheticOrder } from '../synthetic-order';

/** The mocks check dates against their own clock, so the order is generated for the real today (printed below). */
const TODAY = new Date();
import { bodyFromSheet, getPath, reportFindings, stepOf, type BuiltBody } from './sheet-to-api';

/** What the mock's `validate_application` requires, and what it stores without requiring. */
const MOCK_REQUIRES = ['personal.surname', 'personal.givenNames', 'personal.sex', 'personal.dateOfBirth', 'personal.nationality', 'personal.email',
  'personal.religion', 'personal.placeOfBirth', 'confirmEmail', 'passport.number', 'passport.kind', 'passport.expiryDate', 'trip.entryType',
  'trip.purpose', 'trip.validFrom', 'trip.validTo', 'trip.entryPort', 'trip.exitPort', 'trip.addressInVietnam', 'trip.province'];
const MOCK_STORES_TOO = ['personal.phone', 'personal.occupation', 'passport.issuingAuthority', 'passport.issueDate'];

const available = mockAvailability('VN');
if (!available.ok) console.warn(`SKIPPED: Vietnam contract test: ${available.reason}`);

describe.skipIf(!available.ok)(`VN contract against the local mock${available.ok ? '' : ` (skipped: ${available.reason})`}`, () => {
  const config = getOffered('VN');
  const target = getMockTarget('VN')!;
  const product = 'evisa-multiple';
  let mock: RunningMock;
  let sheets: AssistSheet[];

  beforeAll(async () => {
    mock = await startMock('VN');
    const plan = planFilingSheets(config, syntheticOrder(config, { travelers: 2, today: TODAY }));
    expect(plan).toHaveLength(2); // one application, one sheet, per traveler
    sheets = plan.map((p) => buildAssistSheet(config, p.filingData, { overrides: targetOverrides(target) }));
  }, 30_000);
  afterAll(async () => mock?.stop());

  async function uploadsFor(sheet: AssistSheet): Promise<Record<string, string>> {
    const ids: Record<string, string> = {};
    for (const f of stepOf(target, 'uploads').files) {
      const row = sheet.files[0]!.files.find((x) => x.kind === f.documentKind)!;
      expect(row.missing).toBe(false);
      const fake = fakeFileBytes(row.fileName!);
      const r = await mockRequest(`${mock.baseUrl}/api/v1/uploads/${f.api}`, { method: 'POST', raw: multipartFile(row.fileName!, fake.contentType, fake.data) });
      expect({ kind: f.api, status: r.status }).toEqual({ kind: f.api, status: 201 });
      ids[f.api!] = r.json.uploadId;
    }
    return ids;
  }
  function formFor(sheet: AssistSheet): BuiltBody {
    const built = bodyFromSheet(sheet, stepOf(target, 'personal'), 0, { product });
    return bodyFromSheet(sheet, stepOf(target, 'trip'), 0, { product }, built);
  }

  it('runs on loopback only, against the mock in faithful mode (no CTF, no relaxed identities)', async () => {
    expect(mock.baseUrl).toMatch(/^http:\/\/127\.0\.0\.1:\d+$/);
    expect((await mockRequest(`${mock.baseUrl}/api/v1/captcha`)).json.debugHint).toBeUndefined();
    await expect(mockRequest('http://evisa.example.org/api/v1/config')).rejects.toThrow(/Refusing/);
  });

  it('each traveler gets an own application: files uploaded, every field accepted, nothing filed', async () => {
    for (const [i, sheet] of sheets.entries()) {
      expect(sheet.travelers.map((t) => t.ref)).toEqual([`traveler-${i + 1}`]);
      const uploads = await uploadsFor(sheet);
      const form = formFor(sheet);
      expect(form.missing).toEqual([]);
      for (const name of [...MOCK_REQUIRES, ...MOCK_STORES_TOO]) {
        expect(getPath(form.body, name), `mock takes ${name}`).toBeTruthy();
        expect(form.sources[name], name).toMatch(/^sheet|^target constant/);
      }
      expect(form.body['personal'].email).toBe(sheet.mailbox.address);
      expect(form.body['trip'].entryType).toBe('multiple');

      const r = await vnMockValidateWithoutFiling(mock.baseUrl, { ...form.body, photoId: uploads['photo'], passportImageId: uploads['passport'] }, mock.captchaBypass);
      // The only thing the mock objects to is the unticked declaration: every field passed its checks.
      expect({ status: r.status, fields: r.json?.fields }).toEqual({ status: 422, fields: { declaration: 'you must confirm the declaration' } });
    }
    const outbox = (await mockRequest(`${mock.baseUrl}/_mock/outbox`)).json as unknown[];
    expect(outbox).toEqual([]); // no registration code was ever issued
  });

  it('the mock really checks: a missing value and a live-format value are both refused', async () => {
    const sheet = sheets[0]!;
    const uploads = await uploadsFor(sheet);
    const ids = { photoId: uploads['photo'], passportImageId: uploads['passport'] };
    const form = formFor(sheet);
    const broken = structuredClone(form.body);
    delete broken['personal'].religion;
    broken['trip'].entryPort = 'Tan Son Nhat International Airport'; // the live option text; the mock takes SGN
    const r = await vnMockValidateWithoutFiling(mock.baseUrl, { ...broken, ...ids }, mock.captchaBypass);
    expect(r.status).toBe(422);
    expect(Object.keys(r.json.fields).sort()).toEqual(['declaration', 'personal.religion', 'trip.entryPort']);

    const liveSheet = buildAssistSheet(config, planFilingSheets(config, syntheticOrder(config, { travelers: 1, today: TODAY }))[0]!.filingData);
    const live = formFor(liveSheet);
    const l = await vnMockValidateWithoutFiling(mock.baseUrl, { ...live.body, ...ids }, mock.captchaBypass);
    expect(Object.keys(l.json.fields)).toEqual(expect.arrayContaining(['personal.sex', 'personal.dateOfBirth', 'personal.nationality', 'passport.kind', 'trip.purpose', 'trip.entryPort']));
  });

  it('reports where config and mock differ', async () => {
    const findings = mappingFindings(target, config);
    expect(findings.filter((f) => f.kind === 'notMappedInConfig')).toEqual([]);
    const mockConfig = (await mockRequest(`${mock.baseUrl}/api/v1/config`)).json;
    const extra: string[] = [];
    const option = (key: string) => config.fields.find((f) => f.key === key)!.options!.map((o) => o.value).sort();
    if (JSON.stringify(option('trip.entryPort')) !== JSON.stringify(mockConfig.ports.map((p: { id: string }) => p.id).sort())) extra.push('port list differs between config and mock');
    if (JSON.stringify(option('trip.province')) !== JSON.stringify([...mockConfig.provinces].sort())) extra.push('province list differs between config and mock');
    extra.push('the mock has one call for form, declaration, CAPTCHA and submit; fields were checked with the declaration unticked');
    reportFindings(`VN config vs vietnam-evisa-mock (synthetic order dated ${isoDate(TODAY)})`, [...findings.map((f) => `${f.kind}: ${f.key} (${f.detail})`), ...extra.map((f) => `mock: ${f}`)]);
  });
});
