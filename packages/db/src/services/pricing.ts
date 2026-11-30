/**
 * Service-fee pricing platform (docs/squads/pricing/DESIGN.md).
 *
 * Per country, an admin saves a service-fee rule (base + modifiers) in the back office. Every save inserts a
 * new version (insert-only table); the newest version is the active rule. Until a first save, the country
 * config's `fees.service` is the rule (a placeholder). A frozen price (`price_snapshots` + `order_lines`)
 * records the rule version it used and never changes, so a new rule never alters an order already priced
 * or paid. The government fee is never priced here (ground rule 2).
 */
import { desc, eq, inArray, sql } from 'drizzle-orm';
import { offersUrgent, serviceRuleFromConfig, validateServiceRule, type Actor, type PriceModifier, type ServiceRule } from '@evisa/core';
import type { Db } from '../client';
import { refuse } from '../errors';
import { orderPriceOptions, servicePriceRules, staff } from '../schema';
import { configFor, inTx, loadOrder, logActivity, requireOwner, requireStaff, type Ctx, type OrderRow } from './internal';

/**
 * How recent the admin's second factor must be to save a rule: the back office's step-up window (the same
 * 15 minutes as the Live/Draft switch). The app checks it first and shows the step-up form; this repeats it.
 */
export const PRICING_STEP_UP_MAX_AGE_MS = 15 * 60 * 1000;

const CODE = /^[A-Z]{2}$/;
/** pg_advisory_xact_lock on a stable key per country. */
const sqlLock = (code: string) => sql`SELECT pg_advisory_xact_lock(hashtext(${`pricing:${code}`}))`;
const needCode = (raw: unknown): string => {
  const code = String(raw ?? '').toUpperCase();
  return CODE.test(code) ? code : refuse('invalid_input', { field: 'countryCode' });
};

type RuleRow = typeof servicePriceRules.$inferSelect;

const fromRow = (r: RuleRow): ServiceRule => ({
  baseMinor: r.baseMinor, per: r.per, modifiers: r.modifiers, currency: 'ILS', source: 'admin', placeholder: false, ruleId: r.id, version: r.version,
});

async function latestRow(ctx: Ctx, code: string): Promise<RuleRow | undefined> {
  const [row] = await ctx.tx.select().from(servicePriceRules).where(eq(servicePriceRules.countryCode, code)).orderBy(desc(servicePriceRules.version)).limit(1);
  return row;
}

/** The rule that prices a country's service fee now: the newest saved version, else the config fallback. */
export async function activeServiceRule(ctx: Ctx, code: string): Promise<ServiceRule> {
  const row = await latestRow(ctx, code);
  return row ? fromRow(row) : serviceRuleFromConfig(configFor(ctx, code));
}

/** The order's urgent choice (false when never set). */
export async function orderUrgent(ctx: Ctx, orderId: string): Promise<boolean> {
  const [row] = await ctx.tx.select().from(orderPriceOptions).where(eq(orderPriceOptions.orderId, orderId));
  return row?.urgent ?? false;
}

export interface ServicePricingView {
  countryCode: string;
  rule: ServiceRule;
  /** The rule lets travelers choose urgent filing. */
  urgentOffered: boolean;
}

/**
 * The active service rule of one or more countries: public prices, no personal data. Any actor (the site
 * calls it with the system actor for its marketing pages). Countries that are not offered are left out.
 * Refusals: invalid_input (`countryCode`).
 */
export function getServicePricing(db: Db, _actor: Actor, input: { countryCodes: string[] }): Promise<ServicePricingView[]> {
  return inTx(db, async (ctx) => {
    const codes = [...new Set((input.countryCodes ?? []).map(needCode))];
    const out: ServicePricingView[] = [];
    for (const code of codes) {
      const c = ctx.deps.countries(code);
      if (!c || c.availability !== 'offered') continue;
      const rule = await activeServiceRule(ctx, code);
      out.push({ countryCode: code, rule, urgentOffered: offersUrgent(rule) });
    }
    return out;
  });
}

export interface ServiceRuleVersionView {
  ruleId: string;
  version: number;
  baseMinor: number;
  per: 'traveler' | 'order';
  modifiers: PriceModifier[];
  note: string | null;
  createdAt: Date;
  createdBy: { staffId: string; displayName: string | null };
}
export interface PricingDetail extends ServicePricingView {
  /** The config file's `fees.service`, the fallback while no version exists. */
  configDefault: ServiceRule;
  /** Every saved version, newest first. */
  history: ServiceRuleVersionView[];
  /** Version an edit must name as `expectedVersion` (0 = no version yet). */
  currentVersion: number;
}

/**
 * The pricing page of one country: active rule, config default and version history (who and when).
 * Staff (agents may read). Refusals: staff_required, mfa_required, invalid_input, country_not_offered.
 */
export function getPricingDetail(db: Db, actor: Actor, input: { countryCode: string }): Promise<PricingDetail> {
  return inTx(db, async (ctx) => {
    await requireStaff(ctx, actor);
    const code = needCode(input.countryCode);
    const config = configFor(ctx, code);
    const rows = await ctx.tx.select({ r: servicePriceRules, name: staff.displayName }).from(servicePriceRules)
      .leftJoin(staff, eq(staff.id, servicePriceRules.createdBy)).where(eq(servicePriceRules.countryCode, code)).orderBy(desc(servicePriceRules.version));
    const rule = rows[0] ? fromRow(rows[0].r) : serviceRuleFromConfig(config);
    return {
      countryCode: code, rule, urgentOffered: offersUrgent(rule), configDefault: serviceRuleFromConfig(config), currentVersion: rows[0]?.r.version ?? 0,
      history: rows.map(({ r, name }) => ({
        ruleId: r.id, version: r.version, baseMinor: r.baseMinor, per: r.per, modifiers: r.modifiers, note: r.note, createdAt: r.createdAt,
        createdBy: { staffId: r.createdBy, displayName: name },
      })),
    };
  });
}

/**
 * The active rule of several countries with its version and save time, for the pricing list. Staff.
 * Refusals: staff_required, mfa_required, invalid_input.
 */
export function listPricing(db: Db, actor: Actor, input: { countryCodes: string[] }): Promise<Array<ServicePricingView & { savedAt: Date | null }>> {
  return inTx(db, async (ctx) => {
    await requireStaff(ctx, actor);
    const codes = [...new Set((input.countryCodes ?? []).map(needCode))];
    const rows = codes.length ? await ctx.tx.select().from(servicePriceRules).where(inArray(servicePriceRules.countryCode, codes)).orderBy(desc(servicePriceRules.version)) : [];
    const out: Array<ServicePricingView & { savedAt: Date | null }> = [];
    for (const code of codes) {
      const c = ctx.deps.countries(code);
      if (!c || c.availability !== 'offered') continue;
      const row = rows.find((r) => r.countryCode === code);
      const rule = row ? fromRow(row) : serviceRuleFromConfig(c);
      out.push({ countryCode: code, rule, urgentOffered: offersUrgent(rule), savedAt: row?.createdAt ?? null });
    }
    return out;
  });
}

export interface SaveServiceRuleInput {
  countryCode: string;
  /** The version the admin edited (`PricingDetail.currentVersion`; 0 when none). A newer save refuses. */
  expectedVersion: number;
  baseMinor: number;
  per: 'traveler' | 'order';
  modifiers: PriceModifier[];
  /** Optional reason for the change (no personal data). */
  note?: string | null;
}

/**
 * Save a new version of a country's service-fee rule. Admin only, with a second factor no older than
 * `PRICING_STEP_UP_MAX_AGE_MS` (step-up). The rule is checked by `validateServiceRule` (integers, bounded
 * percents, signs, no total below zero). Writes `pricing.rule_saved` to activity_log. Orders already priced
 * keep their frozen price; unpaid drafts are quoted with the new rule from now on.
 * Refusals: staff_required, admin_required, mfa_required ({ reason: 'step_up' }), invalid_input
 * ({ issues } from the validator, or `field`), country_not_offered, version_conflict ({ currentVersion }).
 */
export function saveServiceRule(db: Db, actor: Actor, input: SaveServiceRuleInput): Promise<{ ruleId: string; version: number; rule: ServiceRule }> {
  return inTx(db, async (ctx) => {
    const admin = await requireStaff(ctx, actor, 'admin');
    const at = actor.mfaVerifiedAt;
    if (!(at instanceof Date) || ctx.now.getTime() - at.getTime() > PRICING_STEP_UP_MAX_AGE_MS) refuse('mfa_required', { reason: 'step_up', maxAgeMs: PRICING_STEP_UP_MAX_AGE_MS });
    const code = needCode(input.countryCode);
    configFor(ctx, code);
    const checked = validateServiceRule({ baseMinor: input.baseMinor, per: input.per, modifiers: input.modifiers });
    if (!checked.ok) return refuse('invalid_input', { issues: checked.issues });
    const note = input.note == null ? null : String(input.note).trim().slice(0, 500) || null;
    if (note && /[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/.test(note)) refuse('invalid_input', { field: 'note' });
    // One save at a time per country; the unique (country, version) backs this up.
    await ctx.tx.execute(sqlLock(code));
    const prev = await latestRow(ctx, code);
    const currentVersion = prev?.version ?? 0;
    if (!Number.isInteger(input.expectedVersion) || input.expectedVersion !== currentVersion) refuse('version_conflict', { currentVersion });
    const [row] = await ctx.tx.insert(servicePriceRules).values({
      countryCode: code, version: currentVersion + 1, currency: 'ILS', baseMinor: checked.rule.baseMinor, per: checked.rule.per,
      modifiers: checked.rule.modifiers, note, createdBy: admin.id, createdAt: ctx.now,
    }).returning();
    const before = prev ? fromRow(prev) : serviceRuleFromConfig(configFor(ctx, code));
    const changed = (['baseMinor', 'per', 'modifiers'] as const).filter((k) => JSON.stringify(before[k]) !== JSON.stringify(checked.rule[k]));
    await logActivity(ctx, actor, {
      action: 'pricing.rule_saved', fields: changed,
      meta: { countryCode: code, ruleId: row!.id, version: row!.version, previousVersion: currentVersion, baseMinor: row!.baseMinor, per: row!.per, modifiers: row!.modifiers.map((m) => m.kind) },
    });
    return { ruleId: row!.id, version: row!.version, rule: fromRow(row!) };
  });
}

/**
 * The traveler opts in or out of urgent filing on an unpaid order. Opting in needs the country's active rule
 * to have an urgent modifier. Any frozen, unpaid price stays until the pay step prices again (which refuses
 * `price_changed` when the total moved). Owner only.
 * Refusals: not_found, order_paid, order_purged, invalid_input ({ field: 'urgent', reason: 'not_offered' }).
 */
export function setOrderUrgent(db: Db, actor: Actor, input: { orderId: string; urgent: boolean }): Promise<{ urgent: boolean }> {
  return inTx(db, async (ctx) => {
    const order: OrderRow = await loadOrder(ctx, { orderId: input.orderId });
    requireOwner(actor, order);
    if (order.purgedAt) refuse('order_purged');
    if (order.paidAt) refuse('order_paid');
    if (typeof input.urgent !== 'boolean') refuse('invalid_input', { field: 'urgent' });
    if (input.urgent && !offersUrgent(await activeServiceRule(ctx, order.countryCode))) refuse('invalid_input', { field: 'urgent', reason: 'not_offered' });
    if ((await orderUrgent(ctx, order.id)) === input.urgent) return { urgent: input.urgent };
    await ctx.tx.insert(orderPriceOptions).values({ orderId: order.id, urgent: input.urgent, updatedAt: ctx.now })
      .onConflictDoUpdate({ target: orderPriceOptions.orderId, set: { urgent: input.urgent, updatedAt: ctx.now } });
    await logActivity(ctx, actor, { action: 'order.urgent_set', orderId: order.id, fields: ['urgent'], meta: { urgent: input.urgent } });
    return { urgent: input.urgent };
  });
}

/** Read the urgent choice of the traveler's own order, and whether the country offers it now. Owner only. */
export function getOrderPricingChoices(db: Db, actor: Actor, input: { orderId: string }): Promise<{ urgent: boolean; urgentOffered: boolean }> {
  return inTx(db, async (ctx) => {
    const order = await loadOrder(ctx, { orderId: input.orderId }, false);
    requireOwner(actor, order);
    const offered = offersUrgent(await activeServiceRule(ctx, order.countryCode));
    return { urgent: offered && (await orderUrgent(ctx, order.id)), urgentOffered: offered };
  });
}
