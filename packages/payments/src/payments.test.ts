import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  ChargeValidationError,
  FileChargeStore,
  GatewayNotConfiguredError,
  PENDING_GATEWAYS,
  STUB_CHECKOUT_LABEL,
  STUB_SIGNATURE_HEADER,
  StubChargeError,
  StubGateway,
  WebhookVerificationError,
  buildReceipt,
  chargeRequestSchema,
  createGateway,
  createStubGateway,
  feeLineProblems,
  formatMinor,
  parseChargeRequest,
  paymentEventSchema,
  refundProblems,
  refundRecordSchema,
  refundRecordedEvent,
  renderReceiptHtml,
  renderReceiptText,
  renderStubCheckoutPage,
  signWebhook,
  vatIncludedIn,
  type ChargeLine,
  type ChargeRequest,
  type RefundRecord,
} from './index';

const SECRET = 'dev-only-secret';
const T0 = new Date('2026-12-01T10:00:00.000Z');

function clock(start = T0) {
  let current = start.getTime();
  return { now: () => new Date(current), advance: (seconds: number) => void (current += seconds * 1000) };
}

const original = { amountMinor: 5000, currency: 'USD', fxRate: '3.6500', fxSource: 'Bank of Israel representative rate', fxDate: '2026-11-30' };

function lines(): ChargeLine[] {
  return [
    { kind: 'government_fee', travelerRef: 'app-1', amountMinor: 18250, description: 'Morocco eVisa government fee', original },
    { kind: 'service_fee', travelerRef: 'app-1', amountMinor: 14900, description: 'Service fee' },
    { kind: 'government_fee', travelerRef: 'app-2', amountMinor: 18250, description: 'Morocco eVisa government fee', original },
    { kind: 'service_fee', travelerRef: 'app-2', amountMinor: 14900, description: 'Service fee' },
  ];
}

function request(overrides: Partial<ChargeRequest> = {}): ChargeRequest {
  return {
    orderPublicNo: 'DV-10482',
    currency: 'ILS',
    lines: lines(),
    payerEmail: 'payer@example.test',
    successUrl: 'http://localhost:3000/orders/DV-10482/confirmation',
    cancelUrl: 'http://localhost:3000/orders/DV-10482/pay',
    webhookUrl: 'http://localhost:3000/api/payments/webhook',
    locale: 'en',
    ...overrides,
  };
}

function gateway(c = clock()) {
  return new StubGateway({ webhookSecret: SECRET, checkoutUrl: 'http://localhost:3000/stub-gateway/checkout', now: c.now });
}

async function expectCode(promise: Promise<unknown>, code: string) {
  await expect(promise).rejects.toBeInstanceOf(WebhookVerificationError);
  await expect(promise).rejects.toMatchObject({ code });
}

describe('charge line validation', () => {
  it('accepts two separate fee lines per traveler', () => {
    expect(parseChargeRequest(request()).lines).toHaveLength(4);
  });

  it('refuses non-integer amounts', () => {
    const bad = lines();
    bad[1]!.amountMinor = 149.5;
    expect(() => parseChargeRequest(request({ lines: bad }))).toThrow(/integer/);
  });

  it('refuses negative, NaN and infinite amounts', () => {
    for (const amount of [-1, Number.NaN, Number.POSITIVE_INFINITY, 2 ** 60]) {
      const bad = lines();
      bad[0]!.amountMinor = amount;
      expect(() => parseChargeRequest(request({ lines: bad })), String(amount)).toThrow(ChargeValidationError);
    }
  });

  it('refuses amounts given as strings', () => {
    const bad = lines() as unknown as { amountMinor: unknown }[];
    bad[0]!.amountMinor = '18250';
    expect(chargeRequestSchema.safeParse(request({ lines: bad as never })).success).toBe(false);
  });

  it('refuses a single combined line', () => {
    const combined = [{ kind: 'service_fee', travelerRef: 'app-1', amountMinor: 33150, description: 'Visa (all fees)' }] as ChargeLine[];
    expect(() => parseChargeRequest(request({ lines: combined }))).toThrow(/no government_fee line/);
    const madeUpKind = [{ kind: 'total', travelerRef: 'app-1', amountMinor: 33150, description: 'Everything' }];
    expect(chargeRequestSchema.safeParse(request({ lines: madeUpKind as never })).success).toBe(false);
  });

  it('refuses a traveler with no service fee line, and duplicates of a kind', () => {
    expect(feeLineProblems(lines().slice(0, 3))).toEqual([expect.stringMatching(/traveler app-2 has no service_fee line/)]);
    const dup = [...lines(), { kind: 'service_fee', travelerRef: 'app-1', amountMinor: 100, description: 'Extra' } as ChargeLine];
    expect(feeLineProblems(dup)).toEqual([expect.stringMatching(/app-1 has 2 service_fee lines/)]);
    expect(feeLineProblems([])).toHaveLength(1);
  });

  it('accepts a zero government fee, and still requires the line', () => {
    const free: ChargeLine[] = [
      { kind: 'government_fee', travelerRef: 'app-1', amountMinor: 0, description: 'Sri Lanka ETA government fee (free)' },
      { kind: 'service_fee', travelerRef: 'app-1', amountMinor: 14900, description: 'Service fee' },
    ];
    const parsed = parseChargeRequest(request({ lines: free }));
    expect(parsed.lines.find((l) => l.kind === 'government_fee')?.amountMinor).toBe(0);
    expect(() => parseChargeRequest(request({ lines: free.slice(1) }))).toThrow(/a free government fee is a line with amountMinor 0/);
  });

  it('refuses a charge whose total is zero', () => {
    const zero: ChargeLine[] = [
      { kind: 'government_fee', travelerRef: 'a', amountMinor: 0, description: 'Free' },
      { kind: 'service_fee', travelerRef: 'a', amountMinor: 0, description: 'Free' },
    ];
    expect(() => parseChargeRequest(request({ lines: zero }))).toThrow(/nothing to charge/);
  });

  it('refuses any currency other than ILS', () => {
    for (const currency of ['USD', 'EUR', 'ils', '']) {
      expect(chargeRequestSchema.safeParse({ ...request(), currency }).success, currency).toBe(false);
    }
  });

  it('refuses unknown keys, so card data cannot ride along', () => {
    expect(chargeRequestSchema.safeParse({ ...request(), cardNumber: '0000' }).success).toBe(false);
    const withExtra = lines().map((l) => ({ ...l, cvv: '000' }));
    expect(chargeRequestSchema.safeParse(request({ lines: withExtra as never })).success).toBe(false);
  });

  it('refuses a malformed order number, email or URL', () => {
    expect(chargeRequestSchema.safeParse(request({ orderPublicNo: 'DV-12' })).success).toBe(false);
    expect(chargeRequestSchema.safeParse(request({ payerEmail: 'nope' })).success).toBe(false);
    expect(chargeRequestSchema.safeParse(request({ webhookUrl: 'javascript:alert(1)' })).success).toBe(false);
  });
});

describe('StubGateway charges', () => {
  it('is deterministic and idempotent while the charge is pending', async () => {
    const a = gateway();
    const b = gateway();
    const first = await a.createCharge(request());
    expect(first.providerRef).toMatch(/^stub_DV10482_[0-9a-f]{12}$/);
    expect(first.redirectUrl).toBe(`http://localhost:3000/stub-gateway/checkout?ref=${first.providerRef}`);
    expect(await a.createCharge(request())).toEqual(first);
    expect((await b.createCharge(request())).providerRef).toBe(first.providerRef);
  });

  it('opens a new numbered charge after a declined attempt', async () => {
    const g = gateway();
    const first = await g.createCharge(request());
    await g.completeStubCharge(first.providerRef, 'decline');
    const second = await g.createCharge(request());
    expect(second.providerRef).toBe(`${first.providerRef}_2`);
  });

  it('validates the request in createCharge', async () => {
    await expect(gateway().createCharge(request({ lines: lines().slice(1) }))).rejects.toBeInstanceOf(ChargeValidationError);
    await expect(gateway().createCharge({ ...request(), currency: 'USD' } as never)).rejects.toThrow(/ILS/);
  });

  it('refuses to complete an unknown charge or to change a finished one', async () => {
    const g = gateway();
    await expect(g.completeStubCharge('stub_nope', 'pay')).rejects.toBeInstanceOf(StubChargeError);
    const { providerRef } = await g.createCharge(request());
    await g.completeStubCharge(providerRef, 'pay');
    await expect(g.completeStubCharge(providerRef, 'decline')).rejects.toMatchObject({ code: 'already_completed' });
    await expect(g.completeStubCharge(providerRef, 'refund' as never)).rejects.toMatchObject({ code: 'invalid_outcome' });
  });

  it('keeps charges in a file store across gateway instances', async () => {
    const dir = await mkdtemp(join(tmpdir(), 'evisa-stub-'));
    try {
      const one = new StubGateway({ webhookSecret: SECRET, checkoutUrl: 'http://localhost:3000/pay', store: new FileChargeStore(dir) });
      const two = new StubGateway({ webhookSecret: SECRET, checkoutUrl: 'http://localhost:3000/pay', store: new FileChargeStore(dir) });
      const { providerRef } = await one.createCharge(request());
      expect((await two.getCharge(providerRef))?.status).toBe('pending');
      const delivery = await two.completeStubCharge(providerRef, 'pay');
      expect((await one.verifyWebhook(delivery.rawBody, delivery.headers)).type).toBe('payment.succeeded');
      expect(await two.getCharge('stub_missing')).toBeUndefined();
      await expect(two.getCharge('../etc/passwd')).rejects.toBeInstanceOf(StubChargeError);
    } finally {
      await rm(dir, { recursive: true, force: true });
    }
  });
});

describe('webhook signature', () => {
  async function paid(c = clock()) {
    const g = gateway(c);
    const { providerRef } = await g.createCharge(request());
    const delivery = await g.completeStubCharge(providerRef, 'pay');
    return { g, c, providerRef, delivery };
  }

  it('verifies a good webhook and returns the typed event with separate lines', async () => {
    const { g, providerRef, delivery } = await paid();
    expect(delivery.url).toBe('http://localhost:3000/api/payments/webhook');
    expect(delivery.redirectTo).toBe('http://localhost:3000/orders/DV-10482/confirmation');
    const event = await g.verifyWebhook(delivery.rawBody, delivery.headers);
    expect(event).toMatchObject({ type: 'payment.succeeded', providerRef, orderPublicNo: 'DV-10482', currency: 'ILS' });
    expect(event.lines).toEqual(lines().map(({ kind, travelerRef, amountMinor }) => ({ kind, travelerRef, amountMinor })));
    expect(JSON.stringify(event)).not.toMatch(/payer@example\.test|card/i);
  });

  it('accepts bytes and a Headers object, case-insensitively', async () => {
    const { g, delivery } = await paid();
    const headers = new Headers({ 'X-Evisa-Stub-Signature': delivery.headers[STUB_SIGNATURE_HEADER]! });
    const event = await g.verifyWebhook(new TextEncoder().encode(delivery.rawBody), headers);
    expect(event.type).toBe('payment.succeeded');
  });

  it('rejects a tampered body', async () => {
    const { g, delivery } = await paid();
    const tampered = delivery.rawBody.replace('"amountMinor":14900', '"amountMinor":1');
    expect(tampered).not.toBe(delivery.rawBody);
    await expectCode(g.verifyWebhook(tampered, delivery.headers), 'bad_signature');
    await expectCode(g.verifyWebhook(`${delivery.rawBody} `, delivery.headers), 'bad_signature');
  });

  it('rejects a tampered or foreign signature', async () => {
    const { g, delivery } = await paid();
    const header = delivery.headers[STUB_SIGNATURE_HEADER]!;
    const flipped = header.slice(0, -1) + (header.endsWith('0') ? '1' : '0');
    await expectCode(g.verifyWebhook(delivery.rawBody, { [STUB_SIGNATURE_HEADER]: flipped }), 'bad_signature');
    const foreign = signWebhook('another-secret', delivery.rawBody, T0);
    await expectCode(g.verifyWebhook(delivery.rawBody, { [STUB_SIGNATURE_HEADER]: foreign }), 'bad_signature');
  });

  it('rejects a moved timestamp, because the timestamp is signed', async () => {
    const { g, delivery } = await paid();
    const header = delivery.headers[STUB_SIGNATURE_HEADER]!;
    const t = Number(/t=(\d+)/.exec(header)![1]);
    const moved = header.replace(`t=${t}`, `t=${t + 10}`);
    await expectCode(g.verifyWebhook(delivery.rawBody, { [STUB_SIGNATURE_HEADER]: moved }), 'bad_signature');
  });

  it('rejects a missing or malformed signature header', async () => {
    const { g, delivery } = await paid();
    await expectCode(g.verifyWebhook(delivery.rawBody, {}), 'missing_signature');
    await expectCode(g.verifyWebhook(delivery.rawBody, { [STUB_SIGNATURE_HEADER]: 'v1=abc' }), 'malformed_signature');
  });

  it('rejects a stale timestamp and one from the future', async () => {
    const { g, c, delivery } = await paid();
    c.advance(301);
    await expectCode(g.verifyWebhook(delivery.rawBody, delivery.headers), 'stale_timestamp');
    c.advance(-301 - 301);
    await expectCode(g.verifyWebhook(delivery.rawBody, delivery.headers), 'stale_timestamp');
    c.advance(301 + 299);
    expect((await g.verifyWebhook(delivery.rawBody, delivery.headers)).type).toBe('payment.succeeded');
  });

  it('rejects a replayed webhook, including a re-signed copy of the same event', async () => {
    const { g, c, providerRef, delivery } = await paid();
    await g.verifyWebhook(delivery.rawBody, delivery.headers);
    await expectCode(g.verifyWebhook(delivery.rawBody, delivery.headers), 'replayed');
    c.advance(60);
    const again = await g.completeStubCharge(providerRef, 'pay');
    expect(again.headers[STUB_SIGNATURE_HEADER]).not.toBe(delivery.headers[STUB_SIGNATURE_HEADER]);
    await expectCode(g.verifyWebhook(again.rawBody, again.headers), 'replayed');
  });

  it('rejects a correctly signed payload that is not a valid event', async () => {
    const g = gateway();
    const sign = (body: string) => ({ [STUB_SIGNATURE_HEADER]: signWebhook(SECRET, body, T0) });
    const merged = JSON.stringify({
      type: 'payment.succeeded', id: 'evt_1', providerRef: 'stub_x', orderPublicNo: 'DV-10482', currency: 'ILS',
      occurredAt: T0.toISOString(), lines: [{ kind: 'service_fee', travelerRef: 'a', amountMinor: 33150 }],
    });
    await expectCode(g.verifyWebhook(merged, sign(merged)), 'malformed_payload');
    const usd = merged.replace('"ILS"', '"USD"');
    await expectCode(g.verifyWebhook(usd, sign(usd)), 'malformed_payload');
    await expectCode(g.verifyWebhook('not json', sign('not json')), 'malformed_payload');
  });

  it('emits payment.failed for decline and cancel', async () => {
    for (const [outcome, reason] of [['decline', 'declined'], ['cancel', 'cancelled_by_payer']] as const) {
      const g = gateway();
      const { providerRef } = await g.createCharge(request());
      const delivery = await g.completeStubCharge(providerRef, outcome);
      expect(delivery.redirectTo).toBe('http://localhost:3000/orders/DV-10482/pay');
      expect(await g.verifyWebhook(delivery.rawBody, delivery.headers)).toMatchObject({ type: 'payment.failed', reason });
    }
  });
});

describe('stub checkout page', () => {
  it('is clearly labelled, shows the two fees separately and has no card fields', async () => {
    const g = gateway();
    const { providerRef } = await g.createCharge(request());
    const html = await g.renderCheckoutPage(providerRef, { actionUrl: '/stub-gateway/complete', hiddenFields: { csrf: 'tok"en' } });
    expect(html).toContain(STUB_CHECKOUT_LABEL);
    expect(html).toContain('Test payment page, no real card is charged');
    expect(html).toContain('<h2>Government fee</h2>');
    expect(html).toContain('<h2>Service fee</h2>');
    expect(html).toContain('Government fee total</th><td class="amount">₪365.00');
    expect(html).toContain('Service fee total</th><td class="amount">₪298.00');
    expect(html).toContain('Total to pay: ₪663.00');
    expect(html).toContain('Official fee USD 50.00, rate 3.6500');
    for (const outcome of ['pay', 'decline', 'cancel']) expect(html).toContain(`name="outcome" value="${outcome}"`);
    expect(html).toContain(`name="ref" value="${providerRef}"`);
    expect(html).toContain('value="tok&quot;en"');
    expect(html).not.toMatch(/type="(text|tel|number|password)"|cardnumber|cc-number|cvv|expiry/i);
    expect(html).not.toContain('payer@example.test');
    expect(html).toContain('noindex');
  });

  it('escapes descriptions and hides the buttons once finished', async () => {
    const g = gateway();
    const evil = lines();
    evil[1]!.description = '<script>alert(1)</script>';
    const { providerRef } = await g.createCharge(request({ lines: evil }));
    const charge = (await g.getCharge(providerRef))!;
    expect(renderStubCheckoutPage(charge, { actionUrl: '/x' })).not.toContain('<script>');
    await g.completeStubCharge(providerRef, 'pay');
    const done = renderStubCheckoutPage((await g.getCharge(providerRef))!, { actionUrl: '/x' });
    expect(done).toContain('already paid');
    expect(done).not.toContain('<button');
  });
});

describe('createGateway', () => {
  it('builds the stub', () => {
    const g = createGateway({ PAYMENT_GATEWAY: 'stub', PAYMENT_WEBHOOK_SECRET: SECRET });
    expect(g).toBeInstanceOf(StubGateway);
    expect(g.describe()).toMatchObject({ id: 'stub', live: false, model: 'redirect', pciScope: 'SAQ A', supportsRefundApi: false });
  });

  it('throws a clear pending-decision error for each real gateway', () => {
    expect(PENDING_GATEWAYS).toEqual(['tranzila', 'cardcom', 'payplus', 'hyp']);
    for (const id of [...PENDING_GATEWAYS, 'Tranzila', ' HYP ']) {
      const call = () => createGateway({ PAYMENT_GATEWAY: id, PAYMENT_WEBHOOK_SECRET: SECRET });
      expect(call, id).toThrow(GatewayNotConfiguredError);
      expect(call, id).toThrow(/not configured: pending gateway decision/);
    }
  });

  it('throws for an unknown or missing gateway and a missing secret', () => {
    expect(() => createGateway({ PAYMENT_GATEWAY: 'stripe', PAYMENT_WEBHOOK_SECRET: SECRET })).toThrow(/Unknown payment gateway "stripe"/);
    expect(() => createGateway({})).toThrow(/PAYMENT_GATEWAY is not set/);
    expect(() => createGateway({ PAYMENT_GATEWAY: 'stub' })).toThrow(/PAYMENT_WEBHOOK_SECRET/);
  });

  it('refuses the stub in production unless explicitly allowed', async () => {
    const env = { PAYMENT_GATEWAY: 'stub', PAYMENT_WEBHOOK_SECRET: SECRET, NODE_ENV: 'production' };
    expect(() => createGateway(env)).toThrow(/refused in production/);
    const g = createStubGateway({ ...env, PAYMENT_STUB_ALLOW_IN_PRODUCTION: '1', SITE_URL: 'https://staging.example.test/' });
    expect((await g.createCharge(request())).redirectUrl).toMatch(/^https:\/\/staging\.example\.test\/stub-gateway\/checkout\?ref=stub_/);
  });
});

describe('receipt', () => {
  const order = { publicNo: 'DV-10482', paidAt: '2026-12-01T10:00:00.000Z', payerEmail: 'payer@example.test', productName: 'Morocco eVisa' };
  const brand = { name: 'Discovery Visas', legalName: '[COMPANY LEGAL NAME]', companyNumber: '[COMPANY NUMBER]', address: '[REGISTERED ADDRESS]', supportEmail: 'support@example.test' };
  const vatPending = { ratePct: 18, appliesToServiceFee: true, appliesToGovernmentFee: null };

  it('never merges fee kinds', () => {
    const receipt = buildReceipt({ order, lines: lines(), vat: vatPending, brand });
    expect(receipt.governmentFees.lines.every((l) => l.kind === 'government_fee')).toBe(true);
    expect(receipt.serviceFees.lines.every((l) => l.kind === 'service_fee')).toBe(true);
    expect(receipt.governmentFees.lines).toHaveLength(2);
    expect(receipt.serviceFees.lines).toHaveLength(2);
    expect(receipt.governmentFees.totalMinor).toBe(36500);
    expect(receipt.serviceFees.totalMinor).toBe(29800);
    expect(receipt.totalMinor).toBe(66300);
    expect(receipt.isTaxInvoice).toBe(false);
    for (const out of [renderReceiptText(receipt), renderReceiptHtml(receipt)]) {
      expect(out).toMatch(/Government fee total/);
      expect(out).toMatch(/Service fee total/);
      expect(out.toLowerCase().indexOf('government fee')).toBeLessThan(out.toLowerCase().indexOf('service fee total'));
      expect(out).toContain('₪365.00');
      expect(out).toContain('₪298.00');
      expect(out).toContain('₪663.00');
      expect(out).toContain('USD 50.00');
      expect(out).toMatch(/not a tax invoice/i);
      expect(out).toMatch(/private service/);
    }
    const html = renderReceiptHtml(receipt);
    expect(html.match(/<section data-fee-kind=/g)).toHaveLength(2);
    expect(html).toContain('data-fee-kind="government_fee"');
    expect(html).toContain('data-fee-kind="service_fee"');
  });

  it('refuses lines that merge or drop a fee kind', () => {
    expect(() => buildReceipt({ order, lines: lines().filter((l) => l.kind === 'service_fee'), vat: vatPending })).toThrow(/no government_fee line/);
    expect(() => buildReceipt({ order, lines: [], vat: vatPending })).toThrow();
  });

  it('shows VAT on the service fee at the given rate and flags the government fee as pending', () => {
    const receipt = buildReceipt({ order, lines: lines(), vat: vatPending });
    expect(receipt.serviceFees.vat).toMatchObject({ treatment: 'included', ratePct: 18, vatMinor: 4546, netMinor: 25254, pendingAccountant: false });
    expect(receipt.governmentFees.vat).toMatchObject({ treatment: 'pending_accountant', pendingAccountant: true, vatMinor: null });
    expect(receipt.pendingAccountant).toBe(true);
    const text = renderReceiptText(receipt);
    expect(text).toContain('Of which VAT (18%): ₪45.46');
    expect(text).toContain('VAT: pending accountant confirmation');
    expect(renderReceiptHtml(receipt)).toContain('pending accountant confirmation');
  });

  it('follows the policy once the accountant decides, and a different rate', () => {
    const none = buildReceipt({ order, lines: lines(), vat: { ratePct: 17, appliesToServiceFee: true, appliesToGovernmentFee: false } });
    expect(none.governmentFees.vat).toMatchObject({ treatment: 'none', pendingAccountant: false });
    expect(none.pendingAccountant).toBe(false);
    expect(none.serviceFees.vat.vatMinor).toBe(vatIncludedIn(29800, 17));
    expect(renderReceiptText(none)).toContain('Of which VAT (17%)');
    const both = buildReceipt({ order, lines: lines(), vat: { ratePct: 18, appliesToServiceFee: true, appliesToGovernmentFee: true } });
    expect(both.governmentFees.vat).toMatchObject({ treatment: 'included', vatMinor: vatIncludedIn(36500, 18) });
  });

  it('keeps a zero government fee as its own section and line', () => {
    const free: ChargeLine[] = [
      { kind: 'government_fee', travelerRef: 'a', amountMinor: 0, description: 'Sri Lanka ETA government fee (free)' },
      { kind: 'service_fee', travelerRef: 'a', amountMinor: 14900, description: 'Service fee' },
    ];
    const receipt = buildReceipt({ order, lines: free, vat: vatPending, travelerLabels: { a: 'Lead traveler' } });
    expect(receipt.governmentFees.lines).toHaveLength(1);
    expect(receipt.governmentFees.totalMinor).toBe(0);
    expect(renderReceiptText(receipt)).toContain('Lead traveler: Sri Lanka ETA government fee (free)  ₪0.00');
    expect(renderReceiptText(receipt)).toContain('Government fee total: ₪0.00');
  });

  it('computes VAT in integers', () => {
    expect(vatIncludedIn(11800, 18)).toBe(1800);
    expect(vatIncludedIn(0, 18)).toBe(0);
    expect(vatIncludedIn(11750, 17.5)).toBe(1750);
    expect(formatMinor(123456789, 'ILS')).toBe('₪1,234,567.89');
    expect(formatMinor(5, 'ILS')).toBe('₪0.05');
    expect(formatMinor(500, 'JPY')).toBe('JPY 500');
  });

  it('escapes HTML in descriptions', () => {
    const evil = lines();
    evil[0]!.description = '<img src=x onerror=alert(1)>';
    expect(renderReceiptHtml(buildReceipt({ order, lines: evil, vat: vatPending }))).not.toContain('<img');
  });
});

describe('refund records', () => {
  const record: RefundRecord = {
    orderPublicNo: 'DV-10482',
    paymentProviderRef: 'stub_DV10482_abc',
    currency: 'ILS',
    reasonCode: 'our_error',
    lines: [{ kind: 'service_fee', travelerRef: 'app-2', amountMinor: 14900 }],
    recordedBy: 'staff-1',
    recordedAt: '2026-12-02T09:00:00+02:00',
  };

  it('accepts a refund of one fee line of one traveler', () => {
    expect(refundRecordSchema.parse(record).lines).toHaveLength(1);
    expect(refundProblems(record, lines())).toEqual([]);
  });

  it('refuses an unknown reason, zero or fractional amounts, duplicates and other currencies', () => {
    expect(refundRecordSchema.safeParse({ ...record, reasonCode: 'because' }).success).toBe(false);
    expect(refundRecordSchema.safeParse({ ...record, currency: 'USD' }).success).toBe(false);
    for (const amountMinor of [0, -5, 10.5]) {
      expect(refundRecordSchema.safeParse({ ...record, lines: [{ ...record.lines[0]!, amountMinor }] }).success).toBe(false);
    }
    expect(refundRecordSchema.safeParse({ ...record, lines: [record.lines[0]!, record.lines[0]!] }).success).toBe(false);
    expect(refundRecordSchema.safeParse({ ...record, lines: [] }).success).toBe(false);
  });

  it('refuses more than what is left on the line', () => {
    const over = { lines: [{ kind: 'service_fee' as const, travelerRef: 'app-2', amountMinor: 14901 }] };
    expect(refundProblems(over, lines())).toHaveLength(1);
    const earlier = [{ kind: 'service_fee' as const, travelerRef: 'app-2', amountMinor: 10000 }];
    expect(refundProblems(record, lines(), earlier)).toEqual([expect.stringMatching(/more than the 4900 left/)]);
    expect(refundProblems({ lines: [{ kind: 'service_fee', travelerRef: 'ghost', amountMinor: 1 }] }, lines())).toHaveLength(1);
  });

  it('becomes a refund.recorded event', () => {
    const event = refundRecordedEvent(record);
    expect(paymentEventSchema.parse(event)).toMatchObject({
      type: 'refund.recorded', providerRef: 'stub_DV10482_abc', orderPublicNo: 'DV-10482', currency: 'ILS', reasonCode: 'our_error',
      occurredAt: '2026-12-02T07:00:00.000Z',
    });
    expect(event.lines).toEqual(record.lines);
  });
});
