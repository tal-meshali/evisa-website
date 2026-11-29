# @evisa/payments

Gateway interface, a stub ILS redirect gateway, webhook verification, and the receipt and refund models.
No dependency on `@evisa/db` or any other internal package. No network calls. No real gateway: the gateway
is not chosen (plan decision 2), see `ADAPTER-NOTES.md`. Nothing here is tax advice.

```
pnpm --filter @evisa/payments typecheck
pnpm --filter @evisa/payments test
```

## Rules the package enforces

- Currency is `ILS`. Amounts are non-negative integers in agorot (`amountMinor`).
- For every `travelerRef` there is exactly one `government_fee` line and exactly one `service_fee` line.
  A free government fee is a line with `amountMinor: 0`. A single combined line is refused.
- All schemas are strict: unknown keys are refused, so card data cannot pass through.
- `travelerRef` is an opaque id (for example the application id), never a name or passport number.

## Types and schemas (`src/types.ts`)

```ts
type FeeKind = 'government_fee' | 'service_fee'
interface ChargeLine { kind: FeeKind; travelerRef: string; amountMinor: number; description: string;
  original?: { amountMinor: number; currency: string; fxRate: string; fxSource: string; fxDate: string } }
interface ChargeRequest { orderPublicNo: string; currency: 'ILS'; lines: ChargeLine[]; payerEmail: string;
  successUrl: string; cancelUrl: string; webhookUrl: string; locale: 'en' | 'he' }
interface EventLine { kind: FeeKind; travelerRef: string; amountMinor: number }

type PaymentEvent =
  | { type: 'payment.succeeded'; id; providerRef; orderPublicNo; currency: 'ILS'; occurredAt; lines: EventLine[] }
  | { type: 'payment.failed';    ...same...; reason: 'declined' | 'cancelled_by_payer' | 'expired' | 'error' }
  | { type: 'refund.recorded';   ...same...; reasonCode: RefundReasonCode }   // lines = amounts refunded
```

- Schemas: `chargeLineSchema`, `chargeRequestSchema`, `eventLineSchema`, `paymentSucceededSchema`,
  `paymentFailedSchema`, `refundRecordedSchema`, `paymentEventSchema`, `originalAmountSchema`,
  `amountMinorSchema`, `currencySchema`, `feeKindSchema`, `orderPublicNoSchema`, `travelerRefSchema`.
- `parseChargeRequest(input): ChargeRequest` and `parsePaymentEvent(input): PaymentEvent` throw
  `ChargeValidationError` (`.problems: string[]`).
- `feeLineProblems(lines): string[]`: the two-fee rule on its own. Empty array means fine.
- `totalMinor(lines): number`, `formatMinor(amountMinor, currency): string` (`₪123.45`, `USD 50.00`).
- Constants: `CHARGE_CURRENCY`, `FEE_KINDS`, `PAYMENT_FAILURE_REASONS`, `REFUND_REASON_CODES`.

`id` on an event is unique per event. Use `providerRef` + `id` as the idempotency key when marking an
order paid.

## Gateway (`src/gateway.ts`)

```ts
interface PaymentGateway {
  createCharge(req: ChargeRequest): Promise<{ providerRef: string; redirectUrl: string }>
  verifyWebhook(rawBody: string | Uint8Array, headers: Headers | Record<string, string | string[] | undefined>): Promise<PaymentEvent>
  describe(): GatewayDescription   // { id, displayName, live, model: 'redirect', pciScope: 'SAQ A', currencies, supportsRefundApi, notes }
}
```

`verifyWebhook` throws `WebhookVerificationError` with `code`:
`missing_signature | malformed_signature | stale_timestamp | bad_signature | malformed_payload | replayed`.
Suggested HTTP answers: `replayed` 200 (already handled), everything else 400. Pass the raw body exactly as
received (`await request.text()`), not re-serialised JSON.

## Factory (`src/factory.ts`)

- `createGateway(env, overrides?): PaymentGateway`. Reads `PAYMENT_GATEWAY`. `stub` works;
  `tranzila`, `cardcom`, `payplus`, `hyp` throw `GatewayNotConfiguredError`
  ("... is not configured: pending gateway decision ..."); anything else throws too.
- `createStubGateway(env, overrides?): StubGateway`: same, typed as the stub, for mounting the fake page.
- `PENDING_GATEWAYS`.

| Variable | Meaning |
|---|---|
| `PAYMENT_GATEWAY` | `stub` |
| `PAYMENT_WEBHOOK_SECRET` | Any dev-only value, 8 characters or more |
| `PAYMENT_STUB_CHECKOUT_URL` | Route that serves the fake page. Default `${SITE_URL}/stub-gateway/checkout` |
| `PAYMENT_STUB_STORE_DIR` | When set, charges are JSON files there (use this in the Next.js apps). Otherwise memory |
| `PAYMENT_STUB_ALLOW_IN_PRODUCTION` | The stub refuses to start when `NODE_ENV=production` unless this is `1` |

`overrides`: `{ store?: ChargeStore; now?: () => Date }`.

## Stub gateway (`src/stub.ts`)

```ts
new StubGateway({ webhookSecret, checkoutUrl, store?, now?, toleranceSeconds? })
gateway.createCharge(req)                              // redirectUrl = checkoutUrl + '?ref=' + providerRef
gateway.getCharge(providerRef): Promise<StoredCharge | undefined>
gateway.renderCheckoutPage(providerRef, { actionUrl, hiddenFields?, nonce? }): Promise<string>   // loads + renders
gateway.completeStubCharge(providerRef, 'pay' | 'decline' | 'cancel'): Promise<StubWebhookDelivery>
gateway.signEvent(event): { rawBody, headers }         // sign any event, for tests
renderStubCheckoutPage(charge: StoredCharge, { actionUrl, hiddenFields?, nonce? }): string
```

- `StubWebhookDelivery = { url, rawBody, headers, redirectTo, event }`. The app POSTs `rawBody` with
  `headers` to `url` (its own webhook route) and then redirects the browser to `redirectTo`
  (`successUrl` for pay, `cancelUrl` otherwise). The package makes no network call.
- The page is a full HTML document titled "Test payment page, no real card is charged". It shows a
  Government fee section and a Service fee section, the total, and three buttons that POST
  `ref` and `outcome` to `actionUrl`. It has no card fields. `nonce` goes on its one `<style>` block.
- Signature: header `x-evisa-stub-signature: t=<unix seconds>,v1=<hex HMAC-SHA256(secret, "<t>.<rawBody>")>`.
  Accepted within 300 seconds either side; an event `id` seen before is `replayed`.
  Helpers: `signWebhook(secret, rawBody, at)`, `verifyWebhookSignature({ secret, rawBody, headers, now, toleranceSeconds? })`,
  `STUB_SIGNATURE_HEADER`, `DEFAULT_TOLERANCE_SECONDS`.
- Stores: `ChargeStore` (`get`, `put`), `MemoryChargeStore`, `FileChargeStore(dir)`.
- `StubChargeError` codes: `unknown_charge | already_completed | invalid_outcome`.
- The replay guard lives in the gateway instance. Keep one instance per process, and still make the
  "mark paid" service call idempotent.

Wiring in an app (three routes):

```ts
const gateway = createStubGateway(process.env);
// 1. start payment
const { providerRef, redirectUrl } = await gateway.createCharge(request);       // then redirect
// 2. GET  /stub-gateway/checkout?ref=...
const html = await gateway.renderCheckoutPage(ref, { actionUrl: '/stub-gateway/complete' });
// 3. POST /stub-gateway/complete  (form fields: ref, outcome)
const d = await gateway.completeStubCharge(ref, outcome);
await fetch(d.url, { method: 'POST', headers: d.headers, body: d.rawBody });    // then redirect to d.redirectTo
// webhook route
const event = await gateway.verifyWebhook(await request.text(), request.headers);
```

## Receipt (`src/receipt.ts`)

```ts
buildReceipt({ order, lines, vat, brand?, travelerLabels? }): Receipt
renderReceiptText(receipt): string
renderReceiptHtml(receipt): string      // plain fragment, one <section data-fee-kind> per fee
vatIncludedIn(grossMinor, ratePct): number
```

- `order: { publicNo, paidAt, payerEmail, payerName?, providerRef?, productName? }`
- `vat: { ratePct, appliesToServiceFee, appliesToGovernmentFee: boolean | null }` (pass `POLICY.vat`)
- `brand: { name, legalName, companyNumber, address, supportEmail }` (pass `POLICY.brand`)
- `Receipt` has `governmentFees` and `serviceFees`, each `{ kind, title, lines, totalMinor, vat }`,
  plus `totalMinor`, `pendingAccountant`, `notices`, `documentKind: 'payment_confirmation'`, `isTaxInvoice: false`.
- `vat.treatment` is `included` (with `vatMinor`, `netMinor`), `none`, or `pending_accountant`.
  `appliesToGovernmentFee: null` gives `pendingAccountant: true` and no VAT figure on that section.
- Charged amounts are treated as VAT-inclusive, and VAT is worked out on each section total
  (assumption, see `docs/squads/payments-compliance/ASSUMPTIONS.md`).

## Refund record (`src/refund.ts`)

```ts
interface RefundRecord { orderPublicNo; paymentProviderRef; refundRef?; currency: 'ILS';
  reasonCode: 'cancel_before_filing' | 'our_error' | 'gov_refusal' | 'gov_fee_change' | 'duplicate' | 'goodwill';
  lines: { kind: FeeKind; travelerRef: string; amountMinor: number }[];   // each more than zero, one per traveler and kind
  recordedBy: string; recordedAt: string; note?: string }
refundRecordSchema, refundLineSchema
refundProblems(refund, chargedLines, earlierRefundLines?): string[]   // never more than what is left on a line
refundRecordedEvent(record): RefundRecordedEvent
```

There is no refund API. At launch the admin refunds in the gateway dashboard and records it with this shape.
