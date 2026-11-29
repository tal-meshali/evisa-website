import { createHash } from 'node:crypto';
import { mkdir, readFile, rename, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import {
  GatewayNotConfiguredError,
  WebhookVerificationError,
  type CreateChargeResult,
  type GatewayDescription,
  type PaymentGateway,
  type WebhookHeaders,
} from './gateway';
import { escapeHtml, formatMinor } from './money';
import {
  DEFAULT_TOLERANCE_SECONDS,
  STUB_SIGNATURE_HEADER,
  bodyToString,
  signWebhook,
  verifyWebhookSignature,
} from './signature';
import {
  isSingleLine,
  parseChargeRequest,
  paymentEventSchema,
  totalMinor,
  type ChargeLine,
  type ChargeRequest,
  type EventLine,
  type PaymentEvent,
} from './types';

export type StubChargeStatus = 'pending' | 'paid' | 'declined' | 'cancelled';
export type StubOutcome = 'pay' | 'decline' | 'cancel';
export const STUB_OUTCOMES = ['pay', 'decline', 'cancel'] as const;

export interface StoredCharge {
  providerRef: string;
  request: ChargeRequest;
  status: StubChargeStatus;
  createdAt: string;
}

/** Where a gateway adapter keeps the charge between `createCharge` and the webhook. */
export interface ChargeStore {
  get(providerRef: string): Promise<StoredCharge | undefined>;
  put(charge: StoredCharge): Promise<void>;
}

export class MemoryChargeStore implements ChargeStore {
  private readonly charges = new Map<string, StoredCharge>();
  async get(providerRef: string) {
    const found = this.charges.get(providerRef);
    return found ? structuredClone(found) : undefined;
  }
  async put(charge: StoredCharge) {
    this.charges.set(charge.providerRef, structuredClone(charge));
  }
}

/**
 * Dev-only store: one JSON file per charge. Use it in the Next.js apps, where route handlers do not
 * reliably share module memory. The files hold the payer email and fee lines, nothing else personal.
 */
export class FileChargeStore implements ChargeStore {
  private static seq = 0;
  constructor(private readonly dir: string) {}
  private path(providerRef: string) {
    if (!/^[A-Za-z0-9_-]+$/.test(providerRef)) throw new StubChargeError('unknown_charge', 'invalid provider reference');
    return join(this.dir, `${providerRef}.json`);
  }
  async get(providerRef: string) {
    try {
      return JSON.parse(await readFile(this.path(providerRef), 'utf8')) as StoredCharge;
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code === 'ENOENT') return undefined;
      throw error;
    }
  }
  async put(charge: StoredCharge) {
    await mkdir(this.dir, { recursive: true });
    const target = this.path(charge.providerRef);
    // Write beside the target and rename, so a reader never sees a half-written file.
    const temp = `${target}.${process.pid}.${(FileChargeStore.seq += 1)}.tmp`;
    await writeFile(temp, JSON.stringify(charge, null, 2), 'utf8');
    await rename(temp, target);
  }
}

export class StubChargeError extends Error {
  readonly code: 'unknown_charge' | 'already_completed' | 'invalid_outcome' | 'invalid_action_url';
  constructor(code: StubChargeError['code'], message: string) {
    super(message);
    this.name = 'StubChargeError';
    this.code = code;
  }
}

export interface StubGatewayOptions {
  /** HMAC secret for webhook signatures. A dev value only: there is no real gateway behind this. */
  webhookSecret: string;
  /** The app route that serves `renderStubCheckoutPage`. The redirect URL is this plus `?ref=<providerRef>`. */
  checkoutUrl: string;
  store?: ChargeStore;
  now?: () => Date;
  /** Accepted clock difference, in seconds, either side of the signed timestamp. Default 300. */
  toleranceSeconds?: number;
  /** The runtime environment name. Default `process.env.NODE_ENV`. The stub runs only in `development` or `test`. */
  nodeEnv?: string;
  /**
   * Explicit override to run the stub anywhere else (a staging demo with fake data). Never on a live site:
   * anyone who opens the checkout link can mark an order paid without paying. Needs a secret of 32+ characters.
   */
  allowOutsideDevelopment?: boolean;
}

export const STUB_ALLOWED_NODE_ENVS = ['development', 'test'] as const;

/** Fail closed: the stub is allowed only when the environment is exactly `development` or `test`, or on explicit override. */
export function assertStubAllowed(nodeEnv: string | undefined, allowOutsideDevelopment: boolean | undefined, secretLength: number): void {
  if ((STUB_ALLOWED_NODE_ENVS as readonly string[]).includes(nodeEnv ?? '')) return;
  if (!allowOutsideDevelopment) {
    throw new GatewayNotConfiguredError(
      'stub',
      `The stub payment gateway is refused: NODE_ENV is ${nodeEnv === undefined ? 'not set' : `"${nodeEnv}"`}, and the stub runs only when it is exactly "development" or "test". ` +
        'It marks orders paid without taking money. For a staging demo with fake data set PAYMENT_STUB_ALLOW_IN_PRODUCTION=1.',
    );
  }
  if (secretLength < 32) {
    throw new GatewayNotConfiguredError('stub', 'Running the stub outside development needs a webhook secret of 32 or more characters.');
  }
}

/** What `completeStubCharge` hands back: POST `rawBody` with `headers` to `url`, then send the browser to `redirectTo`. */
export interface StubWebhookDelivery {
  url: string;
  rawBody: string;
  headers: Record<string, string>;
  redirectTo: string;
  event: PaymentEvent;
}

const OUTCOME_STATUS: Record<StubOutcome, StubChargeStatus> = { pay: 'paid', decline: 'declined', cancel: 'cancelled' };

function sha(value: string): string {
  return createHash('sha256').update(value, 'utf8').digest('hex');
}

function toEventLines(lines: readonly ChargeLine[]): EventLine[] {
  return lines.map(({ kind, travelerRef, amountMinor }) => ({ kind, travelerRef, amountMinor }));
}

/**
 * A fake ILS redirect gateway for development and tests. No money moves and no card is ever asked for.
 * Deterministic: the same request gives the same `providerRef` while that charge is pending, so the
 * reference is predictable. That is fine for a stub and wrong for anything real.
 *
 * The instance keeps no state of its own. Everything lives in the `ChargeStore`, so two instances that
 * share a store (as separate Next.js route handlers do) behave as one.
 *
 * Known limit: `completeStubCharge` reads the charge and then writes it. Two different outcomes sent at
 * the same instant can both pass. Acceptable for a stub; a real gateway decides this on its side.
 */
export class StubGateway implements PaymentGateway {
  private readonly secret: string;
  private readonly checkoutUrl: string;
  private readonly store: ChargeStore;
  private readonly now: () => Date;
  private readonly tolerance: number;

  constructor(options: StubGatewayOptions) {
    if (!options.webhookSecret || options.webhookSecret.length < 8) {
      throw new Error('StubGateway needs a webhookSecret of at least 8 characters');
    }
    assertStubAllowed(
      'nodeEnv' in options ? options.nodeEnv : process.env.NODE_ENV,
      options.allowOutsideDevelopment,
      options.webhookSecret.length,
    );
    this.secret = options.webhookSecret;
    this.checkoutUrl = options.checkoutUrl;
    this.store = options.store ?? new MemoryChargeStore();
    this.now = options.now ?? (() => new Date());
    this.tolerance = options.toleranceSeconds ?? DEFAULT_TOLERANCE_SECONDS;
  }

  describe(): GatewayDescription {
    return {
      id: 'stub',
      displayName: 'Stub gateway (test payments only)',
      live: false,
      model: 'redirect',
      pciScope: 'SAQ A',
      currencies: ['ILS'],
      supportsRefundApi: false,
      notes: [
        'No real card is charged and no card data is collected.',
        'Stands in until the payment gateway is chosen (plan decision 2).',
      ],
    };
  }

  async createCharge(req: ChargeRequest): Promise<CreateChargeResult> {
    const request = parseChargeRequest(req);
    const base = `stub_${request.orderPublicNo.replace(/[^A-Za-z0-9]/g, '')}_${sha(JSON.stringify(request)).slice(0, 12)}`;
    let providerRef = base;
    for (let attempt = 2; ; attempt += 1) {
      const existing = await this.store.get(providerRef);
      if (!existing) break;
      if (existing.status === 'pending') return { providerRef, redirectUrl: this.redirectUrl(providerRef) };
      providerRef = `${base}_${attempt}`;
    }
    await this.store.put({ providerRef, request, status: 'pending', createdAt: this.now().toISOString() });
    return { providerRef, redirectUrl: this.redirectUrl(providerRef) };
  }

  private redirectUrl(providerRef: string): string {
    const url = new URL(this.checkoutUrl);
    url.searchParams.set('ref', providerRef);
    return url.toString();
  }

  async getCharge(providerRef: string): Promise<StoredCharge | undefined> {
    return this.store.get(providerRef);
  }

  /** Convenience: loads the charge and renders the fake payment page. */
  async renderCheckoutPage(providerRef: string, options: StubCheckoutPageOptions): Promise<string> {
    const charge = await this.store.get(providerRef);
    if (!charge) throw new StubChargeError('unknown_charge', `no stub charge ${providerRef}`);
    return renderStubCheckoutPage(charge, options);
  }

  /**
   * Finishes a pending stub charge and builds the signed webhook for the app to POST to its own webhook
   * route. Makes no network call itself. Calling again with the same outcome returns a fresh signature for
   * the same event id, like a gateway retrying a delivery; the service layer's idempotency then applies.
   */
  async completeStubCharge(providerRef: string, outcome: StubOutcome): Promise<StubWebhookDelivery> {
    if (!STUB_OUTCOMES.includes(outcome)) throw new StubChargeError('invalid_outcome', `unknown outcome ${String(outcome)}`);
    const charge = await this.store.get(providerRef);
    if (!charge) throw new StubChargeError('unknown_charge', `no stub charge ${providerRef}`);
    const status = OUTCOME_STATUS[outcome];
    if (charge.status !== 'pending' && charge.status !== status) {
      throw new StubChargeError('already_completed', `stub charge ${providerRef} is already ${charge.status}`);
    }
    if (charge.status === 'pending') await this.store.put({ ...charge, status });

    const at = this.now();
    const base = {
      id: `evt_${sha(`${providerRef}|${status}`).slice(0, 20)}`,
      providerRef,
      orderPublicNo: charge.request.orderPublicNo,
      currency: 'ILS' as const,
      occurredAt: at.toISOString(),
      lines: toEventLines(charge.request.lines),
    };
    const event: PaymentEvent =
      outcome === 'pay'
        ? { type: 'payment.succeeded', ...base }
        : { type: 'payment.failed', ...base, reason: outcome === 'decline' ? 'declined' : 'cancelled_by_payer' };
    const rawBody = JSON.stringify(event);
    return {
      url: charge.request.webhookUrl,
      rawBody,
      headers: {
        'content-type': 'application/json',
        [STUB_SIGNATURE_HEADER]: signWebhook(this.secret, rawBody, at),
      },
      redirectTo: outcome === 'pay' ? charge.request.successUrl : charge.request.cancelUrl,
      event,
    };
  }

  /**
   * Signs any event with the stub secret. For tests, and for a hand-recorded `refund.recorded` in
   * development. `verifyWebhook` still checks the event against the stored charge.
   */
  signEvent(event: PaymentEvent): { rawBody: string; headers: Record<string, string> } {
    const rawBody = JSON.stringify(paymentEventSchema.parse(event));
    return {
      rawBody,
      headers: { 'content-type': 'application/json', [STUB_SIGNATURE_HEADER]: signWebhook(this.secret, rawBody, this.now()) },
    };
  }

  /**
   * Signature and timestamp window first, then the payload schema, then the event is checked against the
   * stored charge: unknown reference, another order number or different lines are refused. No duplicate
   * detection happens here (see `PaymentGateway.verifyWebhook`).
   */
  async verifyWebhook(rawBody: string | Uint8Array, headers: WebhookHeaders): Promise<PaymentEvent> {
    verifyWebhookSignature({ secret: this.secret, rawBody, headers, now: this.now(), toleranceSeconds: this.tolerance });
    const body = bodyToString(rawBody);

    let json: unknown;
    try {
      json = JSON.parse(body);
    } catch {
      throw new WebhookVerificationError('malformed_payload', 'webhook body is not JSON');
    }
    const parsed = paymentEventSchema.safeParse(json);
    if (!parsed.success) {
      const where = parsed.error.issues.map((i) => i.path.join('.') || '(root)').join(', ');
      throw new WebhookVerificationError('malformed_payload', `webhook payload is not a valid payment event (at ${where})`);
    }
    const event = parsed.data;

    const charge = /^[A-Za-z0-9_-]+$/.test(event.providerRef) ? await this.store.get(event.providerRef) : undefined;
    if (!charge) throw new WebhookVerificationError('unknown_charge', 'webhook names a charge this gateway did not create');
    if (charge.request.orderPublicNo !== event.orderPublicNo) {
      throw new WebhookVerificationError('charge_mismatch', 'webhook order number differs from the charge');
    }
    const canonical = (lines: readonly EventLine[]) =>
      lines.map((l) => `${l.travelerRef}|${l.kind}|${l.amountMinor}`).sort().join(',');
    if (event.type === 'refund.recorded') {
      const charged = new Map(charge.request.lines.map((l) => [`${l.travelerRef}|${l.kind}`, l.amountMinor]));
      for (const line of event.lines) {
        const paid = charged.get(`${line.travelerRef}|${line.kind}`);
        if (paid === undefined || line.amountMinor > paid) {
          throw new WebhookVerificationError('charge_mismatch', 'refund line is not on the charge or is more than was charged');
        }
      }
    } else if (canonical(event.lines) !== canonical(toEventLines(charge.request.lines))) {
      throw new WebhookVerificationError('charge_mismatch', 'webhook lines differ from the charge');
    }
    return event;
  }
}

export interface StubCheckoutPageOptions {
  /** Where the three buttons POST `ref` and `outcome` (pay | decline | cancel). An app route: a path starting with `/`, or an http(s) URL. */
  actionUrl: string;
  /** Hidden fields to add to the form, for example a CSRF token. */
  hiddenFields?: Record<string, string>;
  /** CSP nonce for the page's one style block. */
  nonce?: string;
}

export const STUB_CHECKOUT_LABEL = 'Test payment page, no real card is charged';

function feeSectionHtml(title: string, lines: readonly ChargeLine[], travelerNo: Map<string, number>): string {
  const rows = lines
    .map((line) => {
      const original = line.original
        ? `<br><small>Official fee ${escapeHtml(formatMinor(line.original.amountMinor, line.original.currency))}, rate ${escapeHtml(line.original.fxRate)} (${escapeHtml(line.original.fxSource)}, ${escapeHtml(line.original.fxDate)})</small>`
        : '';
      return `<tr><td>Traveler ${travelerNo.get(line.travelerRef)}: ${escapeHtml(line.description)}${original}</td><td class="amount">${escapeHtml(formatMinor(line.amountMinor, 'ILS'))}</td></tr>`;
    })
    .join('');
  return `<section><h2>${escapeHtml(title)}</h2><table><tbody>${rows}</tbody><tfoot><tr><th scope="row">${escapeHtml(title)} total</th><td class="amount">${escapeHtml(formatMinor(totalMinor(lines), 'ILS'))}</td></tr></tfoot></table></section>`;
}

/**
 * HTML for a clearly labelled fake payment page. It has no card fields: there is nothing to type.
 * The two fees are shown as two sections. Mount it on the route given as `checkoutUrl`.
 */
export function renderStubCheckoutPage(charge: StoredCharge, options: StubCheckoutPageOptions): string {
  if (!/^(\/(?!\/)|https?:\/\/)/i.test(options.actionUrl) || !isSingleLine(options.actionUrl)) {
    throw new StubChargeError('invalid_action_url', 'actionUrl must be a path starting with "/" or an http(s) URL');
  }
  const { request } = charge;
  const travelerNo = new Map<string, number>();
  for (const line of request.lines) if (!travelerNo.has(line.travelerRef)) travelerNo.set(line.travelerRef, travelerNo.size + 1);
  const government = request.lines.filter((l) => l.kind === 'government_fee');
  const service = request.lines.filter((l) => l.kind === 'service_fee');
  const hidden = Object.entries({ ...options.hiddenFields, ref: charge.providerRef })
    .map(([name, value]) => `<input type="hidden" name="${escapeHtml(name)}" value="${escapeHtml(value)}">`)
    .join('');
  const nonce = options.nonce ? ` nonce="${escapeHtml(options.nonce)}"` : '';
  const done = charge.status !== 'pending';
  const actions = done
    ? `<p role="status">This test charge is already ${escapeHtml(charge.status)}.</p>`
    : `<form method="post" action="${escapeHtml(options.actionUrl)}">${hidden}
<p><button type="submit" name="outcome" value="pay">Pay (test)</button>
<button type="submit" name="outcome" value="decline">Decline (test)</button>
<button type="submit" name="outcome" value="cancel">Cancel</button></p></form>`;
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex, nofollow">
<title>${STUB_CHECKOUT_LABEL}</title>
<style${nonce}>
body{font-family:system-ui,sans-serif;margin:0;padding:1rem;background:#f5f5f5;color:#111;line-height:1.5}
main{max-inline-size:36rem;margin-inline:auto;background:#fff;padding:1.5rem;border:1px solid #999}
.banner{background:#fff3b0;border:2px dashed #7a5c00;padding:.75rem;font-weight:700}
table{inline-size:100%;border-collapse:collapse}
td,th{padding:.4rem 0;text-align:start;vertical-align:top;border-block-end:1px solid #ddd}
.amount{text-align:end;white-space:nowrap}
button{font:inherit;padding:.6rem 1rem;margin-inline-end:.5rem;margin-block-end:.5rem}
</style>
</head>
<body>
<main>
<p class="banner" role="note">${STUB_CHECKOUT_LABEL}.</p>
<h1>Order ${escapeHtml(request.orderPublicNo)}</h1>
<p>This page stands in for the payment gateway during development. It never asks for card details.</p>
${feeSectionHtml('Government fee', government, travelerNo)}
${feeSectionHtml('Service fee', service, travelerNo)}
<p><strong>Total to pay: ${escapeHtml(formatMinor(totalMinor(request.lines), 'ILS'))}</strong></p>
${actions}
</main>
</body>
</html>
`;
}
