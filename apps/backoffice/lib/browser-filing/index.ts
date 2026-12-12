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
 *   BO_BROWSER_FILING_MAX       runs open at once (default 2), so a worker is not handed a wall of windows
 *   BO_BROWSER_FILING_WAIT_MIN  minutes a run waits for the CAPTCHA or the payment, and minutes a handed-over
 *                               window stays open for "Validate & pay" (default 120; a claim starts it again)
 *
 * Live, with submitting allowed, the run ends on the portal's file page before validation ("handedOver" at
 * "review"): the run is over and never touches the page again, and the window stays open as
 * "awaitingValidation" for the person step "Validate & pay" (./validation.ts). A staff member claims it (the
 * window comes to the front), checks, clicks Enter, chooses the processing and pays in that window, ticks the
 * steps in the panel and presses Finish (the window closes). Nothing in the back office clicks on that page.
 *
 * An automatic start is recorded once per filing in the database (`startAutoFiling`), so a restart of the back
 * office never files the same travelers on the portal twice; a stopped run is started again by a person. The
 * automatic filer reads the filing and its files and completes the mailbox steps as the system; the CAPTCHA
 * tick and the portal reference are recorded as the worker who claimed the CAPTCHA.
 *
 * The run state is kept in memory (one run per filing) and shown in the queue and on the submission panel.
 * Prepared files are written to a private temporary folder and deleted when the run ends. Nothing here logs a
 * passport value.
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
import {
  documentLink, filerAttention, filerDocumentLink, filerFilingsToFile, filerFilingView, filerFromMailbox, filerStart, filingView, readSignedFile, saveReference, tickStep,
  type FilingView, type StaffActor,
} from '../services';
import { FilingInputError, portalDocument, toRunInput } from './input';
import {
  claimValidation, closeValidation, enterValidation, finishValidation, isValidationHandover, mayRecord, releaseValidation, validationRecorded,
  type ValidationRefusal, type ValidationRun,
} from './validation';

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
  /** running | awaitingPayment | awaitingValidation | paid | handedOver | stopped */
  status: 'running' | 'awaitingValidation' | RunResult['status'];
  step: string | null;
  /** What the person is asked to do now (CAPTCHA, payment, a page), or null. */
  waitingFor: { kind: string; message: string } | null;
  /** The worker who took the CAPTCHA (staff id), or null. */
  claimedBy: string | null;
  /** The CAPTCHA was solved in the browser before anyone took it: the panel asks who did. */
  captchaUnclaimed: boolean;
  /** For stopped / handedOver: why, in words that hold no passport value. */
  reason: string | null;
  detail: string | null;
  reference: string | null;
  endedAt: Date | null;
  /** "Validate & pay": the staff member who took the window (id), or null. */
  validationBy: string | null;
  /** "Validate & pay": when the window closes if nobody finishes. */
  validationUntil: Date | null;
  /** Mock only: the browser's debugging port, for the end-to-end test that plays the person. */
  debugPort: number | null;
}

interface RunEntry extends BrowserRunView, ValidationRun<StaffActor> {
  status: BrowserRunView['status'];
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
const g = globalThis as unknown as { __evisaBrowserRuns?: Map<string, RunEntry>; __evisaAutoFiler?: ReturnType<typeof setInterval>; __evisaDebugPort?: number };
const runs = (g.__evisaBrowserRuns ??= new Map<string, RunEntry>());

function view(r: RunEntry): BrowserRunView {
  const { abort: _a, page: _p, claimer: _c, captchaDone: _d, captchaTicked: _t, pending: _q, settle: _s, validator: _v, validation: _w, ...v } = r;
  return v;
}

export function browserRun(filingId: string): BrowserRunView | null {
  const r = runs.get(filingId);
  return r ? view(r) : null;
}

/** Runs waiting for a person (CAPTCHA, validation or payment), for the queue. */
export function runsWaiting(): BrowserRunView[] {
  return [...runs.values()].filter((r) => (r.status === 'running' && r.waitingFor) || r.captchaUnclaimed || r.status === 'awaitingPayment' || r.status === 'awaitingValidation').map(view);
}

/** A run whose browser is still in someone's hands: never started again over it (that would file twice). */
const busy = (r: RunEntry | undefined) => r?.status === 'running' || r?.status === 'awaitingValidation';

export type StartRefusal = 'off' | 'notMorocco' | 'running' | 'submitted' | 'notReady' | 'noMailbox' | 'refused' | 'error' | 'busy';

function driverFor(mode: BrowserFilingMode): Driver {
  return mode === 'live' ? maLiveDriver() : maMockDriver(ENV.portalUrlOverride);
}

/**
 * Starts a run for a filing and returns at once (the run goes on in the background). `starter` is the staff
 * member who pressed Start, or 'auto' for the back office's own start. Refusals: the mode is off, not a Morocco
 * filing, already running, already submitted, not every traveler is ready, no agency mailbox, too many runs
 * open (auto only), or the runner's own guards (`problems`: wording without values).
 */
export async function startBrowserFiling(starter: StaffActor | 'auto', filingId: string): Promise<{ ok: true } | { ok: false; code: StartRefusal; problems?: string[] }> {
  const mode = browserFilingMode();
  if (mode === 'off') return { ok: false, code: 'off' };
  const existing = runs.get(filingId);
  if (busy(existing)) return { ok: false, code: 'running' };
  const auto = starter === 'auto';
  if (auto && [...runs.values()].filter((r) => r.status === 'running').length >= maxOpen()) return { ok: false, code: 'busy' };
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
        const link = auto ? await filerDocumentLink(d.documentId) : await documentLink(starter, { documentId: d.documentId, purpose: 'portal_upload' });
        if (!link.ok) throw new RunRefused([`a ${kind} could not be read`]);
        const token = new URL(link.value.url).searchParams.get('token') ?? '';
        const file = await readSignedFile(token);
        if (!file.ok) throw new RunRefused([`a ${kind} could not be read`]);
        const path = join(dir, `${++n}-${kind}.${d.mime === 'application/pdf' ? 'pdf' : 'jpg'}`);
        await writeFile(path, file.bytes, { mode: 0o600 });
        files.set(d.documentId, path);
      }
    const input = toRunInput(f, { product, mailbox: ENV.agencyMailbox, files });
    const debugPort = mode === 'mock' && process.env.BO_BROWSER_FILING_DEBUG_PORT ? Number(process.env.BO_BROWSER_FILING_DEBUG_PORT) + ((g.__evisaDebugPort = (g.__evisaDebugPort ?? -1) + 1) % 20) : null;
    const launchArgs = debugPort ? [`--remote-debugging-port=${debugPort}`] : undefined;
    preflight(input, { driver, allowLive: mode === 'live', launchArgs });
    // Once per filing, ever, for an automatic start (a restart never files the same travelers twice).
    if (auto && !(await filerStart(filingId)).ok) return { ok: false, code: 'running' };

    const entry: RunEntry = {
      filingId, orderNo: f.order.orderNo, applicationId: f.travelers[0]!.applicationId, auto, startedBy: auto ? 'auto' : starter.id, startedAt: new Date(), status: 'running', step: null, waitingFor: null, reason: null, detail: null, reference: null, endedAt: null,
      claimedBy: auto ? null : starter.id, captchaUnclaimed: false, debugPort, validationBy: null, validationUntil: null, validator: null, validation: null,
      abort: new AbortController(), page: null, claimer: auto ? null : starter, captchaDone: false, captchaTicked: false, pending: [], settle: async () => undefined,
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

/** Stops a running run, or closes the window of one waiting on "Validate & pay" (its claimer, or anyone while unclaimed). */
export async function cancelBrowserFiling(actor: StaffActor, filingId: string): Promise<{ ok: true } | { ok: false; code: 'noRun' | ValidationRefusal }> {
  const r = runs.get(filingId);
  if (!r) return { ok: false, code: 'noRun' };
  if (r.status === 'awaitingValidation') return closeValidation(r, actor);
  if (r.status !== 'running') return { ok: false, code: 'notWaiting' };
  r.abort.abort();
  return { ok: true };
}

/** "Validate & pay": a staff member takes the handed-over window (it comes to the front). */
export async function claimBrowserValidation(actor: StaffActor, filingId: string): Promise<{ ok: true } | { ok: false; code: 'noRun' | ValidationRefusal }> {
  const r = runs.get(filingId);
  return r ? claimValidation(r, actor) : { ok: false, code: 'noRun' };
}

/** "Validate & pay": the claimer gives the window back; it stays open for someone else. */
export function releaseBrowserValidation(actor: StaffActor, filingId: string): { ok: true } | { ok: false; code: 'noRun' | ValidationRefusal } {
  const r = runs.get(filingId);
  return r ? releaseValidation(r, actor) : { ok: false, code: 'noRun' };
}

/** "Validate & pay": the claimer recorded validation, payment and reference; the run is paid and the window closes. */
export async function finishBrowserValidation(actor: StaffActor, filingId: string): Promise<{ ok: true } | { ok: false; code: 'noRun' | ValidationRefusal }> {
  const r = runs.get(filingId);
  if (!r) return { ok: false, code: 'noRun' };
  if (r.status !== 'awaitingValidation' || r.validator?.id !== actor.id) return finishValidation(r, actor, false);
  const fv = await filingView(actor, filingId);
  return finishValidation(r, actor, fv.ok && validationRecorded(fv.value));
}

/** Records after the hand-over (ticks, payment, reference) are the claimer's while a run waits on "Validate & pay". */
export function browserRecordGuard(actorId: string, filingId: string) {
  return mayRecord(runs.get(filingId), actorId);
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
 * Called from the signed-in layout, so it begins at the first staff page view after the back office starts.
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
  const event = async (e: RunEvent) => {
    if (e.type === 'step' && e.state === 'started') entry.step = e.step;
    if (e.type === 'handoff') entry.waitingFor = e.state === 'waiting' ? { kind: e.kind, message: e.message } : null;
    // The CAPTCHA is done once the page moved on (mock) or the portal's email arrived (live), whichever the
    // run reports first. It is the tick of the worker who took it.
    if ((e.type === 'handoff' && e.kind === 'captcha' && e.state === 'done') || (e.type === 'mailbox' && e.kind === 'emailLink' && e.state === 'done')) entry.captchaDone = true;
    if (e.type === 'mailbox' && e.state === 'done' && e.messageId) {
      const key = stepOfKind(e.kind);
      const messageId = e.messageId;
      if (key) entry.pending.push({ person: false, run: () => filerFromMailbox({ filingId: f.filingId, stepKey: key, messageId }) }); // already done by the panel: refused, fine
    }
    if (e.type === 'reference') {
      entry.reference = e.reference;
      const reference = e.reference;
      entry.pending.push({ person: true, run: (claimer) => saveReference(claimer, { filingId: f.filingId, reference }) });
    }
    await entry.settle();
  };
  const mailbox = mode === 'mock' ? mockOutbox(ENV.portalUrlOverride, input.mailbox) : agencyMailbox(input.mailbox, allowedHostsFor(portalUrls));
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
    step: result.step ?? entry.step,
    reference: result.reference ?? entry.reference,
    waitingFor: result.status === 'awaitingPayment' ? { kind: 'payment', message: 'Pay the government fee in the filing browser, then record the payment below.' } : null,
    endedAt: new Date(),
  });
  await entry.settle();
  // Handed over on the file page with submitting allowed: the window stays open for "Validate & pay". The run
  // is over (runFiling returned and the driver never touches the page again). A person task is raised only if
  // nobody finishes in time; the queue shows the window meanwhile.
  if (isValidationHandover(result, submitAllowed()) && !entry.abort.signal.aborted && entry.page && !entry.page.isClosed()) {
    enterValidation(entry, {
      waitMs: waitMs(),
      onTimeout: () => void filerAttention({
        kind: 'run_stopped', orderId: f.order.orderId, filingId: f.filingId, countryCode: f.order.countryCode, basis: `validation:${f.filingId}:${entry.startedAt.getTime()}`,
        detail: `"Validate & pay" not finished in time at "review": the window was closed. Check on the portal whether the request was validated or paid, and record it.`.slice(0, 300),
      }).catch(() => undefined),
    });
    return;
  }
  // A run that did not reach the payment page needs a person: one "needs attention" task on the filing. A run
  // the worker cancelled is theirs already. The wording is the runner's (step names, never a value).
  if ((result.status === 'stopped' || result.status === 'handedOver') && !entry.abort.signal.aborted)
    await filerAttention({
      kind: 'run_stopped', orderId: f.order.orderId, filingId: f.filingId, countryCode: f.order.countryCode, basis: `run:${f.filingId}`,
      detail: `${result.status === 'handedOver' ? 'Handed over' : 'Stopped'} at "${result.step ?? entry.step ?? 'start'}"${result.detail ? `: ${result.detail}` : ''}`.slice(0, 300),
    }).catch(() => undefined);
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
