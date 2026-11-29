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
  one header `x-evisa-stub-signature: t=<unix seconds>,v1=<hex>`, with the HMAC over the raw bytes.
  Verification order: exactly one header, timestamp inside the window (default 300 s, both directions),
  constant-time signature compare, payload schema, then the event is checked against the stored charge
  (unknown reference, other order number or different lines are refused). Errors are
  `WebhookVerificationError` with a `code`.
- **No replay guard in the gateway (changed after review, B3).** `verifyWebhook` keeps no memory of events.
  A retry after a downstream failure must verify again, and an in-memory list protects nothing across
  route handlers, instances and restarts. Idempotency on `providerRef` plus event `id` is the service
  layer's job. The route answers 400 on a verification failure, 5xx when the service layer fails (so the
  sender retries), and 200 only after the service layer accepted the event or recognised a duplicate.
- **Stub checkout page.** A complete HTML document with no card fields at all, labelled "Test payment page,
  no real card is charged", showing the two fee sections and three buttons that post `outcome=pay|decline|cancel`
  to an app-owned action URL. The app then calls `completeStubCharge(providerRef, outcome)`, which returns
  `{ url, rawBody, headers, redirectTo }`; the app POSTs it to its own webhook route. The package itself
  makes no network call.
- **Charge store.** The gateway instance holds no state; everything is in the `ChargeStore`.
  `createStubGateway` always uses a `FileChargeStore` (`PAYMENT_STUB_STORE_DIR`, default the OS temp
  directory, atomic writes), because Next.js route handlers do not share module memory.
  `MemoryChargeStore` is for tests that build the gateway by hand.
- **Factory.** `createGateway(env)` implements `stub` only. The four candidate gateways throw
  `GatewayNotConfiguredError` ("not configured: pending gateway decision").
- **The stub fails closed (changed after review, S1).** It is built only when `NODE_ENV` is exactly
  `development` or `test`, or with `PAYMENT_STUB_ALLOW_IN_PRODUCTION=1` and a secret of 32+ characters.
  The same check is in the `StubGateway` constructor. Unset, `Production` and `staging` are all refused.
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
- **No free text reaches an email (changed after review, B1).** Growing the regexes was the wrong fix;
  the channels are closed instead. `renderEmail` takes a required `context`: links must be https on an
  allowed origin with no user part; `destinationName` must be on the caller's list of country names;
  every `fieldLabel` must be on the caller's list of config field labels; both are also letters-only
  shapes with no digits. A government reference is `{ reference, checkedNotPassportNumber: true }`, has no
  spaces, and is refused when it has a passport-number, MRZ or date shape. The patterns are a second line
  of defence: they normalise full-width digits and digits split by spaces or hyphens, skip web addresses,
  and ignore `DV-` order numbers and decimals. A bare allow-listed label such as "Date of birth" is
  allowed in `action_needed` (it tells the traveler what to fix and reveals nothing).
- The dev mail transports fail closed like the stub gateway (S2): `development` or `test` only, or
  `MAIL_ALLOW_DEV_TRANSPORT=1`.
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
- **Plan defaults are not decisions (changed after review, B2).** The package cannot tell a `POLICY`
  default from a confirmed value, so `params.confirmed` has one flag per group (retention, refunds, VAT,
  markets served), all false by default. An unconfirmed value is still printed but followed by a visible
  `[PENDING ...: confirm ...]` marker and listed in `pending`. The EU sentence is a parameter.
- **Legal positions need sign-off (S10).** Nine statements that are legal conclusions or commitments are
  pending items until approved wording is passed in `params.approved`. Three more were removed, and the
  accessibility measures are worded as aims.
- Internal documents (breach runbook, data-request procedure) are `audience: 'internal'`.
  `getLegalPage` serves them only to a caller that passes `{ audience: 'internal' }` (S8), so a public
  `/legal/[slug]` route cannot publish them by accident. Every public page ends with the private-service line.
- `COLLECTION_NOTICE(params)` returns both markdown and structured items (purpose, recipients, required,
  access and correction) plus a SHA-256 content hash for the consent record, the same hash as the notice page.
- Legal statements stay inside what `docs/plan.md` says, and each is worded as our practice or marked
  for the lawyer, not as a statement of what the law requires.
