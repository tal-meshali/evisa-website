/**
 * Starting, resuming and starting over (lib/browser-filing), with the services and the runner faked: what the
 * runner is given and what is recorded, and for whom. No browser, no portal, no database. Fake data only.
 */
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { RunEvent, RunInput, RunResult } from '@evisa/portal-runner';

const REF = 'ISR-26-000001';
const calls: Array<[string, ...unknown[]]> = [];
const inputs: RunInput[] = [];
/** Per run: emits its events and returns its result. */
let script: (emit: (e: RunEvent) => Promise<void>) => Promise<Partial<RunResult>>;
let filing: ReturnType<typeof makeFiling>;
let duplicate = false;

const doc = (id: string, kind: string) => ({ documentId: id, kind, source: 'traveler', mime: 'image/jpeg', superseded: false, deleted: false });
function makeFiling(filingId: string) {
  return {
    filingId, submittedAt: null, governmentReference: null as string | null, governmentReferenceSetAt: null as Date | null,
    order: { orderId: 'o-1', orderNo: 'DV-1', countryCode: 'MA', configVersion: 7, productCode: 'evisa-standard', urgentTrack: false },
    steps: [{ stepKey: 'captcha', kind: 'captcha', done: false }, { stepKey: 'openEmailLink', kind: 'emailLink', done: false }, { stepKey: 'oneTimeCode', kind: 'otp', done: false }],
    tripAnswers: { 'trip.purpose': 'tourism', 'trip.arrivalDate': '2027-01-10', 'trip.departureDate': '2027-01-20', 'trip.addressInMorocco': 'Fake Riad' },
    travelers: [{
      applicationId: `${filingId}-a`, status: 'filing', documents: [doc('p', 'photo'), doc('pp', 'passportPage')],
      answers: { surname: 'Tester', givenNames: 'Fake', dateOfBirth: '1990-03-15', placeOfBirth: 'Fake City', sex: 'F', nationality: 'ISR', mobile: '+972500000000', 'passport.number': 'ZZ0000001', 'passport.issueDate': '2022-01-10', 'passport.expiryDate': '2032-01-09' },
    }],
    consents: [],
  };
}
const ok = (value: unknown = {}) => ({ ok: true, value });
const log = (name: string) => async (...args: unknown[]) => { calls.push([name, ...args]); return ok(); };

vi.mock('@evisa/portal-runner', async (original) => ({
  ...(await original<typeof import('@evisa/portal-runner')>()),
  preflight: () => undefined,
  runFiling: async (input: RunInput, hooks: { event: (e: RunEvent) => Promise<void> }) => {
    inputs.push(input);
    return { status: 'stopped', reference: null, screenshots: [], ...(await script(hooks.event)) };
  },
}));
vi.mock('@/lib/env', () => ({ ENV: { agencyMailbox: 'filings@agency.example.test', portalUrlOverride: '', isProduction: false } }));
vi.mock('@/lib/agency-mailbox/source', () => ({ mailboxSource: () => null }));
vi.mock('@/lib/countries', () => ({ orderConfig: () => ({ portal: { officialUrl: 'https://www.acces-maroc.ma' } }) }));
vi.mock('@/lib/services', () => ({
  filingView: async () => ok(filing), filerFilingView: async () => ok(filing),
  documentLink: async () => ok({ url: 'http://x.test/?token=t' }), filerDocumentLink: async () => ok({ url: 'http://x.test/?token=t' }),
  readSignedFile: async () => ({ ok: true, bytes: new Uint8Array([1]) }),
  filerStart: log('autoStart'), filerAttention: log('attention'), filerCodeNotAsked: log('codeNotAsked'), filerFromMailbox: log('mailbox'), filerFilingsToFile: async () => ok([]),
  tickStep: log('tick'),
  saveReference: async (...args: unknown[]) => (duplicate ? { ok: false, code: 'reference_duplicate' } : log('reference')(...args)),
}));

const { browserRun, claimCaptcha, startBrowserFiling } = await import('@/lib/browser-filing');
const dana = { kind: 'staff', id: 'dana', role: 'agent' } as never;
const noam = { kind: 'staff', id: 'noam', role: 'agent' } as never;
const of = (name: string) => calls.filter((c) => c[0] === name);
const ended = (id: string) => vi.waitFor(() => expect(browserRun(id)?.endedAt).toBeTruthy());
let n = 0;

/** A first run nobody took: the CAPTCHA is solved, the request exists, then the run stops. */
const stopsHalfway: typeof script = async (emit) => {
  await emit({ type: 'mailbox', kind: 'emailLink', state: 'done', messageId: '<link>' });
  await emit({ type: 'mailbox', kind: 'otp', state: 'done', messageId: '<code>' });
  await emit({ type: 'reference', reference: REF });
  return { reason: 'formChanged', step: 'addBeneficiary' };
};
const resumes: typeof script = async (emit) => {
  await emit({ type: 'mailbox', kind: 'otp', state: 'done', messageId: '<code-2>' });
  return { status: 'handedOver', reference: REF, step: 'review' };
};

beforeEach(() => {
  process.env.BO_BROWSER_FILING = 'live';
  process.env.BO_BROWSER_FILING_LIVE_OK = '1';
  calls.length = 0;
  inputs.length = 0;
  duplicate = false;
  filing = makeFiling(`f-${++n}`);
  script = stopsHalfway;
});

describe('starting again', () => {
  it('continues the request; the resuming person gets the reference, never the CAPTCHA', async () => {
    const id = filing.filingId;
    expect(await startBrowserFiling('auto', id)).toEqual({ ok: true });
    await ended(id);
    expect(inputs[0]!.resume).toBeUndefined();
    expect(browserRun(id)).toMatchObject({ reference: REF, captchaUnclaimed: true });
    expect(of('reference')).toEqual([]);
    expect(String((of('attention')[0]![1] as { detail: string }).detail)).toContain('a request number that is not saved yet');

    script = resumes;
    expect(await startBrowserFiling(dana, id)).toEqual({ ok: true });
    await ended(id);
    expect(inputs[1]!.resume).toEqual({ reference: REF });
    expect(of('reference')).toEqual([['reference', dana, { filingId: id, reference: REF }]]);
    expect(of('tick')).toEqual([]);
    expect(browserRun(id)).toMatchObject({ resumed: true, claimedBy: null, captchaUnclaimed: true });

    // Who solved it says so; then the first run's emails are recorded too, in order.
    expect(await claimCaptcha(noam, id)).toEqual({ ok: true });
    expect(of('tick').map((c) => c[1])).toEqual([noam]);
    expect(of('mailbox').map((c) => (c[1] as { messageId: string }).messageId)).toEqual(['<link>', '<code>', '<code-2>']);
  });

  it('after a restart of the server, from the saved reference; steps already recorded are left alone', async () => {
    filing.governmentReference = REF;
    filing.governmentReferenceSetAt = new Date();
    filing.steps.forEach((s) => (s.done = true));
    script = resumes;
    await startBrowserFiling(dana, filing.filingId);
    await ended(filing.filingId);
    expect(inputs[0]!.resume).toEqual({ reference: REF });
    expect([of('tick'), of('reference')]).toEqual([[], []]);
    expect(browserRun(filing.filingId)!.captchaUnclaimed).toBe(false);
  });

  it('starts a new request only when asked, and then records the new number', async () => {
    filing.governmentReference = REF;
    filing.governmentReferenceSetAt = new Date();
    script = async (emit) => { await emit({ type: 'mailbox', kind: 'emailLink', state: 'done', messageId: '<l>' }); await emit({ type: 'reference', reference: 'ISR-26-000009' }); return {}; };
    await startBrowserFiling(dana, filing.filingId, { newRequest: true });
    await ended(filing.filingId);
    expect(inputs[0]!.resume).toBeUndefined();
    expect(of('reference').map((c) => (c[2] as { reference: string }).reference)).toEqual(['ISR-26-000009']);
  });

  it('refuses a request number that another filing has, and a reference that is no request number', async () => {
    const id = filing.filingId;
    await startBrowserFiling('auto', id);
    await ended(id);
    duplicate = true;
    expect(await startBrowserFiling(dana, id)).toMatchObject({ ok: false, code: 'refused', problems: ['another filing has this portal request number'] });
    filing = makeFiling(`f-${++n}`);
    filing.governmentReference = 'something else';
    expect(await startBrowserFiling(dana, filing.filingId)).toMatchObject({ ok: false, code: 'badReference' });
    expect(inputs).toHaveLength(1);
  });

  it('live runs go one at a time, also when two are started at the same moment', async () => {
    let finish!: () => void;
    script = () => new Promise((r) => { finish = () => r({}); });
    const id = filing.filingId;
    const both = await Promise.all([startBrowserFiling(dana, id), startBrowserFiling(dana, 'f-other'), startBrowserFiling('auto', 'f-third')]);
    expect(both).toEqual([{ ok: true }, { ok: false, code: 'mailboxBusy' }, { ok: false, code: 'busy' }]);
    await vi.waitFor(() => expect(finish).toBeTypeOf('function'));
    finish();
    await ended(id);
    script = async () => ({});
    filing = makeFiling('f-other');
    expect(await startBrowserFiling(dana, 'f-other')).toEqual({ ok: true });
    await ended('f-other');
  });
});
