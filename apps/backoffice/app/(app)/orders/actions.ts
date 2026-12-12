'use server';

/**
 * Server actions of the detail, submission, decision and refund screens. Each one starts with
 * `requireStaff()`, validates its input, calls one service function through `lib/services.ts`, and turns a
 * refusal into the sentence the agent reads. No passport value is logged or put in a URL here.
 */
import { createHash } from 'node:crypto';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { renderEmail } from '@evisa/emails';
import { POLICY } from '@evisa/core';
import { allCountries, orderConfig } from '@/lib/countries';
import { ENV } from '@/lib/env';
import { formatMoney, parseAmount, israelDate } from '@/lib/format';
import { isRefundReason, isReportKind, isUuid, neutralFileName } from '@/lib/mapping';
import { detailHref, isTab, ORDER_NO, type Tab } from '@/lib/paths';
import { decisionRefusal, genericRefusal, readyRefusal, referenceRefusal, stepRefusal, submitRefusal } from '@/lib/refusals';
import {
  assignToStaff, closeFormReport, decisionFileOpenedBy, documentLink, filingView, infoRequestPreview, isPaidPlace, markApplicationReady, orderOverview, orderScope,
  overrideFailedCheck, rerunChecks, saveDecision, saveGovFeePayment, saveReference, saveRefund, sendFormReport, sendInfoRequest, storeStaffFile,
  filerSubmit, settleAttention, submitFiling, switchCountry, tickStep, type ScopeRef,
} from '@/lib/services';
import { requireStaff, type StaffSession } from '@/lib/session';
import { browserRecordGuard, cancelBrowserFiling, claimBrowserValidation, claimCaptcha, finishBrowserValidation, releaseBrowserValidation, startBrowserFiling } from '@/lib/browser-filing';
import { displayName } from '@/lib/format';
import { t } from '@/messages/en';
import type { FormState } from '@/components/forms';

const at = () => Date.now();
const fail = (error: string, extra: Partial<FormState> = {}): FormState => ({ error, at: at(), ...extra });
const fieldFail = (fieldErrors: Record<string, string>): FormState => ({ fieldErrors, at: at() });
const str = (d: FormData, k: string): string => String(d.get(k) ?? '').trim();

function place(d: FormData): { orderNo: string; applicationId: string } | null {
  const orderNo = str(d, 'orderNo');
  const applicationId = str(d, 'applicationId');
  return ORDER_NO.test(orderNo) && isUuid(applicationId) ? { orderNo, applicationId } : null;
}
/**
 * Review S3: an action works only on a paid order, and every id in the form must belong to the order the
 * form names. Checked before any service call (so a refused request writes no access-log row). The answer
 * is the same as for an order that does not exist.
 */
async function unpaid(p: { orderNo: string; applicationId: string }, ...more: ScopeRef[]): Promise<FormState | null> {
  return (await isPaidPlace([{ orderNo: p.orderNo }, { applicationId: p.applicationId }, ...more])) ? null : fail(t('error.notFound.title'));
}
const go = (p: { orderNo: string; applicationId: string }, tab: Tab, extra: Record<string, string | undefined> = {}): never => {
  revalidatePath(`/orders/${p.orderNo}`, 'layout');
  redirect(detailHref(p.orderNo, p.applicationId, tab, extra));
};
/** Submission forms also live in the pop-out window (`/filings/[id]/assist`); they return to where they came from. */
const goFiling = (p: { orderNo: string; applicationId: string }, d: FormData, filingId: string, done: string): never => {
  if (str(d, 'popout') === '1' && isUuid(filingId)) {
    revalidatePath(`/filings/${filingId}/assist`);
    revalidatePath(`/orders/${p.orderNo}`, 'layout');
    redirect(`/filings/${filingId}/assist?done=${done}`);
  }
  return go(p, 'submission', { done, filing: filingId });
};
const needAdmin = (s: StaffSession): FormState | null =>
  s.staff.role !== 'admin' ? fail(t('error.forbidden.title')) : !s.mfaFresh ? fail(t('error.stepUp.required'), { stepUp: true }) : null;
const stepUpIfAsked = (code: string): Partial<FormState> => (code === 'mfa_required' ? { stepUp: true } : code === 'conflict' || code === 'version_conflict' || code === 'filing_submitted' ? { conflict: true } : {});

// ---------------------------------------------------------------- filing card

export async function assignAction(_p: FormState, d: FormData): Promise<FormState> {
  const s = await requireStaff();
  const p = place(d);
  const orderId = str(d, 'orderId');
  const to = str(d, 'to');
  if (!p || !isUuid(orderId)) return fail(t('error.generic'));
  const toStaffId = to === 'me' ? s.actor.id : to === 'none' ? null : isUuid(to) ? to : undefined;
  if (toStaffId === undefined) return fail(t('error.generic'));
  const no = await unpaid(p, { orderId });
  if (no) return no;
  const r = await assignToStaff(s.actor, { orderId, toStaffId, onlyIfUnassigned: to === 'me' && str(d, 'take') !== '1' });
  if (!r.ok) return fail(genericRefusal(r), stepUpIfAsked(r.code));
  return go(p, isTab(str(d, 'tab')) ? (str(d, 'tab') as Tab) : 'details', { done: toStaffId ? 'assigned' : 'released' });
}

export async function runChecksAction(_p: FormState, d: FormData): Promise<FormState> {
  const s = await requireStaff();
  const p = place(d);
  if (!p) return fail(t('error.generic'));
  const no = await unpaid(p);
  if (no) return no;
  const r = await rerunChecks(s.actor, p.applicationId);
  if (!r.ok) return fail(genericRefusal(r), stepUpIfAsked(r.code));
  return go(p, 'details', { done: 'checks' });
}

export async function overrideAction(_p: FormState, d: FormData): Promise<FormState> {
  const s = await requireStaff();
  const p = place(d);
  const checkResultId = str(d, 'checkResultId');
  if (!p || !isUuid(checkResultId)) return fail(t('error.generic'));
  const no = needAdmin(s) ?? (await unpaid(p));
  if (no) return no;
  const reason = str(d, 'reason');
  if (reason.length < 10 || reason.length > 500) return fieldFail({ reason: t('override.reason.short') });
  const r = await overrideFailedCheck(s.actor, { checkResultId, reason });
  if (!r.ok) return r.code === 'sensitive_data_in_text' ? fieldFail({ reason: t('error.passportData.internal') }) : fail(genericRefusal(r), stepUpIfAsked(r.code));
  return go(p, 'details', { done: 'override' });
}

export async function markReadyAction(_p: FormState, d: FormData): Promise<FormState> {
  const s = await requireStaff();
  const p = place(d);
  if (!p) return fail(t('error.generic'));
  const no = await unpaid(p);
  if (no) return no;
  const r = await markApplicationReady(s.actor, p.applicationId);
  if (!r.ok) return fail(r.code === 'mfa_required' ? genericRefusal(r) : readyRefusal(r), stepUpIfAsked(r.code));
  return go(p, 'details', { done: 'ready' });
}

// ---------------------------------------------------------------- documents

/**
 * A 60-second link for one document. The service writes the access-log row. The link goes back to the
 * component that asked and is used at once; it is never put in the address bar.
 */
export async function openDocumentAction(_p: FormState, d: FormData): Promise<FormState> {
  const s = await requireStaff();
  const documentId = str(d, 'documentId');
  if (!isUuid(documentId)) return fail(t('viewer.error'));
  // Review S3: documents of unpaid orders are not opened (no link, no access-log row).
  if (!(await orderScope({ documentId }))?.paid) return fail(t('viewer.error'));
  const download = str(d, 'purpose') === 'portal';
  const r = await documentLink(s.actor, { documentId, purpose: download ? 'portal_upload' : 'document_open' });
  if (!r.ok) return fail(r.code === 'mfa_required' ? genericRefusal(r) : t(download ? 'assist.download.failed' : 'viewer.error'), stepUpIfAsked(r.code));
  const u = new URL(r.value.url);
  let path = `/files${u.search}`;
  if (download) {
    // The neutral name is rebuilt here from validated parts; the browser cannot choose it.
    const orderNo = str(d, 'orderNo');
    const kind = str(d, 'kind');
    const n = Number.parseInt(str(d, 'n'), 10);
    if (ORDER_NO.test(orderNo) && /^[A-Za-z]{1,30}$/.test(kind) && n > 0 && n < 100) path += `&name=${encodeURIComponent(neutralFileName(orderNo, kind, n, r.value.mime))}`;
  }
  return { at: at(), data: { url: path, mime: r.value.mime } };
}

// ---------------------------------------------------------------- request info

function infoDraft(d: FormData) {
  const items = d.getAll('item').map(String).map((v) => {
    const [type, ...rest] = v.split(':');
    return { type: type === 'document' ? ('document' as const) : ('field' as const), key: rest.join(':') };
  }).filter((i) => /^[A-Za-z][A-Za-z0-9.]{0,80}$/.test(i.key));
  return { items, message: str(d, 'message'), templateKey: str(d, 'templateKey') || undefined };
}
function infoProblems(draft: ReturnType<typeof infoDraft>): FormState | null {
  const errors: Record<string, string> = {};
  if (draft.items.length === 0) errors.item = t('ri.items.required');
  if (draft.message.length < 20) errors.message = t('ri.message.short');
  else if (draft.message.length > 1000) errors.message = t('ri.message.long');
  return Object.keys(errors).length ? fieldFail(errors) : null;
}

/** What the traveler receives, validated exactly as sending would be. Writes nothing. */
export async function previewInfoAction(_p: FormState, d: FormData): Promise<FormState> {
  const s = await requireStaff();
  const p = place(d);
  if (!p) return fail(t('error.generic'));
  const no = await unpaid(p);
  if (no) return no;
  const draft = infoDraft(d);
  const bad = infoProblems(draft);
  if (bad) return bad;
  const r = await infoRequestPreview(s.actor, { applicationId: p.applicationId, ...draft });
  if (!r.ok) return r.code === 'sensitive_data_in_text' ? { ...fieldFail({ message: t('error.passportData') }), data: { blocked: true } } : fail(t('ri.preview.failed'), stepUpIfAsked(r.code));
  // The overview carries names and statuses only, so a preview writes no access-log row.
  const ov = await orderOverview(s.actor, p.orderNo);
  if (!ov.ok) return fail(t('ri.preview.failed'));
  const position = ov.value.travelers.find((x) => x.applicationId === p.applicationId)?.position ?? 0;
  const config = orderConfig(ov.value.countryCode, ov.value.configVersion);
  if (!config) return fail(t('ri.preview.failed'));
  try {
    const labels = [...new Set([...config.fields.map((f) => f.label.en), ...config.documents.map((x) => x.label.en)])];
    const email = renderEmail('action_needed', {
      orderPublicNo: p.orderNo, destinationName: config.content.name.en,
      items: r.value.items.map((i) => ({ travelerNo: position + 1, fieldLabel: i.label })),
      fixUrl: `${ENV.siteUrl.replace(/\/$/, '')}/trips/${p.orderNo}/fix`,
    }, POLICY.brand, {
      allowedOrigins: [new URL(ENV.siteUrl).origin],
      destinationNames: allCountries().map((c) => c.content.name.en),
      fieldLabels: labels,
    });
    return { at: at(), data: { subject: email.subject, text: email.text, labels: r.value.labels, message: r.value.message } };
  } catch {
    // The email package refuses anything that is not on its allow-lists; the request can still be sent.
    return { at: at(), data: { failed: true, labels: r.value.labels, message: r.value.message } };
  }
}

export async function requestInfoAction(_p: FormState, d: FormData): Promise<FormState> {
  const s = await requireStaff();
  const p = place(d);
  if (!p) return fail(t('error.generic'));
  const no = await unpaid(p);
  if (no) return no;
  const draft = infoDraft(d);
  const bad = infoProblems(draft);
  if (bad) return bad;
  const r = await sendInfoRequest(s.actor, { applicationId: p.applicationId, ...draft });
  if (!r.ok) {
    if (r.code === 'sensitive_data_in_text') return fieldFail({ message: t('error.passportData') });
    if (r.code === 'unknown_field' || r.code === 'unknown_document_kind' || r.code === 'invalid_input') return fieldFail({ item: t('ri.items.required') });
    return fail(genericRefusal(r, 'error.passportData'), stepUpIfAsked(r.code));
  }
  return go(p, 'details', { done: 'requested' });
}

// ---------------------------------------------------------------- submission

async function namesOf(s: StaffSession, filingId: string): Promise<{ nameOf: (id: string) => string; labelOf: (key: string) => string; paymentStepKey?: string }> {
  const f = await filingView(s.actor, filingId);
  if (!f.ok) return { nameOf: () => t('activity.traveler'), labelOf: (k) => k };
  const names = new Map(f.value.travelers.map((x) => [x.applicationId, displayName(x.surname, x.givenNames)]));
  const labels = new Map(f.value.steps.map((x) => [x.stepKey, x.label]));
  return { nameOf: (id) => names.get(id) || t('activity.traveler'), labelOf: (k) => labels.get(k) ?? k, paymentStepKey: f.value.steps.find((x) => x.kind === 'payment')?.stepKey };
}

export async function tickStepAction(_p: FormState, d: FormData): Promise<FormState> {
  const s = await requireStaff();
  const p = place(d);
  const filingId = str(d, 'filingId');
  const stepKey = str(d, 'stepKey');
  const undo = str(d, 'undo') === '1';
  if (!p || !isUuid(filingId) || !/^[A-Za-z][A-Za-z0-9]{0,60}$/.test(stepKey)) return fail(t('step.refused.other'));
  const no = await unpaid(p, { filingId });
  if (no) return no;
  const mine = browserRecordGuard(s.actor.id, filingId);
  if (!mine.ok) return fail(t(`browser.validate.record.${mine.code}`));
  // Decision 1 (Tal): no first-person statement any more. The tick itself is the person's act: it comes only from
  // this staff session, and the service decides from the filing's step row whether the step is by hand and refuses
  // anyone but a staff member with a second factor for it (review S4). Nothing in the form says "by hand".
  const r = await tickStep(s.actor, { filingId, stepKey, undo });
  if (!r.ok) {
    const { nameOf } = r.code === 'not_ready' ? await namesOf(s, filingId) : { nameOf: () => t('activity.traveler') };
    return fail(stepRefusal(r, nameOf), stepUpIfAsked(r.code));
  }
  return goFiling(p, d, filingId, undo ? 'unticked' : 'ticked');
}

// ---------------------------------------------------------------- browser filing

/** Opens the filing browser for a ready filing (lib/browser-filing). The run goes on in the background. */
export async function startBrowserFilingAction(_p: FormState, d: FormData): Promise<FormState> {
  const s = await requireStaff();
  const p = place(d);
  const filingId = str(d, 'filingId');
  if (!p || !isUuid(filingId)) return fail(t('error.generic'));
  const no = await unpaid(p, { filingId });
  if (no) return no;
  if (!s.mfaFresh) return fail(t('error.stepUp.required'), { stepUp: true });
  const r = await startBrowserFiling(s.actor, filingId);
  if (!r.ok) return fail(r.problems?.length ? t('browser.refused.problems', { problems: r.problems.join('; ') }) : t(`browser.refused.${r.code}`));
  return goFiling(p, d, filingId, 'browser');
}

/** A worker takes the CAPTCHA of a run (or says they solved it): the browser comes to the front, the tick is theirs. */
export async function claimCaptchaAction(_p: FormState, d: FormData): Promise<FormState> {
  const s = await requireStaff();
  const p = place(d);
  const filingId = str(d, 'filingId');
  if (!p || !isUuid(filingId)) return fail(t('error.generic'));
  const no = await unpaid(p, { filingId });
  if (no) return no;
  if (!s.mfaFresh) return fail(t('error.stepUp.required'), { stepUp: true });
  const r = await claimCaptcha(s.actor, filingId);
  if (!r.ok) return fail(t(`browser.claim.${r.code}`));
  return goFiling(p, d, filingId, 'browser');
}

export async function cancelBrowserFilingAction(_p: FormState, d: FormData): Promise<FormState> {
  const s = await requireStaff();
  const p = place(d);
  const filingId = str(d, 'filingId');
  if (!p || !isUuid(filingId)) return fail(t('error.generic'));
  const no = await unpaid(p, { filingId });
  if (no) return no;
  const r = await cancelBrowserFiling(s.actor, filingId);
  if (!r.ok && r.code !== 'notWaiting' && r.code !== 'noRun') return fail(t(`browser.validate.${r.code === 'claimed' ? 'claimed' : 'notYours'}`));
  return goFiling(p, d, filingId, 'browser');
}

/**
 * "Validate & pay" (lib/browser-filing/validation.ts): a staff member takes the window the run handed over on the
 * portal's file page. The window comes to the front; they validate, choose the processing and pay in it, by hand.
 */
export async function claimValidationAction(_p: FormState, d: FormData): Promise<FormState> {
  const s = await requireStaff();
  const p = place(d);
  const filingId = str(d, 'filingId');
  if (!p || !isUuid(filingId)) return fail(t('error.generic'));
  const no = await unpaid(p, { filingId });
  if (no) return no;
  if (!s.mfaFresh) return fail(t('error.stepUp.required'), { stepUp: true });
  const r = await claimBrowserValidation(s.actor, filingId);
  if (!r.ok) return fail(t(`browser.validate.${r.code}`));
  return goFiling(p, d, filingId, 'browser');
}

export async function releaseValidationAction(_p: FormState, d: FormData): Promise<FormState> {
  const s = await requireStaff();
  const p = place(d);
  const filingId = str(d, 'filingId');
  if (!p || !isUuid(filingId)) return fail(t('error.generic'));
  const no = await unpaid(p, { filingId });
  if (no) return no;
  const r = releaseBrowserValidation(s.actor, filingId);
  if (!r.ok) return fail(t(`browser.validate.${r.code}`));
  return goFiling(p, d, filingId, 'browser');
}

/** The claimer recorded validation, payment and reference in the checklist: the window closes. */
export async function finishValidationAction(_p: FormState, d: FormData): Promise<FormState> {
  const s = await requireStaff();
  const p = place(d);
  const filingId = str(d, 'filingId');
  if (!p || !isUuid(filingId)) return fail(t('error.generic'));
  const no = await unpaid(p, { filingId });
  if (no) return no;
  const r = await finishBrowserValidation(s.actor, filingId);
  if (!r.ok) return fail(t(`browser.validate.${r.code}`));
  return goFiling(p, d, filingId, 'browser');
}

export async function saveReferenceAction(_p: FormState, d: FormData): Promise<FormState> {
  const s = await requireStaff();
  const p = place(d);
  const filingId = str(d, 'filingId');
  if (!p || !isUuid(filingId)) return fail(t('error.generic'));
  const no = await unpaid(p, { filingId });
  if (no) return no;
  const mine = browserRecordGuard(s.actor.id, filingId);
  if (!mine.ok) return fail(t(`browser.validate.record.${mine.code}`));
  const reference = str(d, 'reference');
  if (!reference) return fieldFail({ reference: t('ref.required') });
  const r = await saveReference(s.actor, { filingId, reference });
  if (!r.ok) return r.code === 'mfa_required' ? fail(genericRefusal(r), { stepUp: true }) : fieldFail({ reference: referenceRefusal(r) });
  return goFiling(p, d, filingId, 'reference');
}

export async function savePaymentAction(_p: FormState, d: FormData): Promise<FormState> {
  const s = await requireStaff();
  const p = place(d);
  const filingId = str(d, 'filingId');
  if (!p || !isUuid(filingId)) return fail(t('error.generic'));
  const no = await unpaid(p, { filingId });
  if (no) return no;
  const mine = browserRecordGuard(s.actor.id, filingId);
  if (!mine.ok) return fail(t(`browser.validate.record.${mine.code}`));
  const currency = str(d, 'currency').toUpperCase();
  const cardLabel = str(d, 'cardLabel');
  const note = str(d, 'note');
  const errors: Record<string, string> = {};
  if (!/^[A-Z]{3}$/.test(currency)) errors.currency = t('error.field.required');
  const amountMinor = parseAmount(str(d, 'amount'), /^[A-Z]{3}$/.test(currency) ? currency : 'USD');
  if (amountMinor === null) errors.amount = t('fee.amount.invalid');
  if (!ENV.govFeeCardLabels.includes(cardLabel)) errors.cardLabel = t('error.field.required');
  if (amountMinor === 0 && str(d, 'noPayment') !== 'yes') errors.noPayment = t('fee.noPayment.required');
  const expected = Number.parseInt(str(d, 'expectedMinor'), 10);
  const expectedCurrency = str(d, 'expectedCurrency');
  if (amountMinor !== null && Number.isInteger(expected) && (amountMinor !== expected || currency !== expectedCurrency) && note.length < 3) errors.note = t('fee.note.required');
  if (Object.keys(errors).length) return fieldFail(errors);
  const r = await saveGovFeePayment(s.actor, { filingId, amountMinor: amountMinor!, currency, cardLabel, portalRef: str(d, 'portalRef') || undefined, note: note || undefined });
  if (!r.ok) {
    if (r.code === 'sensitive_data_in_text') return fieldFail({ note: t('error.passportData.internal') });
    if (r.code === 'invalid_input') return fieldFail({ [r.details.field === 'cardLabel' ? 'cardLabel' : 'amount']: r.details.field === 'cardLabel' ? t('fee.cardNumber') : t('fee.amount.invalid') });
    const { nameOf } = r.code === 'not_ready' ? await namesOf(s, filingId) : { nameOf: () => t('activity.traveler') };
    return fail(stepRefusal(r, nameOf), stepUpIfAsked(r.code));
  }
  // The payment was the last thing a person does (Tal 2026-12-05). When every step is recorded and the portal's
  // reference is saved, the request goes to Submitted on its own; while anything is missing the service refuses
  // and the worker sees the usual "Mark as submitted".
  const filed = await filerSubmit(filingId);
  return goFiling(p, d, filingId, filed.ok ? 'submitted' : 'payment');
}

/** The service's refusal is authoritative and is shown as its own sentence (DESIGN 7.7). */
export async function markSubmittedAction(_p: FormState, d: FormData): Promise<FormState> {
  const s = await requireStaff();
  const p = place(d);
  const filingId = str(d, 'filingId');
  if (!p || !isUuid(filingId)) return fail(t('sub.refused.other'));
  const no = await unpaid(p, { filingId });
  if (no) return no;
  const r = await submitFiling(s.actor, filingId);
  if (!r.ok) {
    const ctx = await namesOf(s, filingId);
    const details = r.details.stepKey && !r.details.label ? { ...r.details, label: ctx.labelOf(String(r.details.stepKey)) } : r.details;
    const view = submitRefusal({ code: r.code, details }, ctx);
    return { error: view.message, at: at(), stepUp: view.target?.kind === 'stepUp', conflict: view.target?.kind === 'reload', data: { target: view.target ?? null, code: r.code } };
  }
  return goFiling(p, d, filingId, 'submitted');
}

export async function reportFormAction(_p: FormState, d: FormData): Promise<FormState> {
  const s = await requireStaff();
  const p = place(d);
  const filingId = str(d, 'filingId');
  if (!p || !isUuid(filingId)) return fail(t('error.generic'));
  const no = await unpaid(p, { filingId });
  if (no) return no;
  const kind = str(d, 'kind');
  const description = str(d, 'description');
  const can = str(d, 'canFinish');
  const errors: Record<string, string> = {};
  if (!isReportKind(kind)) errors.kind = t('report.kind.required');
  if (description.length < 10 || description.length > 1000) errors.description = t('report.refused.length');
  if (can !== 'yes' && can !== 'no') errors.canFinish = t('report.canFinish.required');
  if (Object.keys(errors).length || !isReportKind(kind)) return fieldFail(errors);
  const r = await sendFormReport(s.actor, { filingId, portalPage: str(d, 'portalPage').slice(0, 120) || undefined, kind, description, canFinishByHand: can === 'yes' });
  if (!r.ok) return r.code === 'sensitive_data_in_text' ? fieldFail({ description: t('error.passportData.internal') }) : fail(genericRefusal(r), stepUpIfAsked(r.code));
  return goFiling(p, d, filingId, 'reported');
}

// ---------------------------------------------------------------- decision

const DECISION_MIMES = new Set(['application/pdf', 'image/jpeg', 'image/png']);
const MAX_DECISION_BYTES = 10 * 1024 * 1024;

/**
 * Step 1 of recording a decision: the government's file is stored byte for byte. The SHA-256 the browser
 * computed on the chosen file is compared with the one the service computed on what it stored; if they
 * differ nothing is recorded.
 */
export async function storeDecisionFileAction(_p: FormState, d: FormData): Promise<FormState> {
  const s = await requireStaff();
  const p = place(d);
  if (!p) return fail(t('rd.failed'));
  const no = await unpaid(p);
  if (no) return no;
  const outcome = str(d, 'outcome');
  const reference = str(d, 'reference');
  const decisionDate = str(d, 'decisionDate');
  const file = d.get('file');
  const errors: Record<string, string> = {};
  if (outcome !== 'approved' && outcome !== 'rejected') errors.outcome = t('rd.choose');
  if (!reference) errors.reference = t('rd.reference.required');
  if (!/^\d{4}-\d{2}-\d{2}$/.test(decisionDate)) errors.decisionDate = t('rd.date.required');
  else if (decisionDate > israelDate(new Date())) errors.decisionDate = t('rd.date.future');
  if (!(file instanceof File) || file.size === 0) errors.file = t(file instanceof File && file.name ? 'rd.file.empty' : 'rd.file.required');
  else if (!DECISION_MIMES.has(file.type)) errors.file = t('rd.file.type');
  else if (file.size > MAX_DECISION_BYTES) errors.file = t('rd.file.size');
  if (Object.keys(errors).length || !(file instanceof File)) return fieldFail(errors);
  const content = new Uint8Array(await file.arrayBuffer());
  const r = await storeStaffFile(s.actor, { applicationId: p.applicationId, kind: 'decision', mime: file.type, content });
  if (!r.ok) return r.code === 'mfa_required' ? fail(genericRefusal(r), { stepUp: true }) : fieldFail({ file: t(r.code === 'document_too_large' ? 'rd.file.size' : r.code === 'document_type_not_accepted' ? 'rd.file.type' : 'rd.file.failed') });
  const browserHash = str(d, 'sha256').toLowerCase();
  const ours = createHash('sha256').update(content).digest('hex');
  if (!/^[0-9a-f]{64}$/.test(browserHash) || browserHash !== r.value.sha256 || ours !== r.value.sha256) return fieldFail({ file: t('rd.file.mismatch') });
  return { at: at(), data: { stored: true, documentId: r.value.documentId, sha256: r.value.sha256, bytes: r.value.bytes, outcome, reference, decisionDate } };
}

/** Step 2: the confirmed decision. The document id comes from step 1; the service checks it belongs to this application. */
export async function recordDecisionAction(_p: FormState, d: FormData): Promise<FormState> {
  const s = await requireStaff();
  const p = place(d);
  const documentId = str(d, 'documentId');
  const outcome = str(d, 'outcome');
  if (!p || !isUuid(documentId) || (outcome !== 'approved' && outcome !== 'rejected')) return fail(t('rd.failed'));
  const no = await unpaid(p, { documentId });
  if (no) return no;
  if (str(d, 'checked') !== 'yes') return fieldFail({ checked: t('rd.confirm.openFirst') });
  // Review S5: the server, not the form, knows whether this person opened the stored file since it was stored.
  if (!(await decisionFileOpenedBy(s.actor.id, { documentId, applicationId: p.applicationId }))) return fieldFail({ checked: t('rd.confirm.openFirst') });
  const r = await saveDecision(s.actor, { applicationId: p.applicationId, outcome, reference: str(d, 'reference'), decisionDate: str(d, 'decisionDate'), documentId });
  if (!r.ok) return fail(r.code === 'mfa_required' ? genericRefusal(r) : decisionRefusal(r).message, stepUpIfAsked(r.code));
  return go(p, 'submission', { done: outcome });
}

// ---------------------------------------------------------------- refund (admin)

export async function refundAction(_p: FormState, d: FormData): Promise<FormState> {
  const s = await requireStaff();
  const orderNo = str(d, 'orderNo');
  if (!ORDER_NO.test(orderNo)) return fail(t('error.generic'));
  const no = needAdmin(s);
  if (no) return no;
  const o = await orderOverview(s.actor, orderNo);
  if (!o.ok) return fail(genericRefusal(o));
  if (!o.value.paidAt) return fail(t('error.notFound.title'));
  const travelerRef = str(d, 'travelerRef');
  const line = str(d, 'line');
  const reason = str(d, 'reason');
  const note = str(d, 'note');
  const gatewayRef = str(d, 'gatewayRef');
  const refundedOn = str(d, 'refundedOn');
  const amountMinor = parseAmount(str(d, 'amount'), 'ILS');
  const errors: Record<string, string> = {};
  if (!o.value.travelers.some((x) => x.applicationId === travelerRef)) errors.travelerRef = t('error.field.required');
  if (line !== 'gov' && line !== 'service') errors.line = t('error.field.required');
  if (amountMinor === null || amountMinor <= 0) errors.amount = t('refund.amount.invalid');
  if (!isRefundReason(reason)) errors.reason = t('error.field.required');
  else if (reason === 'other' && note.length < 3) errors.note = t('refund.note.required');
  if (!gatewayRef) errors.gatewayRef = t('refund.gatewayRef.required');
  if (!/^\d{4}-\d{2}-\d{2}$/.test(refundedOn)) errors.refundedOn = t('error.field.required');
  else if (refundedOn > israelDate(new Date())) errors.refundedOn = t('refund.date.future');
  if (Object.keys(errors).length || !isRefundReason(reason) || (line !== 'gov' && line !== 'service')) return fieldFail(errors);
  if (str(d, 'confirmed') !== 'yes') return { at: at(), data: { confirm: true } };
  const r = await saveRefund(s.actor, { orderId: o.value.orderId, travelerRef, line, amountMinor: amountMinor!, reason, note: note || undefined, gatewayRef, refundedOn });
  if (!r.ok) {
    if (r.code === 'sensitive_data_in_text') return fieldFail({ note: t('error.passportData.internal') });
    if (r.code === 'refund_exceeds_line') return fieldFail({ amount: t('refund.tooMuch', { left: formatMoney(Number(r.details.refundableMinor ?? 0), 'ILS') }) });
    if (r.code === 'conflict') return fieldFail({ gatewayRef: t('refund.duplicate') });
    return fail(genericRefusal(r), stepUpIfAsked(r.code));
  }
  revalidatePath(`/orders/${orderNo}`, 'layout');
  redirect(`/orders/${orderNo}/refunds/new?done=1`);
}

// ---------------------------------------------------------------- countries (admin)

export async function switchCountryAction(_p: FormState, d: FormData): Promise<FormState> {
  const s = await requireStaff();
  const no = needAdmin(s);
  if (no) return no;
  const countryCode = str(d, 'countryCode').toUpperCase();
  const state = str(d, 'state');
  if (!/^[A-Z]{2}$/.test(countryCode) || (state !== 'live' && state !== 'draft')) return fail(t('error.generic'));
  const r = await switchCountry(s.actor, { countryCode, state });
  // The reason comes from `canGoLive` of the country config: configuration words, no traveler data.
  if (!r.ok) return fail(r.code === 'cannot_go_live' ? t('countries.cannotLive', { reason: String(r.details.reason ?? '') }) : t('countries.refused', { reason: genericRefusal(r) }), stepUpIfAsked(r.code));
  revalidatePath('/countries');
  redirect(`/countries?done=${state}&country=${countryCode}`);
}

/** A worker says a "needs attention" flag is dealt with, with a short note. Returns to the request, or to the queue for a flag of no request. */
export async function resolveAttentionAction(_p: FormState, d: FormData): Promise<FormState> {
  const s = await requireStaff();
  const id = str(d, 'attentionId');
  const note = str(d, 'note');
  if (!isUuid(id)) return fail(t('error.generic'));
  if (note.length < 3 || note.length > 300) return fieldFail({ note: t('attention.note.required') });
  const p = place(d);
  const r = await settleAttention(s.actor, { attentionId: id, note });
  if (!r.ok) return fail(genericRefusal(r));
  revalidatePath('/applications');
  if (p) return go(p, isTab(str(d, 'tab')) ? (str(d, 'tab') as Tab) : 'details', { done: 'attention' });
  redirect('/applications?done=attention');
}

export async function resolveReportAction(_p: FormState, d: FormData): Promise<FormState> {
  const s = await requireStaff();
  const no = needAdmin(s);
  if (no) return no;
  const id = str(d, 'formReportId');
  const code = str(d, 'countryCode').toUpperCase();
  if (!isUuid(id) || !/^[A-Z]{2}$/.test(code)) return fail(t('error.generic'));
  const r = await closeFormReport(s.actor, id);
  if (!r.ok) return fail(genericRefusal(r), stepUpIfAsked(r.code));
  revalidatePath('/countries');
  redirect(`/countries/${code}?done=resolved`);
}
