/**
 * Target schema: a data-only map of one portal (or one mock of it) for a FUTURE runner.
 *
 * Release 1 ships no runner and no live target. The schema exists now so the rule "a person does the
 * CAPTCHA, terms, declarations, emailed links, one-time codes, review, final submit and payment"
 * (CONTRACTS ground rule 3) is a property of the data a runner would read, not of the runner's manners:
 *
 *  - An automated step (`fill`, `upload`, `navigate`) may carry selectors.
 *  - A hand-off step is a different, strict shape: `key`, `kind`, `instruction`, optional `movedOn`.
 *    It cannot hold a selector, a click, a value or a script: any other key is a validation error.
 *    `movedOn` only describes how to notice that the person finished; it has no selector either.
 *  - A target without a `finalSubmit` hand-off is invalid, and nothing is filled or uploaded after it.
 *  - `mock` targets may name loopback hosts only; `live` targets may not name one and need the dates
 *    the portal's terms were read and a real filing was watched.
 *
 * Targets are JSON-serialisable: no functions, no regular expressions.
 */
import { z } from 'zod';
import { AUTOMATABLE_STEP_KINDS, HAND_STEP_KINDS } from '@evisa/countries';
import { isLoopbackHost } from './loopback';
import { TRANSFORM_NAMES } from './transforms';

const IsoDate = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);
const StepKey = z.string().regex(/^[a-zA-Z][a-zA-Z0-9]*$/);
const Selector = z.string().min(1).max(300);
/** A config field key, or `@agencyMailbox` for the address supplied by the caller. */
export const AGENCY_MAILBOX_KEY = '@agencyMailbox';
const FieldKey = z.union([
  z.string().regex(/^[a-zA-Z][a-zA-Z0-9]*(\.[a-zA-Z][a-zA-Z0-9]*)*$/),
  z.literal(AGENCY_MAILBOX_KEY),
]);
/** Name of a value in the mock's JSON API (`personal.surname`). Used by the contract tests. */
const ApiName = z.string().regex(/^[a-zA-Z][a-zA-Z0-9_]*(\.[a-zA-Z][a-zA-Z0-9_]*)*$/);
const Host = z.string().regex(/^[a-z0-9]([a-z0-9.-]*[a-z0-9])?$/, 'host name only: no scheme, port or path');

export const TargetMappingOverride = z.strictObject({
  transform: z.enum(TRANSFORM_NAMES).optional(),
  map: z.record(z.string(), z.string()).optional(),
  page: z.string().min(1).optional(),
  name: z.string().min(1).optional(),
  order: z.number().int().nonnegative().optional(),
});

export const TargetField = z.strictObject({
  key: FieldKey,
  control: z.enum(['text', 'select', 'date', 'radio', 'checkbox']),
  selector: Selector.optional(),
  /** Second input when the portal asks for the value twice. */
  confirmSelector: Selector.optional(),
  api: ApiName.optional(),
  confirmApi: ApiName.optional(),
  /** This target wants another format than the config's official mapping (mocks take ISO dates and codes). */
  override: TargetMappingOverride.optional(),
});
export type TargetField = z.infer<typeof TargetField>;

/** A value that is not an answer: it follows from the product paid for or from the size of the filing. */
export const TargetConstant = z
  .strictObject({
    name: z.string().regex(/^[a-zA-Z][a-zA-Z0-9]*$/),
    control: z.enum(['text', 'select', 'radio']),
    selector: Selector.optional(),
    api: ApiName.optional(),
    value: z.string().optional(),
    /** Product code (config `products[].code`) -> value. */
    byProduct: z.record(z.string(), z.string()).optional(),
    /** One traveler in the filing, or more than one. */
    byTravelerCount: z.strictObject({ one: z.string(), many: z.string() }).optional(),
    reason: z.string().min(1),
  })
  .refine((c) => [c.value, c.byProduct, c.byTravelerCount].filter((v) => v !== undefined).length === 1, {
    message: 'A constant needs exactly one of value, byProduct, byTravelerCount',
  });
export type TargetConstant = z.infer<typeof TargetConstant>;

export const TargetFile = z.strictObject({
  documentKind: z.enum(['photo', 'passportPage', 'supportingPdf']),
  selector: Selector.optional(),
  /** The mock's name for this upload (`passport_bio`, `photo`). */
  api: z.string().regex(/^[a-zA-Z][a-zA-Z0-9_]*$/).optional(),
});
export type TargetFile = z.infer<typeof TargetFile>;

export const AutomatedStep = z
  .strictObject({
    key: StepKey,
    kind: z.enum(AUTOMATABLE_STEP_KINDS),
    /** The config portal step this belongs to. It must be one a program may do (`byHand: false`). */
    configStep: StepKey.optional(),
    /** filing = once; eachTraveler = repeated; lead = first traveler only; others = everyone but the first. */
    appliesTo: z.enum(['filing', 'eachTraveler', 'lead', 'others']).default('filing'),
    /** Element that shows the page is ready to be filled. */
    ready: Selector.optional(),
    fields: z.array(TargetField).default([]),
    constants: z.array(TargetConstant).default([]),
    files: z.array(TargetFile).default([]),
    /** Button that moves to the next page of the form. Never a submit, payment or consent control. */
    advance: Selector.optional(),
    /** Element that shows the portal accepted the page. */
    next: Selector.optional(),
    /** Element that shows the portal refused the page. */
    error: Selector.optional(),
    /** The mock's endpoint for this step. A path only, so it cannot point at another host. */
    api: z
      .strictObject({ method: z.enum(['POST', 'PUT']), path: z.string().regex(/^\/[A-Za-z0-9_\-/{}.]*$/) })
      .optional(),
  })
  .superRefine((s, ctx) => {
    if (s.kind === 'fill' && s.fields.length + s.constants.length === 0)
      ctx.addIssue({ code: 'custom', path: ['fields'], message: `fill step "${s.key}" has nothing to fill` });
    if (s.kind === 'upload' && s.files.length === 0)
      ctx.addIssue({ code: 'custom', path: ['files'], message: `upload step "${s.key}" has no files` });
    if (s.kind !== 'upload' && s.files.length > 0)
      ctx.addIssue({ code: 'custom', path: ['files'], message: `only an upload step may list files ("${s.key}")` });
    if (s.kind === 'navigate' && s.fields.length + s.constants.length > 0)
      ctx.addIssue({ code: 'custom', path: ['fields'], message: `navigate step "${s.key}" may not fill anything` });
  });
export type AutomatedStep = z.infer<typeof AutomatedStep>;

/**
 * How a runner may notice that the person finished a hand-off. It observes; it never acts.
 *  - nextStepReady: the `ready` element of the next automated step appeared.
 *  - pathChanged:   the page's path now contains `pathIncludes`.
 *  - agentConfirms: the agent says so in the helper (the default when `movedOn` is absent).
 */
export const MovedOn = z.discriminatedUnion('by', [
  z.strictObject({ by: z.literal('nextStepReady') }),
  z.strictObject({ by: z.literal('pathChanged'), pathIncludes: z.string().regex(/^\/[A-Za-z0-9_\-/.]*$/) }),
  z.strictObject({ by: z.literal('agentConfirms') }),
]);
export type MovedOn = z.infer<typeof MovedOn>;

const CODE_LIKE = /<\s*script|javascript:|document\.|querySelector|\beval\s*\(|=>|\$\(|\bclick\s*\(/i;

/** Strict on purpose: a selector, click, value, script, field list or button here is a validation error. */
export const HandoffStep = z.strictObject({
  key: StepKey,
  kind: z.enum(HAND_STEP_KINDS),
  configStep: StepKey.optional(),
  /** What the person does, in words. Shown to the agent; never executed. */
  instruction: z
    .string()
    .min(10)
    .max(500)
    .refine((t) => !CODE_LIKE.test(t), 'A hand-off instruction is plain words for a person, not code'),
  movedOn: MovedOn.optional(),
});
export type HandoffStep = z.infer<typeof HandoffStep>;

const HAND = new Set<string>(HAND_STEP_KINDS);
export const isHandoffStep = (s: { kind: string }): s is HandoffStep => HAND.has(s.kind);
export const isAutomatedStep = (s: { kind: string }): s is AutomatedStep => !HAND.has(s.kind);

/** The discriminator is `kind`: a hand kind always gets the strict hand-off shape. */
export const TargetStep = z.discriminatedUnion('kind', [AutomatedStep, HandoffStep]);
export type TargetStep = z.infer<typeof TargetStep>;

export const Target = z
  .strictObject({
    /** `<country>-<environment>`, for example `lk-mock`. */
    id: z.string().regex(/^[a-z]{2}-(mock|live)$/),
    country: z.string().regex(/^[A-Z]{2}$/),
    environment: z.enum(['mock', 'live']),
    version: z.number().int().positive(),
    /** The country config version this target was written against. */
    configVersion: z.number().int().positive(),
    startUrl: z.string().url(),
    /** Every host the form itself lives on. Leaving them (a payment page) stops a runner. */
    allowedHosts: z.array(Host).min(1),
    /** Date the portal's terms of use were read and recorded. Required for a live target. */
    termsCheckedAt: IsoDate.nullable(),
    /** Date a watched real filing confirmed every step. Required for a live target. */
    verifiedAt: IsoDate.nullable(),
    notes: z.string().optional(),
    steps: z.array(TargetStep).min(1),
  })
  .superRefine((t, ctx) => {
    const issue = (path: (string | number)[], message: string) => ctx.addIssue({ code: 'custom', path, message });

    if (!t.id.startsWith(`${t.country.toLowerCase()}-`) || !t.id.endsWith(`-${t.environment}`))
      issue(['id'], `id must be "${t.country.toLowerCase()}-${t.environment}"`);

    // hosts
    let start: URL | null = null;
    try {
      start = new URL(t.startUrl);
    } catch {
      /* reported by z.string().url() */
    }
    if (start && !t.allowedHosts.includes(start.hostname)) issue(['startUrl'], 'startUrl is not on allowedHosts');
    if (start && (start.username || start.password)) issue(['startUrl'], 'startUrl may not carry credentials');
    t.allowedHosts.forEach((h, i) => {
      if (t.environment === 'mock' && !isLoopbackHost(h))
        issue(['allowedHosts', i], `A mock target may only name 127.0.0.1 or localhost, not "${h}"`);
      if (t.environment === 'live' && isLoopbackHost(h)) issue(['allowedHosts', i], 'A live target may not name a loopback host');
    });
    if (t.environment === 'live') {
      if (start && start.protocol !== 'https:') issue(['startUrl'], 'A live target must use https');
      if (!t.termsCheckedAt) issue(['termsCheckedAt'], "A live target needs the date the portal's terms were read");
      if (!t.verifiedAt) issue(['verifiedAt'], 'A live target needs the date a watched real filing confirmed it');
    }

    // steps
    const seen = new Set<string>();
    t.steps.forEach((s, i) => {
      if (seen.has(s.key)) issue(['steps', i, 'key'], `Duplicate step key ${s.key}`);
      seen.add(s.key);
    });
    const finalIndex = t.steps.findIndex((s) => s.kind === 'finalSubmit');
    if (finalIndex < 0) issue(['steps'], 'A finalSubmit hand-off step is required: a program never submits');
    else
      t.steps.forEach((s, i) => {
        if (i > finalIndex && (s.kind === 'fill' || s.kind === 'upload'))
          issue(['steps', i, 'kind'], `Step "${s.key}" fills or uploads after the final submit`);
      });
    t.steps.forEach((s, i) => {
      if (isHandoffStep(s) && s.movedOn?.by === 'nextStepReady') {
        const nextAuto = t.steps.slice(i + 1).find((n) => isAutomatedStep(n));
        if (!nextAuto || !(nextAuto as AutomatedStep).ready)
          issue(['steps', i, 'movedOn'], `"${s.key}" waits for the next automated step, which has no "ready" element`);
      }
    });
  });
export type Target = z.infer<typeof Target>;
export type TargetInput = z.input<typeof Target>;

/** Parses a target, or throws with every broken rule named. */
export function parseTarget(input: unknown): Target {
  const r = Target.safeParse(input);
  if (!r.success) {
    const lines = r.error.issues.map((i) => `  ${i.path.join('.') || '(target)'}: ${i.message}`);
    const id = typeof (input as { id?: unknown })?.id === 'string' ? (input as { id: string }).id : '?';
    throw new Error(`Invalid target "${id}":\n${lines.join('\n')}`);
  }
  return r.data;
}
