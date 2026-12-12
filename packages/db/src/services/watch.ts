/**
 * Status watching (plan, "Status watching"; Tal 2026-12-05): after a request is filed, a scheduled job reads the
 * agency mailbox and applies each government email to its filing, so nobody has to look at the portal.
 *
 * The job (apps/backoffice/lib/status-watcher) reads and classifies the mail; this file is what it may do in
 * the database, as the system actor `mailbox-watcher`:
 *   - `listWatchedFilings`: filed requests still waiting for the government, with their references;
 *   - `applyGovernmentEmail`: one message, once ever (its Message-ID is stored): in process, a correction,
 *     a decision, or an email nobody could match. It never guesses: what it cannot apply becomes a
 *     "needs attention" task for a person;
 *   - `raiseNoNewsAlarms`: a filed request with no news after the government's stated processing time.
 * Nothing here stores a subject, a body, a link or a code: only the Message-ID, the sender and what was done.
 */
import { and, desc, eq, inArray, isNotNull, sql } from 'drizzle-orm';
import { POLICY, WITH_GOVERNMENT_STATUSES, zonedDate, type Actor, type ApplicationStatus } from '@evisa/core';
import type { GovernmentProcessing } from '@evisa/countries';
import type { Db } from '../client';
import { refuse } from '../errors';
import { applications, filings, mailboxEvents, orders, GOVERNMENT_EMAIL_KINDS, type GovernmentEmailKind } from '../schema';
import { raiseAttentionIn, settleAttentionIn } from './attention';
import { recordDecision } from './backoffice';
import { enqueue, inTx, logActivity, needUuid, requireStaff, type Ctx } from './internal';
import { applyTransition } from './transition';

export { GOVERNMENT_EMAIL_KINDS, type GovernmentEmailKind };

/** The system actor of the scheduled mailbox watcher. */
export const WATCHER_ID = 'mailbox-watcher';
export const WATCHER_ACTOR: Actor = { kind: 'system', id: WATCHER_ID };
const isWatcher = (actor: Actor): boolean => actor.kind === 'system' && actor.id === WATCHER_ID;
async function requireWatcherOrStaff(ctx: Ctx, actor: Actor): Promise<void> {
  if (!isWatcher(actor)) await requireStaff(ctx, actor);
}

export interface WatchedFiling {
  filingId: string; orderId: string; orderNo: string; countryCode: string; productCode: string;
  /** The government reference the portal's emails name. */
  reference: string;
  submittedAt: Date;
  /** Travelers of the filing still waiting for the government, with their status. */
  waiting: Array<{ applicationId: string; status: ApplicationStatus }>;
  /** Every traveler of the filing in the order they were entered on the portal (the applicant, then each beneficiary). */
  travelers: string[];
  /** The filing time, or the time of the last government email applied to it. */
  lastNewsAt: Date;
  governmentProcessing: GovernmentProcessing | null;
}

async function watched(ctx: Ctx): Promise<WatchedFiling[]> {
  const rows = await ctx.tx.select({ f: filings, o: orders }).from(filings).innerJoin(orders, eq(orders.id, filings.orderId))
    .where(and(isNotNull(filings.submittedAt), isNotNull(filings.govReference),
      sql`EXISTS (SELECT 1 FROM ${applications} WHERE ${applications.filingId} = ${filings.id} AND ${applications.status} IN ('submitted', 'in_process'))`))
    .orderBy(filings.submittedAt);
  if (rows.length === 0) return [];
  const ids = rows.map((r) => r.f.id);
  const apps = await ctx.tx.select({ id: applications.id, filingId: applications.filingId, status: applications.status }).from(applications).where(inArray(applications.filingId, ids)).orderBy(applications.position);
  const news = await ctx.tx.select({ filingId: mailboxEvents.filingId, at: sql<Date>`max(${mailboxEvents.receivedAt})` }).from(mailboxEvents).where(inArray(mailboxEvents.filingId, ids)).groupBy(mailboxEvents.filingId);
  return rows.map(({ f, o }) => {
    const last = news.find((n) => n.filingId === f.id)?.at;
    const lastNews = last ? new Date(last) : null;
    const find = (c: ReturnType<Ctx['deps']['countries']>) => (c?.availability === 'offered' ? c.products.find((p) => p.code === o.productCode)?.governmentProcessing : undefined);
    return {
      filingId: f.id, orderId: o.id, orderNo: o.publicNo, countryCode: o.countryCode, productCode: o.productCode, reference: f.govReference!, submittedAt: f.submittedAt!,
      waiting: apps.filter((a) => a.filingId === f.id && WITH_GOVERNMENT_STATUSES.includes(a.status)).map((a) => ({ applicationId: a.id, status: a.status })),
      travelers: apps.filter((a) => a.filingId === f.id).map((a) => a.id),
      lastNewsAt: lastNews && lastNews > f.submittedAt! ? lastNews : f.submittedAt!,
      governmentProcessing: (o.configVersion != null ? find(ctx.deps.countries(o.countryCode, o.configVersion)) : undefined) ?? find(ctx.deps.countries(o.countryCode)) ?? null,
    };
  });
}

/**
 * Filed requests still waiting for the government (submitted or in process), oldest first. The watcher or staff.
 * Holds references and ids, no names. Refusals: staff_required, mfa_required.
 */
export function listWatchedFilings(db: Db, actor: Actor, _input: Record<string, never> = {}): Promise<WatchedFiling[]> {
  return inTx(db, async (ctx) => {
    await requireWatcherOrStaff(ctx, actor);
    return watched(ctx);
  });
}

/** Message-IDs already handled, out of `messageIds` (so the job reads no message twice). */
export function handledMessages(db: Db, actor: Actor, input: { messageIds: string[] }): Promise<string[]> {
  return inTx(db, async (ctx) => {
    await requireWatcherOrStaff(ctx, actor);
    const ids = [...new Set(input.messageIds)].filter((m) => typeof m === 'string' && m.length > 0 && m.length <= 900).slice(0, 2000);
    if (ids.length === 0) return [];
    return (await ctx.tx.select({ id: mailboxEvents.messageId }).from(mailboxEvents).where(inArray(mailboxEvents.messageId, ids))).map((r) => r.id);
  });
}

export interface GovernmentEmailInput {
  /** The Message-ID header: the basis of whatever changes, and what makes the call idempotent. */
  messageId: string;
  receivedAt: Date;
  /** The sender's address (already checked by the job against the portal's own senders). */
  sender: string;
  countryCode?: string | null;
  /** What the email says, by the portal's own patterns; `unrecognised` when no pattern fits. */
  kind: GovernmentEmailKind | 'unrecognised';
  /** The filing whose reference the email names; null when it names none we know. */
  filingId: string | null;
  /** `approved` only: the visa file attached to the email (a PDF or an image), stored exactly as received. */
  file?: { bytes: Uint8Array; mime: string } | null;
  /**
   * `approved` with a file, for a filing with several travelers: the traveler this email is for, when the portal's
   * own numbering says so (Morocco: the reference's suffix follows the order the beneficiaries were added).
   * Must be a traveler of the filing still waiting; otherwise the email goes to a person.
   */
  applicationId?: string | null;
}

export type GovernmentEmailOutcome =
  /** Stored as news; no status changed (a receipt, or a status the request already has). */
  | 'noted'
  | 'in_process'
  | 'approved'
  /** A person must look: see the "needs attention" task. */
  | 'needs_attention';

const clean = (s: string, max: number) => s.replace(/[\u0000-\u001f\u007f]/g, ' ').trim().slice(0, max);

/**
 * Apply one government email, once ever.
 *   received     noted (the request is already Submitted)
 *   in_process   every traveler of the filing still Submitted goes to In process (My trips shows it)
 *   correction   "needs attention": a worker reads what is asked and sends the customer a fix request
 *   approved     with the visa file attached and one traveler waiting: the decision is recorded, the file is
 *                stored unchanged and the customer gets the download link. Otherwise "needs attention"
 *   rejected     "needs attention": a worker records the refusal with the government's message
 *   unrecognised / no filing   "needs attention". The job never guesses.
 * The watcher or staff. Returns `already: true` (and what was done then) for a message handled before.
 * Refusals: staff_required, mfa_required, invalid_input, not_found.
 */
export async function applyGovernmentEmail(db: Db, actor: Actor, input: GovernmentEmailInput): Promise<{ outcome: GovernmentEmailOutcome; already: boolean }> {
  const messageId = clean(input.messageId ?? '', 900);
  const sender = clean(input.sender ?? '', 320).toLowerCase();
  const basis = `mailbox:${messageId}`;
  const precheck = await inTx(db, async (ctx) => {
    await requireWatcherOrStaff(ctx, actor);
    if (!messageId) refuse('invalid_input', { field: 'messageId' });
    if (!(input.receivedAt instanceof Date) || Number.isNaN(input.receivedAt.getTime())) refuse('invalid_input', { field: 'receivedAt' });
    if (input.kind !== 'unrecognised' && !GOVERNMENT_EMAIL_KINDS.includes(input.kind)) refuse('invalid_input', { field: 'kind' });
    const [seen] = await ctx.tx.select().from(mailboxEvents).where(eq(mailboxEvents.messageId, messageId));
    if (seen) return { seen: seen.outcome as GovernmentEmailOutcome };
    if (!input.filingId || input.kind !== 'approved' || !input.file) return {};
    // An approval with its file: the decision is recorded when exactly one traveler of the filing is waiting
    // (a family's files cannot be told apart by the job).
    const filing = (await watched(ctx)).find((f) => f.filingId === input.filingId);
    if (!filing) return {};
    if (input.applicationId) return filing.waiting.some((w) => w.applicationId === input.applicationId) ? { decide: { applicationId: input.applicationId, reference: filing.reference } } : {};
    return filing.waiting.length === 1 ? { decide: { applicationId: filing.waiting[0]!.applicationId, reference: filing.reference } } : {};
  });
  if (precheck.seen) return { outcome: precheck.seen, already: true };

  if (precheck.decide) {
    const tz = POLICY.workWeek.timeZone;
    const recorded = await recordDecision(db, WATCHER_ACTOR, {
      applicationId: precheck.decide.applicationId, outcome: 'approved', govReference: precheck.decide.reference,
      decisionDate: zonedDate(input.receivedAt > new Date(db.deps.now().getTime()) ? db.deps.now() : input.receivedAt, tz), file: input.file!, basis,
      email: { messageId, receivedAt: input.receivedAt, sender, countryCode: input.countryCode ?? null, filingId: input.filingId! },
    }).then(() => true, () => false);
    if (recorded) return { outcome: 'approved', already: false };
    // The file could not be the decision (not a PDF or an image, for example): a person records it.
  }

  return inTx(db, async (ctx) => {
    const [seen] = await ctx.tx.select().from(mailboxEvents).where(eq(mailboxEvents.messageId, messageId));
    if (seen) return { outcome: seen.outcome as GovernmentEmailOutcome, already: true };
    let outcome: GovernmentEmailOutcome = 'noted';
    let kind: GovernmentEmailInput['kind'] | 'unmatched' = input.kind;
    const [row] = input.filingId ? await ctx.tx.select({ f: filings, o: orders }).from(filings).innerJoin(orders, eq(orders.id, filings.orderId)).where(eq(filings.id, needUuid(input.filingId, 'filingId'))).for('update') : [];
    if (!row || !row.f.submittedAt) {
      kind = 'unmatched';
      outcome = 'needs_attention';
      await raiseAttentionIn(ctx, actor, { kind: 'email_unmatched', countryCode: input.countryCode ?? null, basis, detail: `An email from ${sender || 'a portal sender'} matches no filed request. Read it in the agency mailbox.` });
    } else {
      const { f: filing, o: order } = row;
      const apps = await ctx.tx.select().from(applications).where(eq(applications.filingId, filing.id)).orderBy(applications.position).for('update');
      const flag = (k: 'government_correction' | 'decision_email' | 'email_unrecognised', detail: string) => {
        outcome = 'needs_attention';
        return raiseAttentionIn(ctx, actor, { kind: k, orderId: order.id, filingId: filing.id, basis, detail });
      };
      switch (input.kind) {
        case 'received':
          break;
        case 'in_process': {
          const waiting = apps.filter((a) => a.status === 'submitted');
          for (const a of waiting) {
            await applyTransition(ctx, actor, order, a, 'acknowledge', { basis });
            
          }
          if (waiting.length) {
            outcome = 'in_process';
            await logActivity(ctx, actor, { action: 'filing.in_process', orderId: order.id, filingId: filing.id, meta: { applications: waiting.length, basis: basis.slice(0, 300) } });
          }
          break;
        }
        case 'correction':
          await flag('government_correction', 'The government asked for a correction or more information. Read its email in the agency mailbox and send the customer a fix request for what it asks.');
          break;
        case 'approved':
          await flag('decision_email', 'An approval email arrived. Download the visa from the email or the portal and record the decision.');
          break;
        case 'rejected':
          await flag('decision_email', 'A refusal email arrived. Record the decision with the government\'s message.');
          break;
        default:
          await flag('email_unrecognised', `An email from ${sender || 'the portal'} names this request but fits no known kind. Read it in the agency mailbox.`);
      }
      // Any news from the government ends a "no news" alarm.
      if (input.kind !== 'unrecognised') await settleAttentionIn(ctx, actor, { filingId: filing.id }, ['no_news'], 'An email from the government arrived.');
      await logActivity(ctx, actor, { action: 'mailbox.government_email', orderId: order.id, filingId: filing.id, meta: { kind: input.kind, outcome, basis: basis.slice(0, 300) } });
    }
    await ctx.tx.insert(mailboxEvents).values({
      messageId, receivedAt: input.receivedAt, sender, countryCode: input.countryCode ?? row?.o.countryCode ?? null, kind, filingId: row?.f.submittedAt ? row.f.id : null, outcome, handledAt: ctx.now,
    });
    return { outcome, already: false };
  });
}

const HOUR = 3600_000;
/** How long the government says it takes, in clock time, generously (working time is stretched to a week). */
export function processingMs(p: GovernmentProcessing | null): number {
  if (!p) return 7 * 24 * HOUR;
  switch (p.unit) {
    case 'hours': return p.amount * HOUR;
    case 'workingHours': return p.amount * 3 * HOUR;
    case 'days': return p.amount * 24 * HOUR;
    case 'workingDays': return Math.ceil((p.amount * 7) / 5) * 24 * HOUR;
  }
}

/**
 * Raise a "no news" task for every filed request that heard nothing from the government for longer than its
 * stated processing time (Morocco: 72 hours standard, 24 hours express; a week where none is stated), plus
 * `graceHours` (default 2). One open task per filing. The watcher or staff. Returns the filings flagged now.
 */
export function raiseNoNewsAlarms(db: Db, actor: Actor, input: { graceHours?: number } = {}): Promise<{ filingIds: string[] }> {
  return inTx(db, async (ctx) => {
    await requireWatcherOrStaff(ctx, actor);
    const grace = Math.max(0, input.graceHours ?? 2) * HOUR;
    const out: string[] = [];
    for (const f of await watched(ctx)) {
      if (ctx.now.getTime() - f.lastNewsAt.getTime() <= processingMs(f.governmentProcessing) + grace) continue;
      const raised = await raiseAttentionIn(ctx, actor, {
        kind: 'no_news', orderId: f.orderId, filingId: f.filingId, countryCode: f.countryCode,
        detail: 'No news from the government after its stated processing time. Check the request on the portal\'s status page.',
      });
      if (raised) out.push(f.filingId);
    }
    return { filingIds: out };
  });
}

/** The government emails applied to one filing, newest first (kinds and times only). Staff. */
export function listGovernmentEmails(db: Db, actor: Actor, input: { filingId: string }): Promise<Array<{ messageId: string; receivedAt: Date; kind: string; outcome: string }>> {
  return inTx(db, async (ctx) => {
    await requireStaff(ctx, actor);
    const rows = await ctx.tx.select().from(mailboxEvents).where(eq(mailboxEvents.filingId, needUuid(input.filingId, 'filingId'))).orderBy(desc(mailboxEvents.receivedAt)).limit(50);
    return rows.map((r) => ({ messageId: r.messageId, receivedAt: r.receivedAt, kind: r.kind, outcome: r.outcome }));
  });
}
