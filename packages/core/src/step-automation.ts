/**
 * Who completes each step of a filing's checklist (Tal, 2026-12-03): only the CAPTCHA and the government
 * payment are done and ticked by a person. Everything else the traveler authorised when they paid:
 *
 *  person     CAPTCHA and government payment. A staff member ticks it (the payment through the fee form).
 *  mailbox    An emailed link or one-time code. The back office reads it from the agency mailbox and the
 *             step completes when the message is found. Needs the traveler's `agencyMailbox` consent at
 *             AUTOMATION_CONSENT.mailbox.minVersion or later.
 *  consent    Portal terms, the government's declarations, the review page and the final submit. Covered by
 *             the traveler's `submitToGovernment` consent (and, for declarations, every government
 *             declaration of the config, accepted at its version). Completed by the system with the consent
 *             records as its basis.
 *  withPayment  A one-time code that follows the payment step (the bank's 3-D Secure code): part of paying.
 *             Completed with the payment, by the person who recorded it.
 *  reference  "Copy the reference into the filing" (a by-hand navigate step): completed when the reference
 *             is saved.
 *  guide      Fill, upload and navigate work on the portal, guided by the sheet. Nothing to tick.
 *
 * An order paid under older consent wording (before the versions below) keeps a person's tick for the
 * steps its consent does not cover: the mode is `person` then.
 */
import type { StepKind } from '@evisa/countries';

export type StepMode = 'person' | 'mailbox' | 'consent' | 'withPayment' | 'reference' | 'guide';

/** The consents (service declarations of every country) whose wording authorises the automatic steps. */
export const AUTOMATION_CONSENT = {
  /** "…including accepting the portal's terms, making the declarations … and submitting…" */
  portalActs: { key: 'submitToGovernment', minVersion: 2 },
  /** "…you read the government's emails in that mailbox and use the links and codes in them…" */
  mailbox: { key: 'agencyMailbox', minVersion: 2 },
} as const;

export const CONSENT_STEP_KINDS = ['terms', 'declaration', 'review', 'finalSubmit'] as const;
export const MAILBOX_STEP_KINDS = ['emailLink', 'otp'] as const;
/** Kinds that always need a person, whatever the traveler agreed to. */
export const PERSON_ONLY_STEP_KINDS = ['captcha', 'payment'] as const;

export interface StepLike {
  key: string;
  kind: StepKind | string;
  /** The config's `byHand` (true for every portal action and for "copy the reference"). */
  byHand: boolean;
}

export interface ConsentLike {
  key: string;
  version: number;
}

export interface AutomationContext {
  /** Consent records of the order (declarations the lead traveler accepted before paying). */
  consents: readonly ConsentLike[];
  /** The government declarations of the order's config, at the version the order was paid under. */
  governmentDeclarations: readonly ConsentLike[];
}

const has = (consents: readonly ConsentLike[], key: string, minVersion: number) => consents.some((c) => c.key === key && c.version >= minVersion);

/** Does the order's consent cover the portal's terms, declarations, review and final submit? */
export function coversPortalActs(ctx: AutomationContext): boolean {
  return has(ctx.consents, AUTOMATION_CONSENT.portalActs.key, AUTOMATION_CONSENT.portalActs.minVersion);
}

/** Does the order's consent cover reading the agency mailbox and using its links and codes? */
export function coversMailbox(ctx: AutomationContext): boolean {
  return has(ctx.consents, AUTOMATION_CONSENT.mailbox.key, AUTOMATION_CONSENT.mailbox.minVersion);
}

/** Every government declaration of the config was accepted at exactly its version. */
export function governmentDeclarationsAccepted(ctx: AutomationContext): boolean {
  return ctx.governmentDeclarations.every((d) => ctx.consents.some((c) => c.key === d.key && c.version === d.version));
}

/** The mode of `steps[index]` for an order with these consents. */
export function stepMode(steps: readonly StepLike[], index: number, ctx: AutomationContext): StepMode {
  const step = steps[index];
  if (!step) throw new Error(`No step at ${index}`);
  const kind = step.kind;
  if ((PERSON_ONLY_STEP_KINDS as readonly string[]).includes(kind)) return 'person';
  if (kind === 'otp' && steps.slice(0, index).some((s) => s.kind === 'payment')) return 'withPayment';
  if ((MAILBOX_STEP_KINDS as readonly string[]).includes(kind)) return coversMailbox(ctx) ? 'mailbox' : 'person';
  if ((CONSENT_STEP_KINDS as readonly string[]).includes(kind)) {
    if (!coversPortalActs(ctx)) return 'person';
    if (kind === 'declaration' && !governmentDeclarationsAccepted(ctx)) return 'person';
    return 'consent';
  }
  if (kind === 'navigate' && step.byHand) return 'reference';
  return 'guide';
}

export function stepModes(steps: readonly StepLike[], ctx: AutomationContext): StepMode[] {
  return steps.map((_, i) => stepMode(steps, i, ctx));
}

/** A person must tick it (stored as `filing_steps.by_hand`): person, withPayment and reference steps. */
export const modeNeedsPerson = (mode: StepMode): boolean => mode === 'person' || mode === 'withPayment' || mode === 'reference';

/** The checklist waits on these, in order: the "current" step is the first open one of them. */
export const modeIsWaypoint = (mode: StepMode): boolean => mode === 'person' || mode === 'mailbox';

/** Must be done before "mark as submitted" (guide steps are not tracked). */
export const modeIsTracked = (mode: StepMode): boolean => mode !== 'guide';

/** The basis written on a step the system completed from consent: `consent:key@version,key@version`. */
export function consentBasis(kind: string, ctx: AutomationContext): string {
  const keys: ConsentLike[] = [];
  const pick = (key: string, minVersion: number) => {
    const c = [...ctx.consents].filter((x) => x.key === key && x.version >= minVersion).sort((a, b) => b.version - a.version)[0];
    if (c) keys.push(c);
  };
  pick(AUTOMATION_CONSENT.portalActs.key, AUTOMATION_CONSENT.portalActs.minVersion);
  if (kind === 'declaration') for (const d of ctx.governmentDeclarations) pick(d.key, d.version);
  return `consent:${keys.map((c) => `${c.key}@${c.version}`).join(',')}`;
}
