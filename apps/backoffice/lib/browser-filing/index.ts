/**
 * Browser filing (Tal 2026-12-03): when a filing is ready, the back office opens a visible browser on the
 * machine it runs on, and `@evisa/portal-runner` fills and submits the government form. A person does only
 * the CAPTCHA and the government payment, in that same browser. Server only.
 *
 *   BO_BROWSER_FILING=off   (default) no button; staff file by hand with the assist sheet
 *   BO_BROWSER_FILING=mock  the local Morocco mock (BO_PORTAL_URL_OVERRIDE, 127.0.0.1 only), development and tests
 *   BO_BROWSER_FILING=live  the real portal. Refused unless NODE_ENV=production or BO_BROWSER_FILING_LIVE_OK=1.
 *   BO_BROWSER_FILING_SUBMIT=0  stop on the review page instead of submitting (a dry run)
 *
 * The browser opens where the back office server runs, so this is for a back office run on a staff member's
 * own computer (a filing station). As the run goes on it records what the services already record: the
 * CAPTCHA step ticked by the staff member who started the run (they solved it), the mailbox steps from the
 * agency mailbox, and the portal's reference. The government payment is still recorded by hand in the panel.
 *
 * The run state is kept in memory (one run per filing) and shown on the submission panel. Prepared files
 * are written to a private temporary folder and deleted when the run ends. Nothing here logs a passport value.
 */
import 'server-only';
import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { maLiveDriver, maMockDriver, preflight, runFiling, RunRefused, type Driver, type MailboxFind, type RunEvent, type RunResult } from '@evisa/portal-runner';
import { allowedHostsFor, pickMessages, type MailboxMessage } from '../agency-mailbox/extract';
import { mailboxSource } from '../agency-mailbox/source';
import { orderConfig } from '../countries';
import { ENV } from '../env';
import { completeFromMailbox, documentLink, filingView, readSignedFile, saveReference, tickStep, type FilingView, type StaffActor } from '../services';
import { FilingInputError, portalDocument, toRunInput } from './input';

export type BrowserFilingMode = 'off' | 'mock' | 'live';

export function browserFilingMode(): BrowserFilingMode {
  const m = (process.env.BO_BROWSER_FILING ?? 'off').trim();
  if (m === 'mock') return ENV.portalUrlOverride ? 'mock' : 'off';
  if (m === 'live') return ENV.isProduction || process.env.BO_BROWSER_FILING_LIVE_OK === '1' ? 'live' : 'off';
  return 'off';
}
const submitAllowed = () => process.env.BO_BROWSER_FILING_SUBMIT !== '0';

export interface BrowserRunView {
  filingId: string;
  startedBy: string;
  startedAt: Date;
  /** running | awaitingPayment | paid | handedOver | stopped */
  status: 'running' | RunResult['status'];
  step: string | null;
  /** What the person is asked to do now (CAPTCHA, payment, a page), or null. */
  waitingFor: { kind: string; message: string } | null;
  /** For stopped / handedOver: why, in words that hold no passport value. */
  reason: string | null;
  detail: string | null;
  reference: string | null;
  endedAt: Date | null;
}

interface RunEntry extends BrowserRunView {
  abort: AbortController;
}

/** One registry per server process (kept across hot reloads in development). */
const g = globalThis as unknown as { __evisaBrowserRuns?: Map<string, RunEntry> };
const runs = (g.__evisaBrowserRuns ??= new Map<string, RunEntry>());

export function browserRun(filingId: string): BrowserRunView | null {
  const r = runs.get(filingId);
  if (!r) return null;
  const { abort: _a, ...view } = r;
  return view;
}

export type StartRefusal = 'off' | 'notMorocco' | 'running' | 'submitted' | 'notReady' | 'noMailbox' | 'refused' | 'error';

function driverFor(mode: BrowserFilingMode): Driver {
  return mode === 'live' ? maLiveDriver() : maMockDriver(ENV.portalUrlOverride);
}

/**
 * Starts a run for a filing and returns at once (the run goes on in the background). Refusals: the mode is
 * off, not a Morocco filing, already running, already submitted, not every traveler is ready, no agency
 * mailbox, or the runner's own guards (`problems`: wording without values).
 */
export async function startBrowserFiling(actor: StaffActor, filingId: string): Promise<{ ok: true } | { ok: false; code: StartRefusal; problems?: string[] }> {
  const mode = browserFilingMode();
  if (mode === 'off') return { ok: false, code: 'off' };
  const existing = runs.get(filingId);
  if (existing && existing.status === 'running') return { ok: false, code: 'running' };
  const fv = await filingView(actor, filingId);
  if (!fv.ok) return { ok: false, code: 'error' };
  const f = fv.value;
  if (f.order.countryCode !== 'MA') return { ok: false, code: 'notMorocco' };
  if (f.submittedAt) return { ok: false, code: 'submitted' };
  if (f.travelers.some((t) => t.status !== 'ready_to_submit')) return { ok: false, code: 'notReady' };
  if (!ENV.agencyMailbox) return { ok: false, code: 'noMailbox' };
  const config = orderConfig(f.order.countryCode, f.order.configVersion);
  if (!config) return { ok: false, code: 'error' };
  const product = f.order.urgentTrack ? 'evisa-express' : (f.order.productCode as 'evisa-standard');
  const driver = driverFor(mode);

  // Check everything that needs no file before writing any file.
  let dir: string | null = null;
  try {
    const names = new Map<string, string>();
    for (const t of f.travelers) for (const kind of ['photo', 'passportPage']) { const d = portalDocument(t.documents, kind); if (d) names.set(d.documentId, 'pending'); }
    preflight(toRunInput(f, { product, mailbox: ENV.agencyMailbox, files: names }), { driver, allowLive: mode === 'live' });

    dir = await mkdtemp(join(tmpdir(), 'evisa-filing-'));
    const files = new Map<string, string>();
    let n = 0;
    for (const t of f.travelers)
      for (const kind of ['photo', 'passportPage']) {
        const d = portalDocument(t.documents, kind);
        if (!d) continue;
        const link = await documentLink(actor, { documentId: d.documentId, purpose: 'portal_upload' });
        if (!link.ok) throw new RunRefused([`a ${kind} could not be read`]);
        const token = new URL(link.value.url).searchParams.get('token') ?? '';
        const file = await readSignedFile(token);
        if (!file.ok) throw new RunRefused([`a ${kind} could not be read`]);
        const path = join(dir, `${++n}-${kind}.${d.mime === 'application/pdf' ? 'pdf' : 'jpg'}`);
        await writeFile(path, file.bytes, { mode: 0o600 });
        files.set(d.documentId, path);
      }
    const input = toRunInput(f, { product, mailbox: ENV.agencyMailbox, files });
    preflight(input, { driver, allowLive: mode === 'live' });

    const entry: RunEntry = {
      filingId, startedBy: actor.id, startedAt: new Date(), status: 'running', step: null, waitingFor: null, reason: null, detail: null, reference: null, endedAt: null,
      abort: new AbortController(),
    };
    runs.set(filingId, entry);
    const cleanup = dir;
    dir = null;
    void runInBackground(actor, f, entry, input, driver, mode).finally(() => rm(cleanup, { recursive: true, force: true }));
    return { ok: true };
  } catch (e) {
    if (dir) await rm(dir, { recursive: true, force: true });
    if (e instanceof RunRefused || e instanceof FilingInputError) return { ok: false, code: 'refused', problems: e.problems };
    return { ok: false, code: 'error' };
  }
}

export function cancelBrowserFiling(filingId: string): boolean {
  const r = runs.get(filingId);
  if (!r || r.status !== 'running') return false;
  r.abort.abort();
  return true;
}

async function runInBackground(actor: StaffActor, f: FilingView, entry: RunEntry, input: Parameters<typeof runFiling>[0], driver: Driver, mode: BrowserFilingMode): Promise<void> {
  const stepOfKind = (kind: string) => f.steps.find((s) => s.kind === kind)?.stepKey ?? null;
  const portalUrls = [orderConfig(f.order.countryCode, f.order.configVersion)?.portal.officialUrl ?? '', ENV.portalUrlOverride];
  let captchaTicked = false;
  const tickCaptcha = async () => {
    const key = stepOfKind('captcha');
    if (captchaTicked || !key || f.steps.find((s) => s.stepKey === key)?.done) return;
    captchaTicked = true;
    await tickStep(actor, { filingId: f.filingId, stepKey: key });
  };
  const event = async (e: RunEvent) => {
    if (e.type === 'step' && e.state === 'started') entry.step = e.step;
    if (e.type === 'handoff') entry.waitingFor = e.state === 'waiting' ? { kind: e.kind, message: e.message } : null;
    // The CAPTCHA is done once the page moved on (mock) or the portal's email arrived (live), whichever the
    // run reports first; the person who started the run solved it in its browser, so it is their tick.
    if ((e.type === 'handoff' && e.kind === 'captcha' && e.state === 'done') || (e.type === 'mailbox' && e.kind === 'emailLink' && e.state === 'done')) await tickCaptcha();
    if (e.type === 'mailbox' && e.state === 'done' && e.messageId) {
      const key = stepOfKind(e.kind);
      if (key) await completeFromMailbox(actor, { filingId: f.filingId, stepKey: key, messageId: e.messageId }); // already done by the panel: refused, fine
    }
    if (e.type === 'reference') {
      entry.reference = e.reference;
      await saveReference(actor, { filingId: f.filingId, reference: e.reference });
    }
  };
  const mailbox = mode === 'mock' ? mockOutbox(ENV.portalUrlOverride, input.mailbox) : agencyMailbox(input.mailbox, allowedHostsFor(portalUrls));
  let result: RunResult;
  try {
    result = await runFiling(input, { event, mailbox }, { driver, allowLive: mode === 'live', allowSubmit: submitAllowed(), signal: entry.abort.signal, headless: process.env.BO_BROWSER_FILING_HEADLESS === '1' });
  } catch {
    result = { status: 'stopped', reason: 'formChanged', step: entry.step ?? 'start', detail: 'the browser could not be started or the run failed', reference: null, screenshots: [] };
  }
  Object.assign(entry, {
    status: result.status,
    reason: result.reason ?? null,
    detail: result.detail ?? null,
    step: result.step ?? entry.step,
    reference: result.reference ?? entry.reference,
    waitingFor: result.status === 'awaitingPayment' ? { kind: 'payment', message: 'Pay the government fee in the filing browser, then record the payment below.' } : null,
    endedAt: new Date(),
  });
}

const POLL_MS = 4000;
const sleep = (ms: number, signal: AbortSignal) => new Promise<void>((r) => { const t = setTimeout(r, ms); signal.addEventListener('abort', () => { clearTimeout(t); r(); }, { once: true }); });

/** The real agency mailbox (IMAP, or the development folder): the oldest new message for the step. */
function agencyMailbox(address: string, allowedHosts: string[]) {
  return async (kind: 'emailLink' | 'otp', { since, signal }: { since: Date; signal: AbortSignal }): Promise<MailboxFind | null> => {
    const source = mailboxSource();
    if (!source) return null;
    while (!signal.aborted) {
      let messages: MailboxMessage[] = [];
      try {
        messages = await source.read(since);
      } catch {
        /* a read failure: try again on the next poll */
      }
      const hit = pickMessages(messages, { kind, address, since, allowedHosts, exclude: new Set() })[0];
      const value = hit ? (kind === 'emailLink' ? hit.link : hit.code) : null;
      if (hit && value) return { value, messageId: hit.message.id };
      await sleep(POLL_MS, signal);
    }
    return null;
  };
}

/** Development: the local mock's fake outbox stands in for the agency mailbox (loopback only). */
function mockOutbox(baseUrl: string, address: string) {
  const u = new URL(baseUrl);
  if (!['127.0.0.1', 'localhost'].includes(u.hostname)) throw new Error('the mock outbox is read on loopback only');
  return async (kind: 'emailLink' | 'otp', { since, signal }: { since: Date; signal: AbortSignal }): Promise<MailboxFind | null> => {
    while (!signal.aborted) {
      try {
        const r = await fetch(new URL('/_mock/outbox', u), { signal });
        const { messages } = (await r.json()) as { messages: Array<{ to: string; body: string; at: number }> };
        const i = messages.findIndex((m) => m.to.toLowerCase() === address && m.at * 1000 >= since.getTime() - 2000);
        const link = i >= 0 ? messages[i]!.body.match(/https?:\/\/\S+/)?.[0] : null;
        if (kind === 'emailLink' && link) return { value: link, messageId: `<mock-outbox-${i}-${Math.round(messages[i]!.at)}@127.0.0.1>` };
      } catch {
        /* the mock is not up yet */
      }
      await sleep(1000, signal);
    }
    return null;
  };
}
