/**
 * What every portal driver offers, and the steps all of them share (waiting for the agency mailbox).
 */
import type { Portal } from './portal';
import type { RunInput, RunStatus } from './types';

export interface DriverRunOptions {
  /** Submitting is allowed for this run. Off: the run stops on the review page with `submitDisabled`. */
  allowSubmit: boolean;
  /** How long to wait for a portal email in the agency mailbox. Default 15 minutes. */
  mailboxTimeoutMs?: number;
  /** How long the person has to pay before the run ends as `awaitingPayment`. Default 30 minutes. */
  paymentTimeoutMs?: number;
}

export interface DriverOutcome {
  status: Exclude<RunStatus, 'stopped'>;
  reference: string | null;
  /** For `handedOver`: the step from which a person carries on with the assist sheet. */
  step?: string;
  detail?: string;
}

export interface Driver {
  id: string;
  country: 'MA';
  environment: 'mock' | 'live';
  startUrl: string;
  /** The first page for this input when it is not `startUrl` (a resumed request starts on the tracking page). */
  startUrlFor?(input: RunInput): string;
  /** Hosts the run may act on. */
  allowedHosts: readonly string[];
  /** Problems with the input for this portal, found before a browser opens. Never contains a value. */
  check(input: RunInput): string[];
  run(portal: Portal, input: RunInput, opts: DriverRunOptions): Promise<DriverOutcome>;
}

/** YYYY-MM-DD to dd/MM/yyyy (Morocco's date pickers). */
export function dmy(iso: string): string {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
  if (!m) throw new Error('not an ISO date');
  return `${m[3]}/${m[2]}/${m[1]}`;
}

/**
 * A phone number as + and digits (the portals' format): spaces, dashes, dots and brackets dropped, a leading
 * 00 read as +, and a "(0)" after the country code dropped. Null when it is not a plausible number.
 */
export function e164(raw: string): string | null {
  let s = raw.trim().replace(/\(0\)/g, '');
  if (/[^\d\s()+.\-]/.test(s)) return null;
  s = s.replace(/[\s().\-]/g, '');
  if (s.startsWith('00')) s = `+${s.slice(2)}`;
  return /^\+[1-9]\d{6,14}$/.test(s) ? s : null;
}

export const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;

/** Whole years between a YYYY-MM-DD birth date and a YYYY-MM-DD date. Null when either is not an ISO date. */
export function ageOn(dob: string, onDate: string): number | null {
  if (!ISO_DATE.test(dob) || !ISO_DATE.test(onDate)) return null;
  const [by, bm, bd] = dob.split('-').map(Number) as [number, number, number];
  const [y, m, d] = onDate.split('-').map(Number) as [number, number, number];
  return y - by - (m < bm || (m === bm && d < bd) ? 1 : 0);
}

/**
 * The occupation used when the traveler gave none (or one the portal's list does not have): "Employee" for an
 * adult on the arrival date, "Unemployed" under 18 (the owner's rule, 2026-12-12). The values are the labels
 * of the Morocco profession list. Null when the dates are not known.
 */
export function defaultOccupation(dob: string, arrivalDate: string): 'Employee' | 'Unemployed' | null {
  const age = ageOn(dob, arrivalDate);
  return age === null ? null : age >= 18 ? 'Employee' : 'Unemployed';
}

/** Waits for the portal's email in the agency mailbox; stops the run when it does not come. */
export async function fromMailbox(p: Portal, kind: 'emailLink' | 'otp', since: Date, timeoutMs: number, exclude: readonly string[] = []): Promise<{ value: string; messageId: string }> {
  await p.emit({ type: 'mailbox', kind, state: 'waiting' });
  await p.banner(`Automatic filing: waiting for the portal's ${kind === 'otp' ? 'code' : 'link'} in the agency mailbox.`, 'info');
  const ac = new AbortController();
  const timer = setTimeout(() => ac.abort(), timeoutMs);
  const onAbort = () => ac.abort();
  p.opts.signal?.addEventListener('abort', onAbort);
  try {
    const found = await p.opts.hooks.mailbox(kind, { since, signal: ac.signal, ...(exclude.length ? { exclude: [...exclude] } : {}) });
    p.checkAborted();
    if (!found) p.stop('timeout', `no ${kind === 'otp' ? 'code' : 'link'} from the portal reached the agency mailbox in ${Math.round(timeoutMs / 60_000)} minutes`);
    await p.emit({ type: 'mailbox', kind, state: 'done', messageId: found.messageId });
    return found;
  } finally {
    clearTimeout(timer);
    p.opts.signal?.removeEventListener('abort', onAbort);
  }
}

/** The common checks of a Morocco filing (the official conditions of use, read 2026-11-27). */
export function moroccoInputProblems(input: RunInput): string[] {
  const out: string[] = [];
  if (!input.travelers.length) out.push('the filing has no traveler');
  if (input.travelers[0] && input.travelers[0].role !== 'applicant') out.push('the first traveler must be the applicant');
  if (input.travelers.slice(1).some((t) => t.role !== 'beneficiary')) out.push('every traveler after the first must be a family member');
  if (!input.mailbox.includes('@')) out.push('the agency mailbox is missing');
  if (input.resume && !/^[A-Z]{3}-\d{2}-\d{6}$/.test(input.resume.reference)) out.push('the request number to resume is not like ISR-26-NNNNNN');
  if (input.travelers.some((t) => t.passport.type !== 'ordinary')) out.push('only ordinary passports can apply');
  for (const [i, t] of input.travelers.entries()) {
    for (const [k, v] of [['date of birth', t.dateOfBirth], ['passport issue date', t.passport.issueDate], ['passport expiry date', t.passport.expiryDate]] as const)
      if (!ISO_DATE.test(v)) out.push(`traveler ${i + 1}: ${k} is not a date`);
    if (!e164(t.mobile) && t.role === 'applicant') out.push(`traveler ${i + 1}: the mobile number is not a full international number`);
    if (!t.files.photo) out.push(`traveler ${i + 1}: no prepared photo`);
    if (!t.files.passportPage) out.push(`traveler ${i + 1}: no prepared passport page`);
  }
  for (const [k, v] of [['arrival date', input.trip.arrivalDate], ['departure date', input.trip.departureDate]] as const)
    if (!ISO_DATE.test(v)) out.push(`trip: ${k} is not a date`);
  return out;
}
