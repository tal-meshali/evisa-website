/**
 * Shared domain types. Browser-safe (no Node imports).
 */

export type ActorKind = 'traveler' | 'staff' | 'system';
export type StaffRole = 'agent' | 'admin';

/** Who is making a service call. Built by the app from its session; never from request input. */
export interface Actor {
  kind: ActorKind;
  /** users.id for a traveler, staff.id for staff, a job or integration name for system. */
  id: string;
  role?: StaffRole;
  /** When the staff member last passed the second factor in this session. */
  mfaVerifiedAt?: Date;
}

export const SYSTEM_ACTOR = (name: string): Actor => ({ kind: 'system', id: name });

export const APPLICATION_STATUSES = [
  'draft',
  'paid',
  'needs_fixes',
  'filing',
  'submitted',
  'in_process',
  'approved',
  'rejected',
] as const;
export type ApplicationStatus = (typeof APPLICATION_STATUSES)[number];

/**
 * markPaid: payment received (draft → paid). markReady: the checks pass (paid → filing). recheck: an edit after
 * "filing" sends the request back to be checked (filing → paid). acknowledge: the government confirmed it is
 * processing the request (submitted → in_process).
 */
export const COMMANDS = ['markPaid', 'requestInfo', 'travelerResolved', 'markReady', 'recheck', 'markSubmitted', 'acknowledge', 'recordDecision'] as const;
export type Command = (typeof COMMANDS)[number];

export type DecisionOutcome = 'approved' | 'rejected';

/** A calendar date, `YYYY-MM-DD`. */
export type IsoDate = string;

export type AnswerValue = string | number | boolean | null;
/** Flat map from a config field key (dot path kept as one string, e.g. `passport.number`) to its value. */
export type Answers = Record<string, AnswerValue>;

export type FeeKind = 'government_fee' | 'service_fee';
export const FEE_KINDS: readonly FeeKind[] = ['government_fee', 'service_fee'];

export interface Money {
  amountMinor: number;
  currency: string;
}

export type CheckOutcome = 'pass' | 'fail' | 'unverified';

/**
 * One check result. Exactly one of `fieldKey` / `documentId` is set.
 * `detail` is a short machine code or neutral sentence. It never contains an answer value.
 */
export interface CheckResult {
  fieldKey?: string;
  documentId?: string;
  rule: string;
  result: CheckOutcome;
  detail: string;
}

/**
 * Field keys the backend treats specially (search columns, blind index, redaction, child price, MRZ compare).
 * Country configs must use exactly these keys for these facts.
 */
export const WELL_KNOWN_KEYS = {
  surname: 'surname',
  givenNames: 'givenNames',
  dateOfBirth: 'dateOfBirth',
  sex: 'sex',
  nationality: 'nationality',
  passportNumber: 'passport.number',
  passportExpiry: 'passport.expiryDate',
  /** Reserved, not a config field: the two MRZ lines read from the passport page, joined by "\n". */
  passportMrz: 'passport.mrz',
} as const;

/** Public order number: `DV-` followed by five or more digits. */
export const ORDER_NUMBER_RE = /^DV-\d{5,}$/;
export const isOrderNumber = (s: string): boolean => ORDER_NUMBER_RE.test(s);
export const formatOrderNumber = (n: number | bigint): string => `DV-${String(n).padStart(5, '0')}`;
