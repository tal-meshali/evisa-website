/**
 * The rule names the country configs use. `@evisa/core` implements them; a test in this package fails if a
 * config names a rule that is not listed here, so the two packages cannot drift silently.
 *
 * Rules are data: a name plus JSON parameters. No functions in configs.
 */
export const KNOWN_RULES = {
  /** Latin letters, spaces, hyphens and apostrophes only (as in the passport's machine-readable lines). */
  latinOnly: 'no params',
  /** Latin letters, digits and common address punctuation only. */
  latinAddress: 'no params',
  /** params: { max: number } */
  maxLength: '{ max }',
  /** params: { regex: string } - tested against the upper-cased, trimmed value. */
  pattern: '{ regex }',
  /** Date is today or earlier (Asia/Jerusalem). */
  notFuture: 'no params',
  /** Date is today or later (Asia/Jerusalem). */
  notPast: 'no params',
  /** params: { field: string } - date is strictly after the other field's date. */
  afterField: '{ field }',
  /** params: { field: string } - date is the same day as or after the other field's date. */
  onOrAfterField: '{ field }',
  /** params: { field: string, max: number } - at most `max` days after the other field's date. */
  maxDaysAfterField: '{ field, max }',
  /** Phone number that normalises to E.164 (+972...). */
  e164Phone: 'no params',
  /** Syntactically valid email address. */
  emailFormat: 'no params',
  /** Value is one of the nationalities of the order's product (`products[].nationalities`). */
  servedNationality: 'no params',
  /** Passport expiry satisfies the country's `timing.passportValidDays` / `passportValidFrom`. */
  passportValidForTrip: 'no params',
  /** Arrival date is inside the country's apply window (`timing.earliest/latestDaysBeforeArrival`). */
  withinApplyWindow: 'no params',
  /** params: { value: string | boolean | number } - any other answer means we cannot file online. */
  mustEqual: '{ value }',
  /** params: { min: number } - a number of at least `min`. */
  minNumber: '{ min }',
} as const;

export type KnownRuleName = keyof typeof KNOWN_RULES;
