/**
 * The outbox worker for the order emails. The service layer only enqueues; this claims, sends and completes.
 * It reads ids, amounts, dates and the payer email with system-side queries. It never decrypts answers and
 * never reads a name or a passport field, so nothing of that kind can reach an email.
 *
 * Runs after the payment webhook and from POST /api/jobs/outbox (for a scheduler).
 */
import 'server-only';
import { SYSTEM_ACTOR } from '@evisa/core';
import { hebrewFor } from '@evisa/countries';
import { claimOutbox, completeOutbox, logEmail, type OutboxEvent } from '@evisa/db';
import { isEmailSafeGovernmentReference, type EmailPayload } from '@evisa/emails';
import { countries, db } from './data';
import { absoluteUrl } from './env';
import { sendEmail } from './mail';
import { asLocale, DEFAULT_LOCALE, type Locale } from '@/i18n/locale';
import { messagesFor } from '@/messages';

const TOPICS = ['order.paid', 'info.requested', 'filing.submitted', 'decision.recorded'];
const TIME_ZONE = 'Asia/Jerusalem';

interface OrderRow { id: string; public_no: string; email: string; country_code: string; paid_on: string | null; file_by: string | null; locale: string }
type OrderEmailKind = 'payment_received' | 'action_needed' | 'filed' | 'decision_ready';
type Prepared = { [K in OrderEmailKind]: { kind: K; payload: EmailPayload<K> } }[OrderEmailKind];

/** The language the traveler last used the site in. */
function localeOf(order: OrderRow): Locale {
  return asLocale(order.locale) ?? DEFAULT_LOCALE;
}

function signInTo(path: string): string {
  return absoluteUrl(`/sign-in?next=${encodeURIComponent(path)}`);
}

async function orderRow(orderId: string): Promise<OrderRow | undefined> {
  const { rows } = await db().pool.query<OrderRow>(
    `SELECT id, public_no, email, country_code, locale,
            to_char(paid_at AT TIME ZONE $2, 'YYYY-MM-DD') AS paid_on,
            to_char(filing_deadline_at AT TIME ZONE $2, 'YYYY-MM-DD') AS file_by
       FROM orders WHERE id = $1`,
    [orderId, TIME_ZONE],
  );
  return rows[0];
}

async function paymentReceived(order: OrderRow, destinationName: string, event: OutboxEvent): Promise<Prepared | undefined> {
  const snapshotId = typeof event.payload.priceSnapshotId === 'string' ? event.payload.priceSnapshotId : null;
  if (!snapshotId || !order.paid_on) return undefined;
  const pool = db().pool;
  const lines = await pool.query<{ position: number; kind: string; amount_minor: string; original_amount_minor: string; original_currency: string }>(
    `SELECT a.position, l.kind, l.amount_minor, l.original_amount_minor, l.original_currency
       FROM order_lines l JOIN applications a ON a.id = l.application_id
      WHERE l.order_id = $1 AND l.price_snapshot_id = $2 ORDER BY a.position`,
    [order.id, snapshotId],
  );
  const snapshot = await pool.query<{ fx: { from: string; to: string; rate: string | number; asOf: string }[] }>('SELECT fx FROM price_snapshots WHERE id = $1', [snapshotId]);
  const fx = snapshot.rows[0]?.fx ?? [];
  const government = [];
  const service = [];
  for (const line of lines.rows) {
    const travelerNo = line.position + 1;
    const amountMinor = Number(line.amount_minor);
    if (line.kind === 'service_fee') {
      service.push({ travelerNo, amountMinor });
      continue;
    }
    const rate = fx.find((r) => r.from === line.original_currency && r.to === 'ILS');
    const fxRate = rate ? String(rate.rate) : '';
    const fxDate = rate ? String(rate.asOf).slice(0, 10) : '';
    const showOriginal = line.original_currency !== 'ILS' && /^\d{1,9}(\.\d{1,6})?$/.test(fxRate) && /^\d{4}-\d{2}-\d{2}$/.test(fxDate);
    government.push({
      travelerNo,
      amountMinor,
      ...(showOriginal ? { original: { amountMinor: Number(line.original_amount_minor), currency: line.original_currency, fxRate, fxDate } } : {}),
    });
  }
  if (!government.length || !service.length) return undefined;
  return {
    kind: 'payment_received',
    payload: {
      orderPublicNo: order.public_no,
      destinationName,
      currency: 'ILS',
      governmentFeeLines: government,
      serviceFeeLines: service,
      paidOn: order.paid_on,
      orderUrl: signInTo(`/trips#${order.public_no}`),
      ...(order.file_by ? { fileByDate: order.file_by } : {}),
    },
  };
}

async function actionNeeded(order: OrderRow, destinationName: string, event: OutboxEvent): Promise<Prepared | undefined> {
  const { applicationId, infoRequestId } = event.payload as { applicationId?: string; infoRequestId?: string };
  const labels = Array.isArray(event.payload.labels) ? event.payload.labels.filter((l): l is string => typeof l === 'string') : [];
  if (!applicationId || !infoRequestId || !labels.length) return undefined;
  const { rows } = await db().pool.query<{ position: number }>('SELECT position FROM applications WHERE id = $1 AND order_id = $2', [applicationId, order.id]);
  if (!rows[0]) return undefined;
  return {
    kind: 'action_needed',
    payload: {
      orderPublicNo: order.public_no,
      destinationName,
      // The event carries the config's English labels.
      items: labels.map((label) => ({ travelerNo: rows[0]!.position + 1, fieldLabel: (localeOf(order) === 'he' ? hebrewFor(label) : undefined) ?? label })),
      fixUrl: signInTo(`/trips/${order.public_no}/fix/${infoRequestId}`),
    },
  };
}

async function filed(order: OrderRow, destinationName: string, event: OutboxEvent): Promise<Prepared | undefined> {
  const filingId = typeof event.payload.filingId === 'string' ? event.payload.filingId : null;
  if (!filingId) return undefined;
  const { rows } = await db().pool.query<{ gov_reference: string | null; filed_on: string | null; travelers: string }>(
    `SELECT f.gov_reference, to_char(f.submitted_at AT TIME ZONE $3, 'YYYY-MM-DD') AS filed_on,
            (SELECT count(*) FROM applications a WHERE a.filing_id = f.id) AS travelers
       FROM filings f WHERE f.id = $1 AND f.order_id = $2`,
    [filingId, order.id, TIME_ZONE],
  );
  const filing = rows[0];
  if (!filing?.filed_on) return undefined;
  // The service layer refuses a reference equal to a passport number on the order (reference_is_passport_number).
  const reference = filing.gov_reference && /^[A-Za-z0-9][A-Za-z0-9./_-]{0,39}$/.test(filing.gov_reference) && isEmailSafeGovernmentReference(filing.gov_reference) ? filing.gov_reference : null;
  return {
    kind: 'filed',
    payload: {
      orderPublicNo: order.public_no,
      destinationName,
      filedOn: filing.filed_on,
      governmentReferences: reference ? [{ reference, checkedNotPassportNumber: true as const }] : [],
      travelerCount: Math.max(1, Number(filing.travelers)),
      orderUrl: signInTo(`/trips#${order.public_no}`),
    },
  };
}

async function prepare(event: OutboxEvent, order: OrderRow, destinationName: string): Promise<Prepared | undefined> {
  switch (event.topic) {
    case 'order.paid':
      return paymentReceived(order, destinationName, event);
    case 'info.requested':
      return actionNeeded(order, destinationName, event);
    case 'filing.submitted':
      return filed(order, destinationName, event);
    case 'decision.recorded':
      // Never the outcome and never a file: a sign-in link only (DESIGN 3.7).
      return { kind: 'decision_ready', payload: { orderPublicNo: order.public_no, destinationName, signInUrl: signInTo(`/trips#${order.public_no}`) } };
    default:
      return undefined;
  }
}

let running: Promise<{ sent: number; failed: number }> | undefined;

/** Claim and send what is waiting. One run at a time per process; other processes are kept apart by SKIP LOCKED. */
export function drainOutbox(limit = 20): Promise<{ sent: number; failed: number }> {
  running ??= run(limit).finally(() => {
    running = undefined;
  });
  return running;
}

async function run(limit: number): Promise<{ sent: number; failed: number }> {
  const actor = SYSTEM_ACTOR('site-outbox');
  const events = await claimOutbox(db(), actor, { limit, topics: TOPICS });
  let sent = 0;
  let failed = 0;
  for (const event of events) {
    try {
      const order = event.orderId ? await orderRow(event.orderId) : undefined;
      const config = order ? countries(order.country_code) : undefined;
      const prepared = order && config ? await prepare(event, order, messagesFor(localeOf(order)).loc(config.content.name)) : undefined;
      if (!order || !prepared) {
        await completeOutbox(db(), actor, { id: event.id, error: 'not_sendable' });
        failed += 1;
        continue;
      }
      const { id } = await sendEmail(localeOf(order), prepared.kind, prepared.payload as never, order.email, order.public_no);
      await logEmail(db(), actor, { orderId: order.id, kind: prepared.kind, toEmail: order.email, outboxId: event.id, status: 'sent', providerMessageId: id });
      await completeOutbox(db(), actor, { id: event.id });
      sent += 1;
    } catch (error) {
      failed += 1;
      // The error name only: a message could quote a payload.
      const code = error instanceof Error ? error.name : 'error';
      console.error('outbox event not sent', event.topic, code);
      await completeOutbox(db(), actor, { id: event.id, error: code }).catch(() => undefined);
    }
  }
  return { sent, failed };
}
