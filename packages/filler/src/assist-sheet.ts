/**
 * buildAssistSheet: the official form as the agent meets it on the portal.
 *
 * Pure function: no I/O, no clock, no randomness. The same input gives the same sheet.
 *
 * SERVER ONLY. The sheet contains passport numbers, dates of birth and addresses in clear text
 * (`containsPassportData: true`). Callers must
 *   - build it in server code and render it on the server (never ship it to a client as a whole),
 *   - write an `access_log` row for every build (the back office does this in `getFiling`, purpose
 *     `assist_view`),
 *   - never log, cache, email or store the sheet or any `value` from it (CONTRACTS ground rule 5).
 */
import { tripDateKeys, type OfferedCountry, type Field, type OfficialMapping, type StepKind } from '@evisa/countries';
import { effectiveAnswers } from '@evisa/core';
import { resolvePageLayout, type PageTraits } from './page-layout';
import { applyTransform, isEmptyAnswer, type AnswerValue, type TransformName, type TransformProblem } from './transforms';

export type FilingUnit = OfferedCountry['portal']['filingUnit'];
export type TravelerRole = 'applicant' | 'beneficiary' | 'member';
export type DocumentKind = OfferedCountry['documents'][number]['kind'];

/** Answers keyed by the config's field key (`passport.number`, `trip.arrivalDate`, `phone`). */
export type Answers = Readonly<Record<string, AnswerValue>>;

export interface FilingTraveler {
  /** The caller's stable reference for this traveler (application id). Never shown on the portal. */
  ref: string;
  /** family: first is `applicant`, the rest `beneficiary`. group: all `member`. person: `applicant`. */
  role: TravelerRole;
  /** Answers to the fields with `level: 'traveler'`. */
  answers: Answers;
}

/** A prepared, ready-to-upload file (already converted to what the portal accepts). */
export interface FilingDocument {
  travelerRef: string;
  kind: DocumentKind;
  /** Neutral download name, for example `DV-20418-photo-1.jpg`. */
  fileName: string;
  /** Id of the prepared version in `documents`, passed through for `issueDocumentLink`. */
  documentId?: string;
}

export interface FilingData {
  /** Answers to the fields with `level: 'trip'`, keyed by field key. */
  trip: Answers;
  /** In filing order; the first traveler is the lead. */
  travelers: readonly FilingTraveler[];
  documents: readonly FilingDocument[];
  /**
   * The address typed on the government form (plan decision 3). The traveler's own email is never on the
   * sheet: a config mapping or an override of it throws, and a mailbox equal to a traveler's email is
   * refused (`mailbox.problem`). `null` when the order has no mailbox yet.
   */
  agencyMailbox: string | null;
  /**
   * Set by `planFilingSheets` when the order was split into several filings: this filing's position
   * (from 0) and the number of filings of the order. Absent = the order is this one filing.
   */
  split?: { position: number; count: number };
}

/** A per-field replacement of the config's official mapping, supplied by a target (mock formats). */
export interface MappingOverride {
  transform?: TransformName;
  map?: Readonly<Record<string, string>>;
  /** Required (with `name`) when the config gives the field no official mapping at all. */
  page?: string;
  name?: string;
  order?: number;
}

export interface BuildAssistSheetOptions {
  /**
   * Target formats, keyed by field key. Production callers leave this out: the assist panel always shows
   * the config's format. Contract tests pass the mock target's overrides (`targetOverrides(target)`).
   */
  overrides?: Readonly<Record<string, MappingOverride>>;
  /** Replaces the built-in page traits (repeat mode, step) for this config, keyed by page name. */
  pageTraits?: Readonly<Record<string, PageTraits>>;
}

export interface AssistTraveler {
  ref: string;
  role: TravelerRole;
  /** Position in the filing, from 0. 0 is the lead. */
  index: number;
  /** Given names and surname as answered, for the panel's sub-headings. Passport data. */
  displayName: string;
  /** Marker: `displayName` is passport data, like the sensitive entries. */
  sensitive: true;
}

export interface AssistEntry {
  /** The config's field key. */
  key: string;
  /** The field's name as the official form labels it (`official.name`). */
  officialName: string;
  /** The value in the portal's format, ready to copy. Empty when `empty` or `problem` is set. */
  value: string;
  /** The transform that produced `value`. */
  transform: TransformName;
  /** Our value was empty. With `required: true` this is a "Missing" row, otherwise "Leave blank". */
  empty: boolean;
  /** Required by our form (the field is required and its `when` condition, if any, holds). */
  required: boolean;
  /** Passport-grade value (config `sensitive`). */
  sensitive: boolean;
  type: Field['type'];
  level: Field['level'];
  /** For selects and other mapped choices: the option to pick on the portal, as the portal words it. */
  optionText?: string;
  /** Why no value is shown although we hold one. The agent must not guess: request info or report. */
  problem?: TransformProblem;
  /**
   * The portal asks for this value a second time here (a "re-enter" box, or the same answer on another
   * page): config `official.also`. The value is the same as on the field's main entry.
   */
  again?: true;
  /** The mapping came from `opts.overrides`, not from the config (never set in production). */
  overridden?: true;
}

export interface AssistSection {
  /**
   * The traveler this block belongs to. Set on every repetition of a per-traveler page, on a once-only
   * page whose values come from the lead traveler, and always for a per-person filing. Otherwise null.
   */
  traveler: AssistTraveler | null;
  entries: AssistEntry[];
}

export interface AssistPage {
  /** The page or section name on the portal (`official.page`). */
  name: string;
  repeat: 'once' | 'perTraveler';
  /** The portal step during which the agent meets this page, when known. */
  stepKey: string | null;
  sections: AssistSection[];
}

export interface AssistFile {
  kind: DocumentKind;
  /** Our English label for the document ("Face photo"). */
  label: string;
  required: boolean;
  /** Null when no prepared file was supplied: `missing` is then true. */
  fileName: string | null;
  documentId: string | null;
  missing: boolean;
  /** What the portal accepts, from the config. */
  format: 'jpeg' | 'png' | 'pdf' | null;
  maxBytes: number;
  photo: { widthPx: number; heightPx: number; background: string } | null;
}

export interface AssistTravelerFiles {
  traveler: AssistTraveler;
  /** One row per document the portal asks for (`sentToGovernment`), in config order. */
  files: AssistFile[];
}

export interface AssistStep {
  position: number;
  key: string;
  label: string;
  kind: StepKind;
  /** True = "now do this by hand". Always true for the hand kinds. */
  byHand: boolean;
  /** Names of the sheet pages filled during this step, in order. */
  pages: string[];
  /** The step's instruction tells the agent to type the agency mailbox address. */
  usesMailbox: boolean;
  /** kind `upload`: the files of `sheet.files` go here. */
  usesFiles: boolean;
}

export interface AssistMailbox {
  /** The address to type on the government form, trimmed and in small letters. Null when not supplied or refused. */
  address: string | null;
  missing: boolean;
  /**
   * Why a supplied address is not shown: it is the email of a traveler of this filing. The agency
   * mailbox must be the agency's; the panel shows the row as missing with this reason.
   */
  problem?: 'sameAsTravelerEmail';
  /** The portal emails a link or code to this address (config `portal.needsMailbox`). */
  portalEmailsIt: boolean;
  /** Steps whose instruction mentions the mailbox. */
  stepKeys: string[];
}

/** Where this filing sits in its order, and who leads it. */
export interface AssistFiling {
  /** From 0. */
  position: number;
  /** Number of filings the order was split into (1 when not split). */
  count: number;
  /** The order had more travelers than one filing takes and was split (group overflow, or one per person). */
  split: boolean;
  /** Ref of the first traveler of this filing. */
  leadRef: string;
  /** Ref of the traveler with role `applicant` in this file (family and person filings); null for a group. */
  applicantRef: string | null;
}

export interface AssistSheet {
  countryCode: string;
  /** The config version the sheet was built from. Pass the version the order was paid under. */
  configVersion: number;
  filingUnit: FilingUnit;
  officialUrl: string;
  fieldsVerified: boolean;
  verifiedAt: string | null;
  travelers: AssistTraveler[];
  /** This filing's place in the order and its applicant. */
  filing: AssistFiling;
  /** Portal pages in portal order. */
  pages: AssistPage[];
  /** Portal files per traveler, in filing order. */
  files: AssistTravelerFiles[];
  /** The config's portal steps in order. */
  steps: AssistStep[];
  mailbox: AssistMailbox;
  /** Things the agent or an admin should know (no personal data in these texts). */
  warnings: string[];
  /** Marker: this object holds passport data. Log the access; never log the object. */
  containsPassportData: true;
}

export type AssistSheetErrorCode =
  | 'notOffered'
  | 'noTravelers'
  | 'duplicateTraveler'
  | 'personNeedsOneTraveler'
  | 'tooManyTravelers'
  | 'badRoles'
  | 'badOverride'
  /** The config maps the traveler's own email to the government form. It never goes on the sheet. */
  | 'travelerEmailMapped';

/** Messages never contain answers. */
export class AssistSheetError extends Error {
  constructor(
    readonly code: AssistSheetErrorCode,
    message: string,
  ) {
    super(message);
    this.name = 'AssistSheetError';
  }
}

const MAILBOX_IN_LABEL = /agency mailbox/i;
const EMAIL_SHAPE = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;

function checkFiling(config: OfferedCountry, data: FilingData): void {
  const unit = config.portal.filingUnit;
  const n = data.travelers.length;
  if (n === 0) throw new AssistSheetError('noTravelers', 'A filing needs at least one traveler');
  if (new Set(data.travelers.map((t) => t.ref)).size !== n)
    throw new AssistSheetError('duplicateTraveler', 'Two travelers in the filing have the same ref');
  if (unit === 'person' && n !== 1)
    throw new AssistSheetError(
      'personNeedsOneTraveler',
      `${config.code} takes one application per traveler: build one sheet per traveler (got ${n}); see planFilingSheets`,
    );
  const max = config.portal.maxGroup;
  if (unit !== 'person' && max !== undefined && n > max)
    throw new AssistSheetError(
      'tooManyTravelers',
      `${config.code} takes at most ${max} travelers in one ${unit} filing (got ${n}); see planFilingSheets`,
    );
  const roles = data.travelers.map((t) => t.role);
  const expected: TravelerRole[] =
    unit === 'family'
      ? roles.map((_, i) => (i === 0 ? 'applicant' : 'beneficiary'))
      : unit === 'group'
        ? roles.map(() => 'member')
        : ['applicant'];
  if (roles.some((r, i) => r !== expected[i]))
    throw new AssistSheetError(
      'badRoles',
      unit === 'family'
        ? 'A family filing is the applicant first, then beneficiaries'
        : unit === 'group'
          ? 'Every traveler of a group filing has the role "member"'
          : 'The traveler of a per-person filing has the role "applicant"',
    );
}

function displayName(answers: Answers): string {
  return [answers['givenNames'], answers['surname']]
    .filter((v): v is string => typeof v === 'string' && v.trim() !== '')
    .map((v) => v.trim())
    .join(' ');
}

function whenHolds(field: Field, traveler: Answers, trip: Answers): boolean {
  if (!field.when) return true;
  const key = field.when.field;
  const value = Object.prototype.hasOwnProperty.call(traveler, key) ? traveler[key] : trip[key];
  return value === field.when.equals;
}

interface MappedField {
  field: Field;
  mapping: OfficialMapping;
  overridden: boolean;
  position: number;
}

/** One place on the portal where a field's value is typed: the main mapping or an `also` entry. */
interface Place {
  m: MappedField;
  page: string;
  name: string;
  order: number;
  again: boolean;
}

function placesOf(fields: MappedField[]): Place[] {
  return fields.flatMap((m) => [
    { m, page: m.mapping.page, name: m.mapping.name, order: m.mapping.order, again: false },
    ...(m.mapping.also ?? []).map((a) => ({ m, page: a.page, name: a.name, order: a.order, again: true })),
  ]);
}

/** The traveler's own contact address: the field `email`, and any trip-level email field. */
export function isTravelerEmailField(field: Pick<Field, 'key' | 'type' | 'level'>): boolean {
  return field.key === 'email' || (field.type === 'email' && field.level === 'trip');
}

function mappedFields(config: OfferedCountry, overrides: BuildAssistSheetOptions['overrides']): MappedField[] {
  const out: MappedField[] = [];
  const known = new Set(config.fields.map((f) => f.key));
  for (const key of Object.keys(overrides ?? {}))
    if (!known.has(key)) throw new AssistSheetError('badOverride', `Override for "${key}": the config has no such field`);
  config.fields.forEach((field, position) => {
    const o = overrides?.[field.key];
    if (isTravelerEmailField(field)) {
      if (o) throw new AssistSheetError('badOverride', `Override for "${field.key}": the traveler's own email is never put on the sheet`);
      if (field.official)
        throw new AssistSheetError('travelerEmailMapped', `The config maps "${field.key}" (the traveler's own email) to the government form; it is never put on the sheet`);
      return;
    }
    if (!field.official && !o) return;
    if (!field.official && (!o?.page || !o.name))
      throw new AssistSheetError(
        'badOverride',
        `Override for "${field.key}" needs page and name: the config gives this field no official mapping`,
      );
    const base: OfficialMapping = field.official ?? { page: o!.page!, name: o!.name!, order: 9999, transform: 'none' };
    const mapping: OfficialMapping = o
      ? {
          page: o.page ?? base.page,
          name: o.name ?? base.name,
          order: o.order ?? base.order,
          transform: o.transform ?? base.transform,
          // A new transform drops the config's map unless the override brings its own.
          map: o.map ?? (o.transform && o.transform !== base.transform ? undefined : base.map),
          also: base.also,
        }
      : base;
    if (mapping.transform === 'map' && !mapping.map)
      throw new AssistSheetError('badOverride', `Override for "${field.key}": transform "map" needs a map`);
    out.push({ field, mapping, overridden: Boolean(o), position });
  });
  return out;
}

function entryFor(place: Place, traveler: Answers, trip: Answers): AssistEntry {
  const { m } = place;
  const { field, mapping } = m;
  const raw = field.level === 'trip' ? trip[field.key] : traveler[field.key];
  const result = applyTransform(mapping.transform, raw, mapping.map);
  const entry: AssistEntry = {
    key: field.key,
    officialName: place.name,
    value: result.value,
    transform: mapping.transform,
    empty: result.empty,
    required: field.required && whenHolds(field, traveler, trip),
    sensitive: field.sensitive,
    type: field.type,
    level: field.level,
  };
  const isChoice = mapping.transform === 'map' || field.type === 'select';
  if (isChoice && !result.empty && !result.problem) entry.optionText = result.value;
  if (result.problem) entry.problem = result.problem;
  if (place.again) entry.again = true;
  if (m.overridden) entry.overridden = true;
  return entry;
}

/**
 * Builds the assist sheet for ONE filing.
 *
 * @param config      An offered country config, at the version the order was paid under.
 * @param filingData  Trip answers, the filing's travelers in order, prepared documents, agency mailbox.
 * @param opts        Test-only target overrides and an optional page order.
 * @throws AssistSheetError when the travelers do not fit the config's filing unit.
 */
export function buildAssistSheet(
  config: OfferedCountry,
  filingData: FilingData,
  opts: BuildAssistSheetOptions = {},
): AssistSheet {
  if ((config as { availability?: string }).availability !== 'offered')
    throw new AssistSheetError('notOffered', 'Only an offered country has an official form to fill');
  checkFiling(config, filingData);

  const unit = config.portal.filingUnit;
  const warnings: string[] = [];
  const travelers: AssistTraveler[] = filingData.travelers.map((t, index) => ({
    ref: t.ref,
    role: t.role,
    index,
    displayName: displayName(t.answers),
    sensitive: true,
  }));
  const lead = travelers[0] as AssistTraveler;
  // What we fill in ourselves (purpose, occupation) stands where the traveler gave no answer.
  const arrival = config.fields.some((f) => f.derived) ? filingData.trip[tripDateKeys(config).arrival] : null;
  const derivedCtx = { arrivalDate: typeof arrival === 'string' ? arrival : null };
  const trip: Answers = effectiveAnswers(config.fields, 'trip', filingData.trip, derivedCtx);
  const answersOf = (t: AssistTraveler): Answers =>
    effectiveAnswers(config.fields, 'traveler', (filingData.travelers[t.index] as FilingTraveler).answers, derivedCtx);

  // ---- pages ----
  const fields = mappedFields(config, opts.overrides);
  const places = placesOf(fields);
  const {
    pages: layout,
    undescribedPages,
    unlistedPages,
  } = resolvePageLayout(
    { code: config.code, portal: config.portal, fields: fields.map((m) => ({ level: m.field.level, official: m.mapping })) },
    opts.pageTraits,
  );
  for (const name of unlistedPages)
    warnings.push(`Page "${name}" is not in the config's list of portal pages; it is shown last.`);
  for (const name of undescribedPages)
    warnings.push(`Page "${name}" is new to the form sheet: whether it repeats per traveler was guessed.`);

  const pages: AssistPage[] = layout.map((p) => {
    const onPage = places
      .filter((pl) => pl.page === p.name)
      .sort((a, b) => a.order - b.order || Number(a.again) - Number(b.again) || a.m.position - b.m.position);
    const needsTraveler = onPage.some((pl) => pl.m.field.level === 'traveler');
    const sectionFor = (t: AssistTraveler | null): AssistSection => ({
      traveler: t,
      entries: onPage.map((pl) => entryFor(pl, t ? answersOf(t) : {}, trip)),
    });
    // Filled once: traveler-level values come from the lead traveler, and the section says so.
    const sections =
      p.repeat === 'perTraveler'
        ? travelers.map((t) => sectionFor(t))
        : [sectionFor(needsTraveler || unit === 'person' ? lead : null)];
    return { name: p.name, repeat: p.repeat, stepKey: p.stepKey ?? null, sections };
  });

  for (const page of pages)
    for (const section of page.sections)
      for (const e of section.entries)
        if (e.problem) {
          const who = section.traveler && e.level === 'traveler' ? `traveler ${section.traveler.index + 1}, ` : '';
          warnings.push(`${who}"${e.officialName}" on page "${page.name}": our value could not be put in the portal's format (${e.problem}).`);
        }

  // ---- files ----
  const wanted = config.documents.filter((d) => d.sentToGovernment);
  const files: AssistTravelerFiles[] = travelers.map((t) => ({
    traveler: t,
    files: wanted.map((spec): AssistFile => {
      const matches = filingData.documents.filter((d) => d.travelerRef === t.ref && d.kind === spec.kind);
      if (matches.length > 1)
        warnings.push(`Traveler ${t.index + 1} has ${matches.length} prepared "${spec.kind}" files; the first is listed.`);
      const doc = matches[0];
      if (!doc && spec.required) warnings.push(`Traveler ${t.index + 1} has no prepared "${spec.kind}" file for the portal.`);
      return {
        kind: spec.kind,
        label: spec.label.en,
        required: spec.required,
        fileName: doc?.fileName ?? null,
        documentId: doc?.documentId ?? null,
        missing: !doc,
        format: spec.convertTo ?? null,
        maxBytes: spec.maxOutputBytes ?? spec.maxBytes,
        photo: spec.photo ?? null,
      };
    }),
  }));

  // ---- steps ----
  const steps: AssistStep[] = config.portal.steps.map((s, position) => ({
    position,
    key: s.key,
    label: s.label.en,
    kind: s.kind,
    byHand: s.byHand,
    pages: pages.filter((p) => p.stepKey === s.key).map((p) => p.name),
    usesMailbox: MAILBOX_IN_LABEL.test(s.label.en),
    usesFiles: s.kind === 'upload' && wanted.length > 0,
  }));
  for (const p of pages)
    if (p.stepKey && !steps.some((s) => s.key === p.stepKey))
      warnings.push(`Page "${p.name}" points at portal step "${p.stepKey}", which this config version does not have.`);

  // ---- agency mailbox ----
  const given = (filingData.agencyMailbox ?? '').trim().toLowerCase();
  const valid = EMAIL_SHAPE.test(given);
  const mailboxSteps = steps.filter((s) => s.usesMailbox).map((s) => s.key);
  const mailboxWanted = config.portal.needsMailbox || mailboxSteps.length > 0;
  if (given && !valid) warnings.push('The agency mailbox address is not a valid email address.');
  if (!valid && mailboxWanted) warnings.push('This order has no agency mailbox address; the portal form needs one.');
  const emailKeys = config.fields.filter((f) => f.key === 'email' || f.type === 'email').map((f) => f.key);
  const travelerEmails = new Set(
    [filingData.trip, ...filingData.travelers.map((t) => t.answers)]
      .flatMap((answers) => [...emailKeys, 'email'].map((k) => answers[k]))
      .filter((v): v is string => typeof v === 'string')
      .map((v) => v.trim().toLowerCase()),
  );
  const sameAsTraveler = valid && travelerEmails.has(given);
  if (sameAsTraveler)
    warnings.push("The agency mailbox address is the same as a traveler's own email address; it is not shown. Use the agency's mailbox.");

  // ---- the filing within its order ----
  const split = filingData.split;
  const count = split?.count ?? 1;
  const position = split?.position ?? 0;
  const applicant = travelers.find((t) => t.role === 'applicant') ?? null;
  if (count > 1 && unit !== 'person')
    warnings.push(
      `This order was split: this is ${unit} filing ${position + 1} of ${count}, because the portal takes at most ${config.portal.maxGroup ?? '?'} travelers in one ${unit} filing.`
        + (applicant ? ` ${applicant.displayName || 'The first traveler of this filing'} is its applicant, and it gets its own reference.` : ''),
    );
  if (unit === 'group' && travelers.length === 1 && count > 1)
    warnings.push('After the split this group filing has one traveler. Check on the portal whether it must be filed as an individual application instead.');

  return {
    countryCode: config.code,
    configVersion: config.version,
    filingUnit: unit,
    officialUrl: config.portal.officialUrl,
    fieldsVerified: config.verification.fieldsVerified,
    verifiedAt: config.verification.verifiedAt ?? null,
    travelers,
    filing: {
      position,
      count,
      split: count > 1,
      leadRef: lead.ref,
      applicantRef: applicant?.ref ?? null,
    },
    pages,
    files,
    steps,
    mailbox: {
      address: valid && !sameAsTraveler ? given : null,
      missing: !valid || sameAsTraveler,
      ...(sameAsTraveler ? { problem: 'sameAsTravelerEmail' as const } : {}),
      portalEmailsIt: config.portal.needsMailbox,
      stepKeys: mailboxSteps,
    },
    warnings,
    containsPassportData: true,
  };
}

/** Every entry of a sheet with its page and section, in portal order. Convenience for callers and tests. */
export function listEntries(
  sheet: AssistSheet,
): Array<{ page: AssistPage; section: AssistSection; entry: AssistEntry }> {
  return sheet.pages.flatMap((page) =>
    page.sections.flatMap((section) => section.entries.map((entry) => ({ page, section, entry }))),
  );
}

export { isEmptyAnswer };
