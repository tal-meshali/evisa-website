/**
 * What a portal run needs and what it reports. Plain data: the back office builds the input from a filing,
 * and nothing here knows about the database.
 */

/** One traveler of the filing, with answers in OUR format (ISO dates, ISO-3 country codes). */
export interface RunTraveler {
  /** Our own reference (the application id). Never sent to the portal. */
  ref: string;
  role: 'applicant' | 'beneficiary';
  surname: string;
  givenNames: string;
  /** YYYY-MM-DD */
  dateOfBirth: string;
  placeOfBirth: string;
  sex: 'F' | 'M' | null;
  /** ISO 3166-1 alpha-3, for example ISR. */
  nationality: string;
  /** ISO-3 country of residence; defaults to the nationality. */
  residence: string | null;
  occupation: string;
  /** As the traveler typed it; the driver formats it. */
  mobile: string;
  passport: {
    type: 'ordinary' | string;
    number: string;
    issuingCountry: string | null;
    issuingAuthority: string | null;
    issueDate: string;
    expiryDate: string;
  };
  /** Local paths of the files the portal takes, already in the portal's format (JPEG photo, PDF page). */
  files: { photo?: string; passportPage?: string };
}

export interface RunInput {
  /** Our filing id: used in log lines and screenshots, never sent to the portal. */
  filingId: string;
  product: 'evisa-standard' | 'evisa-express';
  /** The agency mailbox typed on the portal: the portal emails the link and the code there. */
  mailbox: string;
  trip: { purpose: 'tourism' | 'business'; arrivalDate: string; departureDate: string; addressInMorocco: string };
  /** In filing order: the applicant first, then the family members. */
  travelers: RunTraveler[];
  /**
   * The traveler's recorded consent at checkout (Tal 2026-12-03). Without `submitToGovernment` the run ticks
   * no terms box, no sworn statement and never submits; without `agencyMailbox` it does not use the mailbox.
   */
  consent: { submitToGovernment: boolean; agencyMailbox: boolean };
  /**
   * Resume an existing request instead of starting a new one (live Morocco only): the run opens the portal's
   * tracking page with this request number (ISR-26-NNNNNN) and the mailbox, reads the emailed code and reopens
   * the request with "To Modify". No CAPTCHA. Build it with `resumeInput`.
   */
  resume?: { reference: string };
}

export type HandoffKind = 'captcha' | 'payment' | 'unverifiedPage' | 'portalError';

export type RunEvent =
  | { type: 'step'; step: string; state: 'started' | 'done' }
  | { type: 'handoff'; kind: HandoffKind; step: string; state: 'waiting' | 'done'; message: string }
  | { type: 'mailbox'; kind: 'emailLink' | 'otp'; state: 'waiting' | 'done'; messageId?: string }
  /** The portal signed in from the emailed link without asking for a one-time code (no message to wait for). */
  | { type: 'codeNotAsked' }
  | { type: 'reference'; reference: string }
  /** `retryable`: see `isRetryable` (optional for events recorded before it existed). */
  | { type: 'stopped'; reason: StopReason; step: string; detail: string; retryable?: boolean };

export type StopReason =
  /**
   * The page is not what this driver was built for: a field, option, button or page is missing or new. Not used
   * when the portal says what is wrong (see `portalRefused`, `portalUnavailable`).
   */
  | 'formChanged'
  /**
   * The portal refused our data and said why (a field's validation message, a refused upload). The detail
   * quotes the portal's own words and names the field. The data must change before a new run.
   */
  | 'portalRefused'
  /** The portal had a technical error or outage ("Technical error occurred, please refresh..."). Try again later. */
  | 'portalUnavailable'
  /** The browser left the portal's own hosts while the run was in charge. */
  | 'offPortal'
  /** The order's consent does not cover a step the run would have to do. */
  | 'noConsent'
  /** Submitting is switched off for this run (development, or `allowSubmit: false`). */
  | 'submitDisabled'
  /** A person did not finish a hand-off in time, or the mailbox message never came. */
  | 'timeout'
  /** The input cannot be filed as it is (checked before the browser opens). */
  | 'badInput'
  /** The person closed the browser. */
  | 'closed';

/**
 * Whether starting the same filing again later, with the same data, may get further: true for a portal outage,
 * a hand-off nobody finished and a run that was stopped; false when the data, the consent or the driver must
 * change first.
 */
export function isRetryable(reason: StopReason): boolean {
  return reason === 'portalUnavailable' || reason === 'timeout' || reason === 'closed';
}

export interface MailboxFind {
  /** The link (emailLink) or the code (otp). Never stored or logged by the runner. */
  value: string;
  /** The message it came from (stored by the back office as the step's basis). */
  messageId: string;
}

export interface RunHooks {
  /** Progress, for the back office panel and the activity log. Never carries a passport value. */
  event?(e: RunEvent): void | Promise<void>;
  /**
   * Waits for the portal's email in the agency mailbox, sent after `since`. Resolves null when nothing came
   * before `signal` aborts. The back office reads the mailbox and completes the step from the message.
   * `exclude`: message ids this run already used (a resumed run asks for a second code).
   */
  mailbox(kind: 'emailLink' | 'otp', opts: { since: Date; signal: AbortSignal; exclude?: readonly string[] }): Promise<MailboxFind | null>;
}

export type RunStatus =
  /** Submitted; the person is on (or was handed) the government payment page. */
  | 'awaitingPayment'
  /** The person paid and the portal showed its confirmation. */
  | 'paid'
  /** The run did what it safely could and a person carries on from `step` (pages not confirmed yet). */
  | 'handedOver'
  | 'stopped';

export interface RunResult {
  status: RunStatus;
  /** The portal's request code or application number, when one was read. */
  reference: string | null;
  /** For `stopped` and `handedOver`. */
  reason?: StopReason;
  step?: string;
  detail?: string;
  /** For `stopped`: see `isRetryable`. Optional: results from before it existed have none. */
  retryable?: boolean;
  /** Screenshots written in `screenshotDir` (file names only). They hold passport data: treat as such. */
  screenshots: string[];
}
