/**
 * "Validate & pay" (Tal 2026-12-12): the person step after the Morocco live run hands over on the portal's file
 * page, before validation. The run itself is over at that point (the driver returned and never touches the
 * page again); what is left is a visible browser window on the file page, kept open for a person. Here: who has
 * that window (one claim at a time), how long it stays open (BO_BROWSER_FILING_WAIT_MIN, restarted by a claim),
 * and how it ends: finished (the steps are recorded), closed by a person, or timed out.
 *
 * Nothing here acts on the portal page. The only calls on the page are `bringToFront()` (for the claimer) and
 * closing the window when the hand-over ends. "Enter" (validateDossier), the processing choice and the payment
 * are the person's, in the window. Kept free of the database and of Playwright so the transitions are tested
 * with fake runs (tests/browser-filing-validation.test.ts).
 */

/** The window of a handed-over run: only these calls are ever made on it. */
export interface WindowLike {
  bringToFront(): Promise<void>;
  close(): Promise<void>;
  context(): { browser(): { close(): Promise<void> } | null };
}

export interface ValidationRun<A extends { id: string }> {
  status: string;
  step: string | null;
  reason: string | null;
  detail: string | null;
  waitingFor: { kind: string; message: string } | null;
  endedAt: Date | null;
  /** The staff member who took "Validate & pay" (id), or null. */
  validationBy: string | null;
  /** When the window is closed if nobody finishes. */
  validationUntil: Date | null;
  validator: A | null;
  page: WindowLike | null;
  validation: { waitMs: number; onTimeout: () => void; timer: ReturnType<typeof setTimeout> | null } | null;
}

export const VALIDATION_MESSAGE =
  'The request is saved on the portal\'s file page, before validation. Take "Validate & pay": check it against the passports, click Enter, choose the processing as paid and pay with the company card in that window.';

/** A live run that handed over on the file page with submitting allowed: the "Validate & pay" step follows. */
export function isValidationHandover(result: { status: string; step?: string | null }, allowSubmit: boolean): boolean {
  return allowSubmit && result.status === 'handedOver' && result.step === 'review';
}

function arm<A extends { id: string }>(r: ValidationRun<A>, now: number): void {
  const v = r.validation!;
  if (v.timer) clearTimeout(v.timer);
  r.validationUntil = new Date(now + v.waitMs);
  v.timer = setTimeout(() => expire(r), v.waitMs);
  (v.timer as { unref?: () => void }).unref?.();
}

async function closeWindow(page: WindowLike | null): Promise<void> {
  if (!page) return;
  const browser = page.context().browser();
  await (browser ? browser.close() : page.close()).catch(() => undefined);
}

function end<A extends { id: string }>(r: ValidationRun<A>, status: string, reason: string | null, detail: string | null): Promise<void> {
  if (r.validation?.timer) clearTimeout(r.validation.timer);
  r.validation = null;
  Object.assign(r, { status, reason, detail, waitingFor: null, validationUntil: null, endedAt: new Date() });
  const page = r.page;
  r.page = null;
  return closeWindow(page);
}

function expire<A extends { id: string }>(r: ValidationRun<A>): void {
  if (r.status !== 'awaitingValidation' || !r.validation) return;
  const { onTimeout, waitMs } = r.validation;
  void end(r, 'stopped', 'timeout', `nobody finished "Validate & pay" in ${Math.round(waitMs / 60_000)} minutes; the window was closed. If the request was validated or paid, record it in the checklist; if not, it waits on the portal and can be reopened with Track (file number and the agency mailbox).`);
  r.validator = null;
  r.validationBy = null;
  onTimeout();
}

/** The run ended handed over on the file page: the window stays open for a person, at most `waitMs`. */
export function enterValidation<A extends { id: string }>(r: ValidationRun<A>, opts: { waitMs: number; onTimeout: () => void; now?: number }): void {
  Object.assign(r, { status: 'awaitingValidation', reason: null, waitingFor: { kind: 'validation', message: VALIDATION_MESSAGE }, validator: null, validationBy: null });
  r.validation = { waitMs: opts.waitMs, onTimeout: opts.onTimeout, timer: null };
  arm(r, opts.now ?? Date.now());
}

export type ValidationRefusal = 'notWaiting' | 'claimed' | 'notYours' | 'notRecorded';
type Done = { ok: true } | { ok: false; code: ValidationRefusal };

/** A staff member takes the window: it comes to the front and the wait starts again for them. One claim at a time. */
export async function claimValidation<A extends { id: string }>(r: ValidationRun<A>, actor: A, now = Date.now()): Promise<Done> {
  if (r.status !== 'awaitingValidation') return { ok: false, code: 'notWaiting' };
  if (r.validator && r.validator.id !== actor.id) return { ok: false, code: 'claimed' };
  r.validator = actor;
  r.validationBy = actor.id;
  arm(r, now);
  await r.page?.bringToFront().catch(() => undefined);
  return { ok: true };
}

/** The claimer gives the window back (it stays open, for someone else). */
export function releaseValidation<A extends { id: string }>(r: ValidationRun<A>, actor: A): Done {
  if (r.status !== 'awaitingValidation') return { ok: false, code: 'notWaiting' };
  if (r.validator?.id !== actor.id) return { ok: false, code: 'notYours' };
  r.validator = null;
  r.validationBy = null;
  return { ok: true };
}

/** The claimer recorded the validation and the payment in the checklist: the run is paid and the window closes. */
export async function finishValidation<A extends { id: string }>(r: ValidationRun<A>, actor: A, recorded: boolean): Promise<Done> {
  if (r.status !== 'awaitingValidation') return { ok: false, code: 'notWaiting' };
  if (r.validator?.id !== actor.id) return { ok: false, code: 'notYours' };
  if (!recorded) return { ok: false, code: 'notRecorded' };
  await end(r, 'paid', null, null);
  return { ok: true };
}

/** Closes the window without finishing (the claimer, or anyone while nobody has it). The request stays saved on the portal. */
export async function closeValidation<A extends { id: string }>(r: ValidationRun<A>, actor: A): Promise<Done> {
  if (r.status !== 'awaitingValidation') return { ok: false, code: 'notWaiting' };
  if (r.validator && r.validator.id !== actor.id) return { ok: false, code: 'claimed' };
  r.validator = null;
  r.validationBy = null;
  await end(r, 'stopped', 'closed', 'the filing window was closed by a staff member before "Validate & pay" was finished; the request waits on the portal (Track).');
  return { ok: true };
}

/**
 * While a run waits on "Validate & pay", only its claimer records the steps that follow the hand-over (ticks,
 * the payment, the reference), so they are recorded as the person who did them in the window.
 */
export function mayRecord<A extends { id: string }>(r: Pick<ValidationRun<A>, 'status' | 'validator'> | null | undefined, actorId: string): { ok: true } | { ok: false; code: 'claimFirst' | 'claimed' } {
  if (!r || r.status !== 'awaitingValidation') return { ok: true };
  if (!r.validator) return { ok: false, code: 'claimFirst' };
  return r.validator.id === actorId ? { ok: true } : { ok: false, code: 'claimed' };
}

/** What the person does in the window, from the filing's step labels and the order. Labels only: never a card number. */
export interface ValidationChecklist {
  review: string | null;
  finalSubmit: string | null;
  processing: 'express' | 'standard';
  payment: string | null;
  fee: { amountMinor: number; currency: string } | null;
  cards: string[];
  reference: string | null;
}

export function validationChecklist(input: {
  steps: ReadonlyArray<{ kind: string; label: string }>;
  urgentTrack: boolean;
  productCode: string;
  feeDue: ReadonlyArray<{ amountMinor: number; currency: string }>;
  cards: readonly string[];
  reference: string | null;
}): ValidationChecklist {
  const label = (kind: string) => input.steps.find((s) => s.kind === kind)?.label ?? null;
  const fee = input.feeDue[0];
  return {
    review: label('review'),
    finalSubmit: label('finalSubmit'),
    processing: input.urgentTrack || input.productCode === 'evisa-express' ? 'express' : 'standard',
    payment: label('payment'),
    fee: fee ? { amountMinor: fee.amountMinor, currency: fee.currency } : null,
    // A label is a name for staff ("Company card"); anything that looks like a card number is left out.
    cards: input.cards.filter((c) => !/\d{6,}/.test(c.replace(/[\s-]/g, ''))),
    reference: input.reference,
  };
}

/** The checklist's own steps were recorded: validation, the payment and the reference. */
export function validationRecorded(f: { steps: ReadonlyArray<{ kind: string; done: boolean }>; governmentReference: string | null }): boolean {
  const done = (kind: string) => f.steps.filter((s) => s.kind === kind).every((s) => s.done);
  return done('review') && done('finalSubmit') && done('payment') && !!f.governmentReference;
}
