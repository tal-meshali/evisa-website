# Payments and compliance squad: design

Scope: `packages/payments`, `packages/emails`, `packages/legal`. Nothing here is legal or tax advice.
Everything that depends on Tal, the accountant or the lawyer is listed in `ASSUMPTIONS.md`.

## Shared rules across the three packages
- **No runtime import of `@evisa/core` policy.** Brand, retention, refund and VAT values arrive as function
  parameters. Each package declares its own small structural types (`ReceiptBrand`, `EmailBrand`,
  `LegalParams`) that `POLICY.brand`, `POLICY.vat` etc. satisfy as they are. The three packages do not
  import each other either, so the money formatter is duplicated on purpose (ten lines).
- **Two fees, never one line.** The fee kind is a closed enum (`government_fee`, `service_fee`). Receipts
  and emails render two sections from two separate arrays; there is no code path that sums across kinds
  except the grand total.
- **Strict schemas.** Every Zod object is strict: unknown keys are refused. That is how "no card data in our
  types" and "no passport fields in email payloads" are enforced at run time and not only in TypeScript.

## @evisa/payments
- **Line rule.** For every `travelerRef` in a charge there is exactly one `government_fee` line and exactly
  one `service_fee` line. A free government fee is a line with `amountMinor: 0`, never a missing line.
  Amounts are non-negative safe integers in agorot; the currency literal is `ILS`. A charge whose total is
  zero is refused. `refund.recorded` events are the exception to pairing: a refund may touch one line only.
- **Gateway interface.** `createCharge`, `verifyWebhook`, `describe`. Both calls are async, because a real
  adapter will need a store lookup: Israeli gateways are not known to echo our line breakdown back, so the
  adapter keeps the lines keyed by `providerRef` (`ChargeStore`) and rebuilds the event from them.
- **Stub gateway.** Redirect model. `providerRef` is derived from a hash of the request, so the same request
  gives the same reference while the charge is pending (idempotent retry); a new attempt after a finished
  charge gets a numbered suffix. Webhooks are signed `HMAC-SHA256(secret, "<t>.<rawBody>")` and carried in
  one header `x-evisa-stub-signature: t=<unix seconds>,v1=<hex>`. Verification order: header present,
  timestamp inside the window (default 300 s, both directions), constant-time signature compare, payload
  schema, then replay (event id seen before inside the window). Errors are `WebhookVerificationError`
  with a `code`, so the app can answer a replay with 200 and everything else with 400.
- **Replay guard is not idempotency.** It is in memory, per gateway instance. The service layer must still
  treat `providerRef` plus event `id` as an idempotency key when it marks an order paid.
- **Stub checkout page.** A complete HTML document with no card fields at all, labelled "Test payment page,
  no real card is charged", showing the two fee sections and three buttons that post `outcome=pay|decline|cancel`
  to an app-owned action URL. The app then calls `completeStubCharge(providerRef, outcome)`, which returns
  `{ url, rawBody, headers, redirectTo }`; the app POSTs it to its own webhook route. The package itself
  makes no network call.
- **Charge store.** `MemoryChargeStore` (tests) and `FileChargeStore` (dev: Next.js route handlers do not
  reliably share module memory, so an in-memory store can lose the charge between the redirect and the
  checkout page).
- **Factory.** `createGateway(env)` implements `stub` only. The four candidate gateways throw
  `GatewayNotConfiguredError` ("not configured: pending gateway decision"). The stub refuses to start when
  `NODE_ENV=production` unless `PAYMENT_STUB_ALLOW_IN_PRODUCTION=1`, because a fake pay page that marks
  orders paid must not go live by accident.
- **Receipt.** Built from lines, so a VAT answer changes parameters, not code. Two sections with their own
  totals. Charged amounts are treated as VAT-inclusive (assumption); VAT is computed once per section on
  the section total. When `appliesToGovernmentFee` is `null` the government section carries
  `pendingAccountant: true` and shows no VAT figure. The document calls itself a payment confirmation, not
  a tax invoice: the tax document will come from an invoicing service that is not chosen.
- **Refunds.** A `RefundRecord` type and schema (per traveler, per fee line, reason code) for the admin
  "Record refund" form, a check that a refund never exceeds what was charged on that line, and a helper
  that turns a record into a `refund.recorded` event. No refund API: at launch refunds are made in the
  gateway dashboard and recorded by hand (critique, conflict 1).

## @evisa/emails
- One internal document model per email (heading, paragraphs, lists, fee sections, one link button), rendered
  to HTML and to text from the same model, so the two cannot drift.
- Payloads identify travelers by number ("Traveler 2"), never by name. `action_needed` takes field labels
  only: no values, no agent free text. `decision_ready` takes a sign-in URL and nothing about the outcome;
  its schema is strict, so an `outcome` key is refused.
- Free-text payload fields (destination name, field labels) are scanned at render time for passport-number
  and MRZ shapes and for a date-of-birth label with a value. URLs and codes are not scanned, because a random
  token could match by chance and block a sign-in email. A bare label such as "Date of birth" is allowed in
  `action_needed` (it tells the traveler what to fix and reveals nothing); a label with a value is refused.
- The guard test renders every template from fixtures and scans subject, HTML and text.
- Every email ends with the same footer: the private-service line and the company details from `brand`.
- Mailers: `FileMailer` (`.eml` plus `.json` in a dev outbox), `ConsoleMailer`, `MemoryMailer`. No SMTP or
  provider transport: the email provider is not chosen.

## @evisa/legal
- Drafts are TypeScript string templates with `[TOKEN]` placeholders (no file reads, so they bundle in
  Next.js). `getLegalPage(slug, params)` fills them. A value that is `null`, missing, or itself a bracketed
  placeholder (as `POLICY.brand.legalName` is today) stays visible in the text as a bracketed token and is
  listed in the page's `pending` array, so the apps can show "n items pending" and a test can prove nothing
  unresolved slips through unlisted.
- Every page starts with the banner "Draft, not reviewed by a lawyer" and returns `draft: true`.
- Internal documents (breach runbook, data-request procedure) are marked `audience: 'internal'`; the
  traveler site must list only `public` pages.
- `COLLECTION_NOTICE(params)` returns both markdown and structured items (purpose, recipients, required,
  access and correction) plus a content hash for the consent record.
- Legal statements stay inside what `docs/plan.md` says, and each is worded as our practice or marked
  for the lawyer, not as a statement of what the law requires.
