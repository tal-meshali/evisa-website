/**
 * Browser filing (Tal 2026-12-03, 2026-12-05): as soon as a Morocco filing is ready (the customer paid and the
 * checks passed, so the system marked the travelers ready), the back office opens a visible browser on the
 * machine it runs on, and `@evisa/portal-runner` fills the government form. A person does only the CAPTCHA and
 * the government payment, in that same browser: the run waits on the CAPTCHA, the queue shows "CAPTCHA
 * waiting", a worker presses "Solve the CAPTCHA" (the browser comes to the front), solves it, and the run fills
 * the rest and submits, so the next screen the worker sees is the portal's payment page. Server only.
 *
 *   BO_BROWSER_FILING=off   (default) nothing automatic; staff file by hand with the assist sheet
 *   BO_BROWSER_FILING=mock  the local Morocco mock (BO_PORTAL_URL_OVERRIDE, 127.0.0.1 only), development and tests
 *   BO_BROWSER_FILING=live  the real portal. Refused unless NODE_ENV=production or BO_BROWSER_FILING_LIVE_OK=1.
 *   BO_BROWSER_FILING_SUBMIT=0  stop on the review page instead of submitting (a dry run)
 *   BO_BROWSER_FILING_AUTO=0    no automatic start: a staff member starts each run from the submission panel
 *   BO_BROWSER_FILING_MAX       mock runs open at once (default 2); live runs go one at a time (below)
 *   BO_BROWSER_FILING_WAIT_MIN  minutes a run waits for the CAPTCHA or the payment (default 120)
 *
 * An automatic start is recorded once per filing in the database (`startAutoFiling`), so a restart of the back
 * office never files the same travelers on the portal twice; a stopped run is started again by a person. The
 * automatic filer reads the filing and its files and completes the mailbox steps as the system; the CAPTCHA
 * tick and the portal reference are recorded as the worker who claimed the CAPTCHA.
 *
 * Live runs go one at a time, whoever starts them: all filings share the agency mailbox, and the portal's emails
 * do not say which request they are for (`startRefusal`). The next ready filing starts by itself when the run
 * has ended. Messages that were in the mailbox before a run started are never used by it.
 *
 * Starting again (live) continues the filing's portal request when it has one (`startPlan`), with no CAPTCHA; a
 * second request is made only when a person asks for it. The request number is saved as the act of the person who
 * took the CAPTCHA, or who continues the request. Until then it is in memory only (a "needs attention" task says
 * so; the task's text cannot hold the number, which reads like a date or passport number and is removed). If the
 * server stops before that, a person must read the number on the portal or in its emails and save it; the next
 * run then continues that request.
 *
 * The run state is kept in memory (one run per filing) and shown in the queue and on the submission panel.
 * Prepared files are written to a private temporary folder and deleted when the run ends. Nothing here logs a
 * passport value.
 */
import 'server-only';
import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { maLiveDriver, maMockDriver, preflight, resumeInput, runFiling, RunRefused, type Driver, type MailboxFind, type RunEvent, type RunInput, type RunResult, type StopReason } from '@evisa/portal-runner';
import { allowedHostsFor, MAILBOX_CLOCK_SKEW_MS, pickMessages, type MailboxMessage } from '../agency-mailbox/extract';
import { mailboxSource } from '../agency-mailbox/source';
import { orderConfig } from '../countries';
import { ENV } from '../env';
import {
  documentLink, filerAttention, filerCodeNotAsked, filerDocumentLink, filerFilingsToFile, filerFilingView, filerFromMailbox, filerStart, filingView, readSignedFile, saveReference, tickStep,
  type FilingView, type StaffActor,
} from '../services';
import { requestNumber, startPlan, startRefusal, type StartPlan } from './decide';
import { FilingInputError, portalDocument, toRunInput } from './input';
import { stopReasonText } from './reason';

type Page = Parameters<NonNullable<Parameters<typeof runFiling>[2]['onPage']>>[0];

export type BrowserFilingMode = 'off' | 'mock' | 'live';

export function browserFilingMode(): BrowserFilingMode {
  const m = (process.env.BO_BROWSER_FILING ?? 'off').trim();
  if (m === 'mock') return ENV.portalUrlOverride ? 'mock' : 'off';
  if (m === 'live') return ENV.isProduction || process.env.BO_BROWSER_FILING_LIVE_OK === '1' ? 'live' : 'off';
  return 'off';
}
const submitAllowed = () => process.env.BO_BROWSER_FILING_SUBMIT !== '0';
export const autoStartOn = () => browserFilingMode() !== 'off' && process.env.BO_BROWSER_FILING_AUTO !== '0';
const maxOpen = () => Math.max(1, Number(process.env.BO_BROWSER_FILING_MAX) || 2);
const waitMs = () => Math.max(1, Number(process.env.BO_BROWSER_FILING_WAIT_MIN) || 120) * 60_000;

export interface BrowserRunView {
  filingId: string;
  /** Where the filing is in the back office (ids only), for the queue's link. */
  orderNo: string;
  applicationId: string;
  /** Started by the back office on its own (true) or by a staff member (false). */
  auto: boolean;
  startedBy: string;
  startedAt: Date;
  /** running | awaitingPayment | paid | handedOver | stopped */
  status: 'running' | RunResult['status'];
  step: string | null;
  /** What the person is asked to do now (CAPTCHA, payment, a page), or null. */
  waitingFor: { kind: string; message: string } | null;
  /** The worker who took the CAPTCHA (staff id), or null. */
  claimedBy: string | null;
  /** The CAPTCHA was solved in the browser before anyone took it: the panel asks who did. */
  captchaUnclaimed: boolean;
  /** For stopped / handedOver: why, in words that hold no passport value (lib/browser-filing/reason.ts reads it). */
  reason: StopReason | null;
  detail: string | null;
  /** For stopped: starting again later with the same data may get further (a portal outage); null when unknown. */
  retryable: boolean | null;
  reference: string | null;
  /** This run continues a request made earlier (no CAPTCHA). */
  resumed: boolean;
  endedAt: Date | null;
  /** Mock only: the browser's debugging port, for the end-to-end test that plays the person. */
  debugPort: number | null;
}

interface RunEntry extends BrowserRunView {
  abort: AbortController;
  page: Page | null;
  claimer: StaffActor | null;
  captchaDone: boolean;
  captchaTicked: boolean;
  /** Records waiting for the CAPTCHA tick (steps are recorded in order). */
  pending: Array<{ person: boolean; run: (claimer: StaffActor) => Promise<unknown> }>;
  settle: () => Promise<void>;
}

/** One registry per server process (kept across hot reloads in development). */
const g = globalThis as unknown as { __evisaBrowserRuns?: Map<string, RunEntry>; __evisaBrowserStarting?: Set<string>; __evisaAutoFiler?: ReturnType<typeof setInterval>; __evisaDebugPort?: number };
const runs = (g.__evisaBrowserRuns ??= new Map<string, RunEntry>());
/** Filings whose run is being prepared: they count as open, so two starts at the same moment cannot both pass. */
const starting = (g.__evisaBrowserStarting ??= new Set<string>());
const openFilings = () => [...new Set([...starting, ...[...runs.values()].filter((r) => r.status === 'running').map((r) => r.filingId)])];

/** Another filing's live run is using the agency mailbox: this filing neither starts nor reads its emails now. */
export const mailboxInUse = (filingId: string): boolean => browserFilingMode() === 'live' && openFilings().some((id) => id !== filingId);

function view(r: RunEntry): BrowserRunView {
  const { abort: _a, page: _p, claimer: _c, captchaDone: _d, captchaTicked: _t, pending: _q, settle: _s, ...v } = r;
  return v;
}

export function browserRun(filingId: string): BrowserRunView | null {
  const r = runs.get(filingId);
  return r ? view(r) : null;
}

/** What pressing Start does for this filing now, for the panel. */
export function nextStart(filingId: string, saved: { reference: string | null; at: Date | null }): StartPlan {
  return startPlan({ live: browserFilingMode() === 'live', run: runs.get(filingId) ?? null, saved });
}

/** Will the back office start this filing by itself? False once it did, or when a person took the filing in hand. */
export async function willAutoStart(filingId: string): Promise<boolean> {
  if (!autoStartOn() || runs.has(filingId)) return false;
  const ids = await filerFilingsToFile('MA');
  return ids.ok && ids.value.includes(filingId);
}

/** Runs waiting for a person (CAPTCHA or payment), for the queue. */
export function runsWaiting(): BrowserRunView[] {
  return [...runs.values()].filter((r) => (r.status === 'running' && r.waitingFor) || r.captchaUnclaimed || r.status === 'awaitingPayment').map(view);
}

export type StartRefusal = 'off' | 'notMorocco' | 'running' | 'submitted' | 'notReady' | 'noMailbox' | 'refused' | 'error' | 'busy' | 'mailboxBusy' | 'badReference';

function driverFor(mode: BrowserFilingMode): Driver {
  return mode === 'live' ? maLiveDriver() : maMockDriver(ENV.portalUrlOverride);
}

/**
 * Starts a run for a filing and returns at once (the run goes on in the background). `starter` is the staff
 * member who pressed Start, or 'auto' for the back office's own start. Refusals: the mode is off, not a Morocco
 * filing, already running, already submitted, not every traveler is ready, no agency mailbox, too many runs
 * open (`startRefusal`), or the runner's own guards (`problems`: wording without values).
 * A live filing that has a portal request continues it, unless a person asks for a `newRequest` (`startPlan`).
 */
export async function startBrowserFiling(starter: StaffActor | 'auto', filingId: string, opts: { newRequest?: boolean } = {}): Promise<{ ok: true } | { ok: false; code: StartRefusal; problems?: string[] }> {
  const mode = browserFilingMode();
  if (mode === 'off') return { ok: false, code: 'off' };
  const no = startRefusal({ filingId, open: openFilings(), live: mode === 'live', auto: starter === 'auto', maxOpen: maxOpen() });
  if (no) return { ok: false, code: no };
  starting.add(filingId);
  try {
    return await prepareAndStart(starter, filingId, mode, !!opts.newRequest);
  } finally {
    starting.delete(filingId);
  }
}

async function prepareAndStart(starter: StaffActor | 'auto', filingId: string, mode: BrowserFilingMode, newRequest: boolean): Promise<{ ok: true } | { ok: false; code: StartRefusal; problems?: string[] }> {
  const auto = starter === 'auto';
  const fv = auto ? await filerFilingView(filingId) : await filingView(starter, filingId);
  if (!fv.ok) return { ok: false, code: 'error' };
  const f = fv.value;
  if (f.order.countryCode !== 'MA') return { ok: false, code: 'notMorocco' };
  if (f.submittedAt) return { ok: false, code: 'submitted' };
  if (f.travelers.some((t) => t.status !== 'filing')) return { ok: false, code: 'notReady' };
  if (!ENV.agencyMailbox) return { ok: false, code: 'noMailbox' };
  const config = orderConfig(f.order.countryCode, f.order.configVersion);
  if (!config) return { ok: false, code: 'error' };
  const product = f.order.urgentTrack ? 'evisa-express' : (f.order.productCode as 'evisa-standard');
  const driver = driverFor(mode);
  const previous = runs.get(filingId) ?? null;
  const plan = startPlan({ live: mode === 'live', auto, newRequest, run: previous, saved: { reference: f.governmentReference, at: f.governmentReferenceSetAt } });
  if (plan.kind === 'badReference') return { ok: false, code: 'badReference' };
  const resume = plan.kind === 'resume' ? plan.reference : null;
  const forRun = (input: RunInput) => (resume ? resumeInput(input, resume) : input);

  // Check everything that needs no file before writing any file.
  let dir: string | null = null;
  try {
    const names = new Map<string, string>();
    for (const t of f.travelers) for (const kind of ['photo', 'passportPage']) { const d = portalDocument(t.documents, kind); if (d) names.set(d.documentId, 'pending'); }
    preflight(forRun(toRunInput(f, { product, mailbox: ENV.agencyMailbox, files: names })), { driver, allowLive: mode === 'live' });

    dir = await mkdtemp(join(tmpdir(), 'evisa-filing-'));
    const files = new Map<string, string>();
    let n = 0;
    for (const t of f.travelers)
      for (const kind of ['photo', 'passportPage']) {
        const d = portalDocument(t.documents, kind);
        if (!d) continue;
        const link = auto ? await filerDocumentLink(d.documentId) : await documentLink(starter, { documentId: d.documentId, purpose: 'portal_upload' });
        if (!link.ok) throw new RunRefused([`a ${kind} could not be read`]);
        const token = new URL(link.value.url).searchParams.get('token') ?? '';
        const file = await readSignedFile(token);
        if (!file.ok) throw new RunRefused([`a ${kind} could not be read`]);
        const path = join(dir, `${++n}-${kind}.${d.mime === 'application/pdf' ? 'pdf' : 'jpg'}`);
        await writeFile(path, file.bytes, { mode: 0o600 });
        files.set(d.documentId, path);
      }
    const input = forRun(toRunInput(f, { product, mailbox: ENV.agencyMailbox, files }));
    const debugPort = mode === 'mock' && process.env.BO_BROWSER_FILING_DEBUG_PORT ? Number(process.env.BO_BROWSER_FILING_DEBUG_PORT) + ((g.__evisaDebugPort = (g.__evisaDebugPort ?? -1) + 1) % 20) : null;
    const launchArgs = debugPort ? [`--remote-debugging-port=${debugPort}`] : undefined;
    preflight(input, { driver, allowLive: mode === 'live', launchArgs });
    // Once per filing, ever, for an automatic start (a restart never files the same travelers twice).
    if (auto && !(await filerStart(filingId)).ok) return { ok: false, code: 'running' };

    // The number is kept from here on, whatever happens to this run: saved by the person who continues the request.
    // Refused when another filing has it: that request is not this filing's.
    if (resume && !auto && requestNumber(f.governmentReference) !== resume) {
      const saved = await saveReference(starter, { filingId, reference: resume });
      if (!saved.ok) throw new RunRefused([saved.code === 'reference_duplicate' ? 'another filing has this portal request number' : 'the portal request number could not be saved']);
    }

    const entry: RunEntry = {
      filingId, orderNo: f.order.orderNo, applicationId: f.travelers[0]!.applicationId, auto, startedBy: auto ? 'auto' : starter.id, startedAt: new Date(), status: 'running', step: null, waitingFor: null, reason: null, detail: null, retryable: null, reference: resume, resumed: !!resume, endedAt: null,
      // A resume has no CAPTCHA, so whoever starts it is not credited with one. It was solved when the request was
      // made: while its step is open, the panel keeps asking who did, and the steps that wait for it are kept.
      claimedBy: auto || resume ? null : starter.id, captchaUnclaimed: false, debugPort,
      abort: new AbortController(), page: null, claimer: auto || resume ? null : starter, captchaDone: !!resume, captchaTicked: false,
      pending: resume ? (previous?.pending ?? []).filter((job) => !job.person) : [], settle: async () => undefined,
    };
    runs.set(filingId, entry);
    const cleanup = dir;
    dir = null;
    void runInBackground(f, entry, input, driver, mode, launchArgs).finally(() => rm(cleanup, { recursive: true, force: true }));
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

export type ClaimRefusal = 'noRun' | 'claimed' | 'notWaiting';

/**
 * A worker takes the CAPTCHA of a run: the filing browser comes to the front, and the CAPTCHA tick (and the
 * portal reference read later) are recorded as this worker. Also how a worker says "I solved it" when the
 * CAPTCHA was solved before anyone took it.
 */
export async function claimCaptcha(actor: StaffActor, filingId: string): Promise<{ ok: true } | { ok: false; code: ClaimRefusal }> {
  const r = runs.get(filingId);
  if (!r) return { ok: false, code: 'noRun' };
  if (r.claimer && r.claimer.id !== actor.id) return { ok: false, code: 'claimed' };
  if (r.captchaTicked || (r.status !== 'running' && !r.captchaUnclaimed)) return { ok: false, code: 'notWaiting' };
  r.claimer = actor;
  r.claimedBy = actor.id;
  await r.page?.bringToFront().catch(() => undefined);
  await r.settle();
  return { ok: true };
}

/** Starts a run on each ready Morocco filing that never had one (up to BO_BROWSER_FILING_MAX open at once). */
export async function autoStartReadyFilings(): Promise<number> {
  if (!autoStartOn()) return 0;
  const ids = await filerFilingsToFile('MA');
  if (!ids.ok) return 0;
  let started = 0;
  for (const id of ids.value) {
    if (runs.has(id)) continue;
    const r = await startBrowserFiling('auto', id);
    if (r.ok) started++;
    else if (r.code === 'busy') break;
  }
  return started;
}

/**
 * Keeps the automatic start going in this server process (every BO_BROWSER_FILING_POLL_MS, default 15 s).
 * Started with the server (`instrumentation.ts`), so it runs with nobody signed in. Idempotent: one per process.
 */
export function ensureAutoFiler(): void {
  if (!autoStartOn() || g.__evisaAutoFiler) return;
  let busy = false;
  const tick = () => {
    if (busy) return;
    busy = true;
    autoStartReadyFilings().catch(() => 0).finally(() => { busy = false; });
  };
  g.__evisaAutoFiler = setInterval(tick, Math.max(2000, Number(process.env.BO_BROWSER_FILING_POLL_MS) || 15_000));
  g.__evisaAutoFiler.unref?.();
  tick();
}

async function runInBackground(f: FilingView, entry: RunEntry, input: Parameters<typeof runFiling>[0], driver: Driver, mode: BrowserFilingMode, launchArgs?: string[]): Promise<void> {
  const stepOfKind = (kind: string) => f.steps.find((s) => s.kind === kind)?.stepKey ?? null;
  const portalUrls = [orderConfig(f.order.countryCode, f.order.configVersion)?.portal.officialUrl ?? '', ENV.portalUrlOverride];
  const captchaKey = stepOfKind('captcha');
  if (!captchaKey || f.steps.find((s) => s.stepKey === captchaKey)?.done) entry.captchaTicked = true;
  // Steps are recorded in order: nothing after the CAPTCHA is recorded before the worker's CAPTCHA tick.
  let settling: Promise<void> = Promise.resolve();
  entry.settle = () => (settling = settling.then(async () => {
    if (!entry.captchaTicked) {
      if (!entry.captchaDone) return;
      if (!entry.claimer) { entry.captchaUnclaimed = true; return; }
      await tickStep(entry.claimer, { filingId: f.filingId, stepKey: captchaKey! });
      entry.captchaTicked = true;
      entry.captchaUnclaimed = false;
    }
    // Mailbox steps are the system's; the reference is the worker's (left for the panel when nobody took the run).
    while (entry.pending.length) {
      const job = entry.pending[0]!;
      if (job.person && !entry.claimer) break;
      entry.pending.shift();
      await job.run(entry.claimer!).catch(() => undefined);
    }
  }).catch(() => undefined));
  await entry.settle();
  const event = async (e: RunEvent) => {
    if (e.type === 'step' && e.state === 'started') entry.step = e.step;
    if (e.type === 'handoff') entry.waitingFor = e.state === 'waiting' ? { kind: e.kind, message: e.message } : null;
    // The CAPTCHA is done once the page moved on (mock) or the portal's email arrived (live), whichever the
    // run reports first. It is the tick of the worker who took it.
    if ((e.type === 'handoff' && e.kind === 'captcha' && e.state === 'done') || (e.type === 'mailbox' && e.kind === 'emailLink' && e.state === 'done')) entry.captchaDone = true;
    if (e.type === 'mailbox' && e.state === 'done' && e.messageId) {
      const key = stepOfKind(e.kind);
      const messageId = e.messageId;
      // Already done by the panel, or a resumed run's second code for a step already done: refused (a result, not
      // a throw), fine.
      if (key) entry.pending.push({ person: false, run: () => filerFromMailbox({ filingId: f.filingId, stepKey: key, messageId }) });
    }
    if (e.type === 'codeNotAsked') {
      const key = stepOfKind('otp');
      if (key) entry.pending.push({ person: false, run: () => filerCodeNotAsked({ filingId: f.filingId, stepKey: key }) });
    }
    if (e.type === 'reference') {
      entry.reference = e.reference;
      const reference = e.reference;
      entry.pending.push({ person: true, run: (claimer) => saveReference(claimer, { filingId: f.filingId, reference }) });
    }
    await entry.settle();
  };
  const mailbox = mode === 'mock' ? mockOutbox(ENV.portalUrlOverride, input.mailbox) : await agencyMailbox(input.mailbox, allowedHostsFor(portalUrls));
  let result: RunResult;
  try {
    result = await runFiling(input, { event, mailbox }, {
      driver, allowLive: mode === 'live', allowSubmit: submitAllowed(), signal: entry.abort.signal, headless: process.env.BO_BROWSER_FILING_HEADLESS === '1',
      handoffTimeoutMs: waitMs(), launchArgs, onPage: (page) => { entry.page = page; },
    });
  } catch {
    result = { status: 'stopped', reason: 'formChanged', step: entry.step ?? 'start', detail: 'the browser could not be started or the run failed', reference: null, screenshots: [] };
  }
  Object.assign(entry, {
    status: result.status,
    reason: result.reason ?? null,
    detail: result.detail ?? null,
    retryable: result.retryable ?? null,
    step: result.step ?? entry.step,
    reference: result.reference ?? entry.reference,
    waitingFor: result.status === 'awaitingPayment' ? { kind: 'payment', message: 'Pay the government fee in the filing browser, then record the payment below.' } : null,
    endedAt: new Date(),
  });
  await entry.settle();
  // A run that did not reach the payment page needs a person: one "needs attention" task on the filing. A run
  // the worker cancelled is theirs already. The wording is the runner's (step names, never a value).
  if ((result.status === 'stopped' || result.status === 'handedOver') && !entry.abort.signal.aborted)
    await filerAttention({
      kind: 'run_stopped', orderId: f.order.orderId, filingId: f.filingId, countryCode: f.order.countryCode, basis: `run:${f.filingId}`,
      detail: `${entry.reference && !entry.claimer && !entry.resumed ? 'The portal gave a request number that is not saved yet: open the filing and confirm who solved the CAPTCHA. ' : ''}${result.status === 'handedOver' ? 'Handed over' : 'Stopped'} at "${result.step ?? entry.step ?? 'start'}"${result.status === 'stopped' && result.reason ? `: ${stopReasonText(result.reason, result.detail ?? null)}` : result.detail ? `: ${result.detail}` : ''}`.slice(0, 500), // a family's detail says who is saved and who is left
    }).catch(() => undefined);
}

const POLL_MS = 4000;
const sleep = (ms: number, signal: AbortSignal) => new Promise<void>((r) => { const t = setTimeout(r, ms); signal.addEventListener('abort', () => { clearTimeout(t); r(); }, { once: true }); });

/**
 * The real agency mailbox (IMAP, or the development folder): the oldest new message for the step. What is there
 * when the run starts belongs to an earlier run and is never used (the search looks a little back in time).
 */
async function agencyMailbox(address: string, allowedHosts: string[]) {
  const earlier = await mailboxSource()?.read(new Date(Date.now() - 2 * MAILBOX_CLOCK_SKEW_MS)).catch(() => []);
  const old = (earlier ?? []).map((m) => m.id);
  return async (kind: 'emailLink' | 'otp', { since, signal, exclude }: { since: Date; signal: AbortSignal; exclude?: readonly string[] }): Promise<MailboxFind | null> => {
    const source = mailboxSource();
    const used = new Set([...old, ...(exclude ?? [])]); // a resumed run's second code: never the first one again
    if (!source) return null;
    while (!signal.aborted) {
      let messages: MailboxMessage[] = [];
      try {
        messages = await source.read(since);
      } catch {
        /* a read failure: try again on the next poll */
      }
      const hit = pickMessages(messages, { kind, address, since, allowedHosts, exclude: used })[0];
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
