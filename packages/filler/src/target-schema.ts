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
 *  - A target without a `finalSubmit` hand-off is invalid, and NO automated step may follow it.
 *  - Every automated step names the config portal step it belongs to (`configStep`); whether that step
 *    is automatable is checked against the config by `checkTargetAgainstConfig`.
 *  - The step right before a hand-off may not be a `navigate` step or carry `advance`: the person moves
 *    the page on into every hand-off.
 *  - Selectors follow a strict grammar (`ACTION_SELECTOR`, `WATCH_SELECTOR`): ids, names and attribute
 *    selectors with plain ASCII values only. No CSS escapes, no positional pseudo-classes, no substring
 *    attribute operators, no text or XPath engines.
 *  - `api.path` values must be on the target's own `allowedApiPaths` list (no `..`, no `//`).
 *  - `mock` targets may name loopback hosts only; `live` targets must name public DNS names (no IP
 *    literal, no `localhost`, no loopback-alias domain) and need the dates the portal's terms were read
 *    and a real filing was watched.
 *
 * These rules are structural. The word guard in `forbidden.ts` is a second, best-effort net on top; a
 * live target also needs a person's review before any use (README, DESIGN).
 *
 * Targets are JSON-serialisable: no functions, no regular expressions.
 */
import { z } from 'zod';
import { AUTOMATABLE_STEP_KINDS, HAND_STEP_KINDS } from '@evisa/countries';
import { isLoopbackHost, isPublicDnsName } from './loopback';
import { TRANSFORM_NAMES } from './transforms';

const IsoDate = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);
const StepKey = z.string().regex(/^[a-zA-Z][a-zA-Z0-9]*$/);
// ---- selector grammar ----
const IDENT = '[A-Za-z][A-Za-z0-9_-]{0,79}';
const TAG = '[a-z][a-z0-9]{0,15}';
const ATTR = '[a-z][a-z0-9-]{0,39}';
/** Plain ASCII value in double quotes: no quote, backslash, or anything a CSS escape could hide in. */
const VALUE = '"[A-Za-z0-9 _.-]{0,80}"';
const ATTR_EQ = `\\[${ATTR}=${VALUE}\\]`;
const ATTR_ANY = `\\[${ATTR}(?:=${VALUE})?\\]`;
/**
 * A control a program acts on (types into, picks, clicks): exactly one element, named by its id or by an
 * attribute equal to a plain value. `#surname`, `input[name="surname"]`, `select#title`.
 */
export const ACTION_SELECTOR = new RegExp(`^(?:${TAG})?(?:#${IDENT}|${ATTR_EQ})(?:${ATTR_EQ})*$`);
const WATCH_COMPOUND = `(?:${TAG})?(?:#${IDENT})?(?:${ATTR_ANY})*(?:\\.${IDENT})*(?::not\\((?:\\.${IDENT}|${ATTR_ANY})\\))?`;
/**
 * An element a program only watches (`ready`, `next`, `error`): up to three compounds joined by one
 * space, each a tag, id, attributes, classes and at most one `:not(.x)` / `:not([attr])`.
 */
export const WATCH_SELECTOR = new RegExp(`^${WATCH_COMPOUND}(?: ${WATCH_COMPOUND}){0,2}$`);
const ActionSelector = z
  .string()
  .max(200)
  .regex(ACTION_SELECTOR, 'An action selector is "#id" or "[attr=\"plain value\"]" (optionally after a tag): no escapes, positions or substring matches');
const WatchSelector = z
  .string()
  .max(200)
  .regex(WATCH_SELECTOR, 'A watch selector uses ids, tags, plain attributes, classes and :not() only: no escapes, positions or substring matches')
  .refine((v) => v.replace(/[\s]/g, '') !== '', 'empty selector');
/** An API path of a mock: absolute, no `..`, no `//`, placeholders in braces. */
const ApiPath = z
  .string()
  .regex(/^\/[A-Za-z0-9_\-/{}.]*$/)
  .refine((p) => !p.includes('..') && !p.includes('//'), 'An API path may not contain ".." or "//"');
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
  selector: ActionSelector.optional(),
  /** Second input when the portal asks for the value twice. */
  confirmSelector: ActionSelector.optional(),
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
    /** No radio and no checkbox: a constant never ticks or chooses a statement. Product choices are selects. */
    control: z.enum(['text', 'select']),
    selector: ActionSelector.optional(),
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
  selector: ActionSelector.optional(),
  /** The mock's name for this upload (`passport_bio`, `photo`). */
  api: z.string().regex(/^[a-zA-Z][a-zA-Z0-9_]*$/).optional(),
});
export type TargetFile = z.infer<typeof TargetFile>;

export const AutomatedStep = z
  .strictObject({
    key: StepKey,
    kind: z.enum(AUTOMATABLE_STEP_KINDS),
    /**
     * The config portal step this belongs to. Required: `checkTargetAgainstConfig` refuses a step whose
     * config step is done by hand or is not of an automatable kind (`fill`, `upload`, `navigate`).
     */
    configStep: StepKey,
    /** filing = once; eachTraveler = repeated; lead = first traveler only; others = everyone but the first. */
    appliesTo: z.enum(['filing', 'eachTraveler', 'lead', 'others']).default('filing'),
    /** Element that shows the page is ready to be filled. */
    ready: WatchSelector.optional(),
    fields: z.array(TargetField).default([]),
    constants: z.array(TargetConstant).default([]),
    files: z.array(TargetFile).default([]),
    /**
     * Button that moves to the next page of the form. Never a submit, payment or consent control, and
     * never on the step right before a hand-off (the person moves the page on into every hand-off).
     */
    advance: ActionSelector.optional(),
    /** Element that shows the portal accepted the page. */
    next: WatchSelector.optional(),
    /** Element that shows the portal refused the page. */
    error: WatchSelector.optional(),
    /** The mock's endpoint for this step. A path only, and it must be on the target's `allowedApiPaths`. */
    api: z.strictObject({ method: z.enum(['POST', 'PUT']), path: ApiPath }).optional(),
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
    /**
     * Every API path a step of this target may name. Explicit and short, so a reviewer reads each one;
     * a step's `api.path` that is not listed here is a validation error.
     */
    allowedApiPaths: z.array(ApiPath).default([]),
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
      if (t.environment === 'live' && !isPublicDnsName(h))
        issue(['allowedHosts', i], `A live target may only name public DNS names (no IP, localhost, private or loopback-alias name), not "${h}"`);
    });
    if (t.environment === 'live') {
      if (start && !isPublicDnsName(start.hostname)) issue(['startUrl'], 'A live target must start on a public DNS name');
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
        if (i > finalIndex && isAutomatedStep(s))
          issue(['steps', i, 'kind'], `Step "${s.key}" is automated and comes after the final submit: everything after it is the person's`);
      });
    t.steps.forEach((s, i) => {
      const next = t.steps[i + 1];
      if (!next || !isHandoffStep(next) || !isAutomatedStep(s)) return;
      if (s.kind === 'navigate')
        issue(['steps', i, 'kind'], `Step "${s.key}" navigates right before the hand-off "${next.key}": the person moves the page on`);
      if (s.advance !== undefined)
        issue(['steps', i, 'advance'], `Step "${s.key}" presses a button right before the hand-off "${next.key}": the person moves the page on`);
    });
    const paths = new Set(t.allowedApiPaths);
    t.steps.forEach((s, i) => {
      if (isAutomatedStep(s) && s.api && !paths.has(s.api.path))
        issue(['steps', i, 'api', 'path'], `Step "${s.key}": API path "${s.api.path}" is not on allowedApiPaths`);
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
