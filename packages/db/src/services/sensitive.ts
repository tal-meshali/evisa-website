/**
 * Special-category answers (Tal's decision A, 2026-11-30): Vietnam's religion and Sri Lanka's COVID-19
 * question. The destination government's form asks them; we collect them only after the traveler ticked an
 * explicit consent for that traveler, shown with a notice (text and hash from @evisa/legal, passed in by the
 * app). The consent is a `consents` row of kind `special_category`: application, categories, notice version
 * and SHA-256, time. It never holds an answer value.
 *
 * Enforced here, not only in the browser:
 *  - `saveAnswers` refuses a non-empty special-category value without a consent covering its category
 *    (`special_category_consent_missing`); clearing a value is always allowed.
 *  - `markSubmitted` refuses a filing in which a traveler has a special-category answer and no consent.
 *  - The values live only in the encrypted answers. Activity entries carry field names and categories,
 *    refusals carry field keys and categories; the retention purge drops the encrypted answers.
 */
import { and, eq, inArray } from 'drizzle-orm';
import type { Field, OfferedCountry } from '@evisa/countries';
import type { Actor, Answers, AnswerValue } from '@evisa/core';
import type { Db } from '../client';
import { refuse } from '../errors';
import { consents } from '../schema';
import { configFor, dataKey, inTx, loadApplication, loadOrder, logActivity, orderApplications, readAnswers, requireOwner, type ApplicationRow, type Ctx, type OrderRow } from './internal';

/** `consents.declaration_key` of a special-category consent. */
export const SPECIAL_CATEGORY_CONSENT_KEY = 'special_category';

export type SpecialCategory = NonNullable<Field['specialCategory']>['category'];

/** The traveler-level special-category fields of a config, in config order. */
export function specialCategoryFields(config: OfferedCountry): Field[] {
  return config.fields.filter((f) => f.specialCategory && f.level === 'traveler');
}

const categoriesOf = (fields: readonly Field[]): SpecialCategory[] => [...new Set(fields.map((f) => f.specialCategory!.category))];

const hasValue = (v: AnswerValue | undefined): boolean => v !== null && v !== undefined && !(typeof v === 'string' && v.trim() === '');

export interface SpecialCategoryConsentView {
  consentId: string;
  categories: SpecialCategory[];
  noticeVersion: number;
  noticeSha256: string;
  locale: string;
  acceptedAt: Date;
}

/** Newest special-category consent per application (covering the union of every consent row given). */
export async function consentsByApplication(ctx: Ctx, applicationIds: readonly string[]): Promise<Map<string, SpecialCategoryConsentView>> {
  const out = new Map<string, SpecialCategoryConsentView>();
  if (applicationIds.length === 0) return out;
  const rows = await ctx.tx.select().from(consents)
    .where(and(inArray(consents.applicationId, [...applicationIds]), eq(consents.kind, 'special_category')))
    .orderBy(consents.acceptedAt);
  for (const r of rows) {
    const prev = out.get(r.applicationId!);
    const categories = [...new Set([...(prev?.categories ?? []), ...(r.categories as SpecialCategory[])])];
    out.set(r.applicationId!, { consentId: r.id, categories, noticeVersion: r.version, noticeSha256: r.textSha256, locale: r.locale, acceptedAt: r.acceptedAt });
  }
  return out;
}

/**
 * Inside `saveAnswers`: refuse when a key being given a value is special-category and this traveler has no
 * consent covering its category. Details: the field keys and categories only.
 */
export async function requireSpecialConsentForSave(ctx: Ctx, config: OfferedCountry, app: ApplicationRow, answers: Record<string, AnswerValue>): Promise<void> {
  const special = specialCategoryFields(config).filter((f) => f.key in answers && hasValue(answers[f.key]));
  if (special.length === 0) return;
  const consent = (await consentsByApplication(ctx, [app.id])).get(app.id);
  const missing = special.filter((f) => !consent?.categories.includes(f.specialCategory!.category));
  if (missing.length) refuse('special_category_consent_missing', { applicationId: app.id, keys: missing.map((f) => f.key), categories: categoriesOf(missing) });
}

/** One traveler's special-category state, from its decrypted answers. No values. */
export interface SpecialCategoryStatus {
  /** Categories the config asks for this traveler (empty: nothing special-category for this country). */
  categories: SpecialCategory[];
  /** Field keys of the config that are special-category. */
  keys: string[];
  /** Keys that hold an answer now. */
  answered: string[];
  consent: SpecialCategoryConsentView | null;
  /** True when an answer is stored that no consent covers (data saved before this rule, or a gap). */
  answeredWithoutConsent: boolean;
}

export function statusOf(config: OfferedCountry | undefined, answers: Answers, consent: SpecialCategoryConsentView | undefined): SpecialCategoryStatus {
  const fields = config ? specialCategoryFields(config) : [];
  const answered = fields.filter((f) => hasValue(answers[f.key]));
  return {
    categories: categoriesOf(fields),
    keys: fields.map((f) => f.key),
    answered: answered.map((f) => f.key),
    consent: consent ?? null,
    answeredWithoutConsent: answered.some((f) => !consent?.categories.includes(f.specialCategory!.category)),
  };
}

/** For `markSubmitted` and the filing view: travelers of a filing whose special-category answers have no consent. */
export async function specialConsentGaps(ctx: Ctx, config: OfferedCountry | undefined, order: OrderRow, apps: readonly ApplicationRow[]): Promise<string[]> {
  if (!config || specialCategoryFields(config).length === 0 || apps.length === 0) return [];
  const key = await dataKey(ctx, order);
  const byApp = await consentsByApplication(ctx, apps.map((a) => a.id));
  const gaps: string[] = [];
  for (const a of apps) if (statusOf(config, await readAnswers(ctx, order, a, key), byApp.get(a.id)).answeredWithoutConsent) gaps.push(a.id);
  return gaps;
}

const SHA256 = /^[0-9a-f]{64}$/;

/**
 * Record that the traveler agreed, for one traveler of their order, that we collect the special-category
 * answers the destination's form asks (Tal's decision A). The app shows the notice from @evisa/legal and
 * passes its version and the SHA-256 of the exact text shown; nothing else is stored, never a value.
 * Covers every special-category of the config unless `categories` names a subset. Idempotent per
 * (traveler, notice version). Allowed while the order is not purged (before payment, and after it for an
 * info request). Actor: the traveler who owns the order.
 * Refusals: traveler_required, not_found, order_purged, no_special_category (the config asks none),
 * invalid_input (noticeVersion, noticeSha256, categories).
 */
export function recordSpecialCategoryConsent(db: Db, actor: Actor, input: {
  applicationId: string; noticeVersion: number; noticeSha256: string; locale?: 'en' | 'he'; categories?: SpecialCategory[];
}): Promise<SpecialCategoryConsentView> {
  return inTx(db, async (ctx) => {
    const { app, order } = await loadApplication(ctx, input.applicationId);
    requireOwner(actor, order);
    if (order.purgedAt) refuse('order_purged');
    const config = configFor(ctx, order);
    const all = categoriesOf(specialCategoryFields(config));
    if (all.length === 0) refuse('no_special_category', { countryCode: config.code });
    if (!Number.isInteger(input.noticeVersion) || input.noticeVersion < 1) refuse('invalid_input', { field: 'noticeVersion' });
    if (typeof input.noticeSha256 !== 'string' || !SHA256.test(input.noticeSha256)) refuse('invalid_input', { field: 'noticeSha256' });
    const categories = input.categories ?? all;
    if (!Array.isArray(categories) || categories.length === 0 || categories.some((c) => !all.includes(c))) refuse('invalid_input', { field: 'categories' });
    const locale = input.locale === 'he' ? 'he' : 'en';
    await ctx.tx.insert(consents).values({
      orderId: order.id, userId: actor.id, countryCode: config.code, declarationKey: SPECIAL_CATEGORY_CONSENT_KEY, version: input.noticeVersion,
      textSha256: input.noticeSha256, locale, acceptedAt: ctx.now, kind: 'special_category', applicationId: app.id, categories: [...new Set(categories)].sort(),
    }).onConflictDoNothing();
    await logActivity(ctx, actor, { action: 'consent.special_category', orderId: order.id, applicationId: app.id, fields: [...categories].sort(), meta: { noticeVersion: input.noticeVersion } });
    return (await consentsByApplication(ctx, [app.id])).get(app.id)!;
  });
}

/**
 * The special-category state of every traveler of the owner's order: what the config asks, whether a
 * consent was recorded (when, which notice). No values. Refusals: traveler_required, not_found.
 */
export function getSpecialCategoryConsents(db: Db, actor: Actor, input: { orderId: string }): Promise<{
  categories: SpecialCategory[]; keys: string[]; travelers: Array<{ applicationId: string; consent: SpecialCategoryConsentView | null }>;
}> {
  return inTx(db, async (ctx) => {
    const order = await loadOrder(ctx, { orderId: input.orderId }, false);
    requireOwner(actor, order);
    const config = configFor(ctx, order);
    const fields = specialCategoryFields(config);
    const apps = await orderApplications(ctx, order.id);
    const byApp = await consentsByApplication(ctx, apps.map((a) => a.id));
    return { categories: categoriesOf(fields), keys: fields.map((f) => f.key), travelers: apps.map((a) => ({ applicationId: a.id, consent: byApp.get(a.id) ?? null })) };
  });
}
