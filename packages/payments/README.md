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
- `travelerRef` is an opaque id (the application UUID), never a name or passport number. A value shaped
  like a passport number is refused.
- `description`, `fxSource` and the receipt's text fields are one line each: line breaks and control
  characters are refused, so a description cannot forge receipt lines.
- The package cannot know the real fees. A zero government line beside a service line described as
  "including government fee" passes here; the control is the service layer comparing the event's lines
  with the frozen price lines.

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

`id` on an event is unique per event, and the same event can arrive more than once. Use
`providerRef` + `id` as the idempotency key when marking an order paid.

## Gateway (`src/gateway.ts`)

```ts
interface PaymentGateway {
  createCharge(req: ChargeRequest): Promise<{ providerRef: string; redirectUrl: string }>
  verifyWebhook(rawBody: string | Uint8Array, headers: Headers | Record<string, string | string[] | undefined>): Promise<PaymentEvent>
  describe(): GatewayDescription   // { id, displayName, live, model: 'redirect', pciScope: 'SAQ A', currencies, supportsRefundApi, notes }
}
```

`verifyWebhook` throws `WebhookVerificationError` with `code`:
`missing_signature | malformed_signature | stale_timestamp | bad_signature | malformed_payload | unknown_charge | charge_mismatch`.
Pass the raw body exactly as received (`await request.text()` or the bytes), not re-serialised JSON.

`verifyWebhook` does **not** detect duplicates and keeps no memory of events. A gateway may deliver the
same event twice, and must be able to deliver it again after a failed attempt. Duplicate detection is the
service layer's job (`@evisa/db`, idempotent on `providerRef` + event `id`).

How the webhook route must answer:

| Situation | Answer | Why |
|---|---|---|
| `verifyWebhook` throws | 400 | Not a delivery we accept. Do nothing else |
| Verified, and the service layer accepted the event | 200 | Done |
| Verified, and the service layer recognised a duplicate it already handled | 200 | Done before; stop the retries |
| Verified, but the service layer failed (database down, any exception) | 5xx | The sender retries, and the retry verifies again |

Never answer 200 before the service layer has accepted the event or recognised the duplicate.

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
| `PAYMENT_STUB_STORE_DIR` | Directory for the stub's charge files. Default `<os temp dir>/evisa-stub-charges` |
| `NODE_ENV` | Must be exactly `development` or `test` for the stub. Unset, `production`, `Production`, `staging`: refused |
| `PAYMENT_STUB_ALLOW_IN_PRODUCTION` | `1` allows the stub in any other environment (staging demo with fake data). The secret must then be 32+ characters |

The stub fails closed, in the factory and in the `StubGateway` constructor: anyone who opens its checkout
link can mark an order paid without paying. The site's `/stub-gateway/*` routes should also answer 404
unless `gateway.describe().live === false`.

`overrides`: `{ store?: ChargeStore; now?: () => Date }`.

## Stub gateway (`src/stub.ts`)

```ts
new StubGateway({ webhookSecret, checkoutUrl, store?, now?, toleranceSeconds?, nodeEnv?, allowOutsideDevelopment? })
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
  Accepted within 300 seconds either side. The HMAC is over the raw bytes. More than one signature header is refused.
- After the signature, the event is checked against the stored charge: an unknown `providerRef` is
  `unknown_charge`; another order number, different lines, or a refund above what was charged is `charge_mismatch`.
  Helpers: `signWebhook(secret, rawBody, at)`, `verifyWebhookSignature({ secret, rawBody, headers, now, toleranceSeconds? })`,
  `STUB_SIGNATURE_HEADER`, `DEFAULT_TOLERANCE_SECONDS`.
- Stores: `ChargeStore` (`get`, `put`), `MemoryChargeStore`, `FileChargeStore(dir)`.
- `StubChargeError` codes: `unknown_charge | already_completed | invalid_outcome | invalid_action_url`.
  `actionUrl` must be a path starting with `/` or an http(s) URL.
- A gateway instance holds no state. Everything is in the `ChargeStore`, so every route handler can build
  its own instance from the same environment. `createStubGateway` always uses a `FileChargeStore`
  (written atomically). `new StubGateway(...)` without a store uses memory: tests only.
- `providerRef` is derived from the request, so it is predictable. Fine for a stub only.
- Known limit: Pay and Decline pressed at the same instant can both pass (read, then write).

Wiring in an app (three routes). Each route may build its own gateway: charges live in files under
`PAYMENT_STUB_STORE_DIR` (set it, for example `.data/stub-charges`; the default is the OS temp directory).

```ts
// .env: PAYMENT_GATEWAY=stub  PAYMENT_STUB_STORE_DIR=.data/stub-charges  NODE_ENV=development
const gateway = createStubGateway(process.env);                                 // FileChargeStore, shared by all routes
// 1. start payment
const { providerRef, redirectUrl } = await gateway.createCharge(request);       // then redirect
// 2. GET  /stub-gateway/checkout?ref=...
const html = await gateway.renderCheckoutPage(ref, { actionUrl: '/stub-gateway/complete' });
// 3. POST /stub-gateway/complete  (form fields: ref, outcome)
const d = await gateway.completeStubCharge(ref, outcome);
await fetch(d.url, { method: 'POST', headers: d.headers, body: d.rawBody });    // then redirect to d.redirectTo
// webhook route
let event;
try { event = await gateway.verifyWebhook(await request.text(), request.headers); }
catch { return new Response('bad webhook', { status: 400 }); }
try { await markPaidFromEvent(db, actor, event); }          // idempotent on providerRef + event.id; a duplicate is not an error
catch { return new Response('try again', { status: 500 }); } // the sender retries; the retry verifies again
return new Response('ok', { status: 200 });
```

## Receipt (`src/receipt.ts`)

```ts
buildReceipt({ order, lines, vat, brand?, travelerLabels? }): Receipt
renderReceiptText(receipt): string
renderReceiptHtml(receipt): string      // plain fragment, one <section data-fee-kind> per fee
vatIncludedIn(grossMinor, ratePct): number   // exact integer arithmetic, half up
formatPaidDate(isoInstant): string           // "1 December 2026", Asia/Jerusalem
```

- `order: { publicNo, paidAt, payerEmail, payerName?, providerRef?, productName? }`
- `vat: { ratePct, appliesToServiceFee: boolean | null, appliesToGovernmentFee: boolean | null }` (pass `POLICY.vat`).
  `ratePct` has at most two decimals. `null` on either fee flags that section `pendingAccountant`.
- `travelerLabels`: `Traveler <n>` or letters only (no digits), at most 60 characters. The input is strict
  and the receipt is built from the validated copy.
- `brand: { name, legalName, companyNumber, address, supportEmail }` (pass `POLICY.brand`)
- `Receipt` has `governmentFees` and `serviceFees`, each `{ kind, title, lines, totalMinor, vat }`,
  plus `totalMinor`, `pendingAccountant`, `notices`, `documentKind: 'payment_confirmation'`, `isTaxInvoice: false`.
- `vat.treatment` is `included` (with `vatMinor`, `netMinor`), `none`, or `pending_accountant`.
  `appliesToGovernmentFee: null` gives `pendingAccountant: true` and no VAT figure on that section.
- Charged amounts are treated as VAT-inclusive, and VAT is worked out on each section total
  (assumption, see `docs/squads/payments-compliance/ASSUMPTIONS.md`).

## Refund record (`src/refund.ts`)

```ts
interface RefundRecord { orderPublicNo; paymentProviderRef; refundRef?; idempotencyKey?; currency: 'ILS';   // refundRef or idempotencyKey is required
  reasonCode: 'cancel_before_filing' | 'our_error' | 'gov_refusal' | 'gov_fee_change' | 'duplicate' | 'goodwill';
  lines: { kind: FeeKind; travelerRef: string; amountMinor: number }[];   // each more than zero, one per traveler and kind, at most 200
  recordedBy: string; recordedAt: string; note?: string }
refundRecordSchema, refundLineSchema
refundProblems(refund, chargedLines, earlierRefundLines?): string[]   // never more than what is left on a line
refundRecordedEvent(record): RefundRecordedEvent
refundEventId(record): string   // 'refund_' + SHA-256 of order, payment, refundRef, idempotencyKey, reason, sorted lines
```

There is no refund API. At launch the admin refunds in the gateway dashboard and records it with this shape.
The event id does not include the time of recording: a form submitted twice (same `refundRef` or the same
`idempotencyKey`, generated once when the form opens) is one refund, and two different refunds never share an id.
