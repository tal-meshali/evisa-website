# Review: Payments and compliance squad

Scope: `packages/payments`, `packages/emails`, `packages/legal`, with `docs/squads/payments-compliance/DESIGN.md`
and `ASSUMPTIONS.md`. Reviewed on 2026-11-29 by reading all source and by running adversarial inputs
through the public API in a throwaway Vitest file (removed afterwards; no code in the packages was changed).

## Verdict: approve with fixes

The design is sound and the hard parts are right: HMAC over `"<t>.<rawBody>"` with a constant-time compare,
a signed timestamp with a two-sided window, strict schemas that refuse a third fee kind, card keys and
non-ILS currency, HTML escaping everywhere it was tried, a tiny `decision_ready` payload, and legal drafts
that carry a banner and visible pending tokens. No forged webhook was accepted. No `<script>` payload
reached any HTML output unescaped.

Three things must be fixed before the app squads rely on these packages (B1 to B3). Each is small and local.

## Commands run

| Command | Result |
|---|---|
| `pnpm --filter @evisa/payments typecheck` | pass |
| `pnpm --filter @evisa/payments test` | 43 passed |
| `pnpm --filter @evisa/emails typecheck` | pass |
| `pnpm --filter @evisa/emails test` | 45 passed |
| `pnpm --filter @evisa/legal typecheck` | pass |
| `pnpm --filter @evisa/legal test` | 74 passed |

Are the tests meaningful? Mostly yes: they test behaviour (tampered body, moved timestamp, re-signed replay,
merged line, zero government fee, unknown keys, parameters changing the text), not implementation. The gaps
are that the guard tests only use inputs the guard already catches, the production check is tested only for
the exact string `production`, there is no test for a retry after a downstream failure, and the legal
"private service" test skips two pages (see S9). Each finding below names the missing test.

## Blockers

### B1. The email passport-data guard is easy to defeat through four free-text channels
Ground rule 5 is a hard check. The payload types have no passport fields, which is the real protection, but
four channels accept arbitrary text and the run-time guard misses common shapes.

Files: `packages/emails/src/guard.ts:7-15`, `packages/emails/src/types.ts:31-32, 63, 89-91, 107`,
`packages/emails/src/render.ts:178-185`.

Reproductions (all render without error; output checked):

| Channel | Input that passes | Why |
|---|---|---|
| `action_needed.items[].fieldLabel` | `Passport 12 34 56 78`, `Passport no A1 23 45 67`, `Passport N-12-34-56-7` | Only a run of 3 digits is refused; spaced or hyphenated digits pass |
| same | `birth 1 Jan 90`, `Birthday 12 08 74`, `תאריך לידה 12 08 74`, `Passport １２３４５６７８` (full-width digits) | `DOB_LABEL_SHAPE` has no bare `birth`; `DATE_VALUE_SHAPE` needs `-/.` separators; no Hebrew; `\d` is ASCII only |
| same | `Name is DAVID COHEN not DAVD` | A label can carry a name and an agent's free text, which the schema comment says it cannot |
| `destinationName` (all four emails) | `Morocco 1974-08-12`, `Morocco 12/08/1974` | A date without a label is not a finding |
| same | `Morocco ABC1234567`, `Morocco C01X00T47`, `Morocco AB123456`, `Morocco 12 345 678` | `PASSPORT_NUMBER_SHAPE` needs 0 to 2 letters then 7 to 9 digits in one run |
| same | `Morocco p<isrcohen<<david`, `Morocco L898902C36UTO6908061F` | MRZ shape is upper-case only, and a fragment with no `<` filler is not matched |
| same | `Morocco (APPROVED)` on `decision_ready` | The outcome can ride in the destination name, into the body |
| `filed.governmentReferences` | `['12345678', 'DOB 12.08.1974', 'P COHEN DAVID 1974-08-12']` | Not scanned at all; the regex allows letters, digits, spaces, `.`, `/`, `-` |
| `orderUrl`, `fixUrl`, `signInUrl`, `resumeUrl` | `http://evil.test/x?passport=12345678&dob=1974-08-12` | URLs are not scanned, any host is accepted, `http:` is accepted, and `https://example.test@evil.test/` passes |

Suggested fix (close the channels instead of growing the regexes):
- `destinationName`: letters, spaces, `'`, `-` and `.` only (`/^[\p{L}][\p{L} .'-]*$/u`), or better take the
  ISO alpha-2 code and look the name up, so it is never free text.
- `fieldLabel`: no digits at all and no control characters, or take field keys and resolve labels from the
  country config. Add `birth` and Hebrew wording to the label shape if free labels stay.
- `governmentReferences`: no spaces, at most 40 characters, and run `findPassportData` plus
  `DATE_VALUE_SHAPE` on it. The service layer should also refuse a reference equal to any passport number
  on the order (request to Backend; this package cannot know the number).
- Links: require `https:` unless the host is `localhost` or `127.0.0.1`, refuse userinfo, and take an
  `allowedOrigin` (from `brand.domain` or a parameter) that the link must match. Scan the query string with
  the passport and date shapes; sign-in tokens should be in the path or be base64url, which the origin check
  makes safe to leave unscanned.
- Normalise before scanning: NFKC, strip spaces and hyphens between digits, upper-case for the MRZ shape.
- Add each row of the table above as a test case.

### B2. Legal pages print pending decisions as settled text and do not list them as pending
The README says a page with pending items must not be published as final, so `pending` is the publish gate.
With today's `POLICY` values these sentences render with no pending entry (checked: `pending` on `privacy`,
`terms` and `pricing` has no item for decisions 4, 5 or the service-fee VAT):

| Rendered sentence | Source | Open item it presents as decided |
|---|---|---|
| "deleted 30 days after the trip ends", "90 days after the refusal", "after 30 days", "kept for 7 years" | `engine.ts:70-73`, `pages/public.ts:152-155, 347` | Decision 5 (Tal) |
| "We keep the service fee, because the work of checking and filing was done. ... we file the application again once with no second service fee." and "We refund both the government fee and the service fee in full." | `engine.ts:88-116` | Decision 4 (Tal) |
| "we absorb a difference of up to 10% of the government fee" | `engine.ts:117`, `pages/public.ts:217, 264` | Decision 4 (Tal) |
| "The service fee includes VAT at 18%." | `engine.ts:77-80` | Decision 1: the accountant decides how VAT applies to the service fee too, and whether prices are VAT-inclusive (the squad's own A2, A3) |
| "It is not directed at people in the European Union." | `pages/public.ts:148` | Decision 6 (Tal); hard-coded, not a parameter |

`ASSUMPTIONS.md` says a default that would appear in customer-facing text "is left visibly open instead".
That holds for missing values but not for the `POLICY` defaults, because the package cannot tell a default
from a confirmed value.

Suggested fix: add `confirmed?: { retention?: boolean; refunds?: boolean; vatServiceFee?: boolean; passportsServed?: boolean }`
to `LegalParams` (default all false). While a group is unconfirmed, keep the number in the text but record a
pending item (`ctx.note`) such as `owner: 'tal', what: 'retention periods are plan defaults (decision 5)'`,
and mark the sentence, for example "30 days [PENDING TAL: confirm, decision 5]". Make the EU sentence a
parameter (`notDirectedAtEu?: boolean | null`, null means a pending token). Add a test that rendering with
raw `POLICY` values lists decisions 1, 4, 5 and 6 as pending on every page that shows them.

### B3. A webhook retry after a downstream failure is refused as `replayed`, and the README tells the app to answer 200
Files: `packages/payments/src/stub.ts:258-264`, `packages/payments/README.md:60`,
`docs/squads/payments-compliance/ASSUMPTIONS.md` (choice 4).

`verifyWebhook` records the event id as seen before the app has processed it. Reproduction:

```ts
const d = await g.completeStubCharge(ref, 'pay');
await g.verifyWebhook(d.rawBody, d.headers);   // ok; now the app's markPaid() throws (database down), route answers 500
await g.verifyWebhook(d.rawBody, d.headers);   // retry: throws WebhookVerificationError code 'replayed'
```

Following the README the route answers 200 to `replayed`, the sender stops retrying, and the order is never
marked paid although the traveler paid. The guard also gives no protection where it would matter: the same
delivery is accepted by a second `StubGateway` instance (checked), and Next.js route handlers, serverless
instances and restarts all give a fresh instance. The only reliable replay defence is the service layer's
idempotency, which `packages/db/src/services/payments.ts` already has on `providerRef` and event `id`.

This is the stub, but it is the reference implementation the real adapter will copy, so it must be right.

Suggested fix: remove the in-memory `seenEvents` guard from `verifyWebhook` (keep the timestamp window), drop
the `replayed` code or keep it only for an optional `ReplayStore` the app passes in and commits after
processing, and change the README to: verification failure 400, processing failure 5xx so the sender
retries, duplicate detected by the service layer 200. Add a test for "verify, fail downstream, retry succeeds".

## Should-fix

### S1. The production guard on the stub fails open
File: `packages/payments/src/factory.ts:51`. The check is `env.NODE_ENV === 'production'`. Reproduction:
`createGateway({ PAYMENT_GATEWAY: 'stub', PAYMENT_WEBHOOK_SECRET: 'changeme' })` (NODE_ENV unset) and
`NODE_ENV: 'Production'` both return a working stub. `new StubGateway({...})` has no check at all
(`stub.ts:133-142`), and neither do `renderStubCheckoutPage` or `completeStubCharge`. Anyone who opens the
stub checkout link can press "Pay (test)" and the order is marked paid with no money taken.
Fix: allow the stub only when `NODE_ENV` is exactly `development` or `test`, or when
`PAYMENT_STUB_ALLOW_IN_PRODUCTION=1`; put the same check in the `StubGateway` constructor (taking `env` or an
explicit `allowLive: false` option); require a secret of 32 or more characters when the override is used.
Request to the site squad: the `/stub-gateway/*` routes must return 404 unless `gateway.describe().live === false`
and the same condition holds.

### S2. `createMailer` silently uses the dev file transport in production
File: `packages/emails/src/mailer.ts:130-136`. `createMailer({ NODE_ENV: 'production' })` returns a
`FileMailer` writing to `.data/outbox`. No email is sent, nothing fails, and sign-in codes and links are
written to disk in clear text. `MailerEnv.NODE_ENV` is declared and never read.
Fix: when `NODE_ENV` is not `development` or `test`, throw unless an explicit `MAIL_ALLOW_DEV_TRANSPORT=1` is set.

### S3. Hidden per-instance state breaks across Next.js route handlers
Files: `packages/payments/src/stub.ts:131, 139`, `packages/payments/README.md:111`.
The README's wiring example calls `createStubGateway(process.env)` with no store. Reproduction: two calls to
`createStubGateway({ PAYMENT_WEBHOOK_SECRET })`; `a.createCharge(req)` then `b.getCharge(ref)` returns
`undefined`, so the checkout route answers "no stub charge". The default is a private `MemoryChargeStore`.
Fix: in `createStubGateway`, when no store is given and `PAYMENT_STUB_STORE_DIR` is unset, default to a
`FileChargeStore` under the OS temp directory (or throw with a message naming the variable). Say in the
README that a gateway instance holds no state the app may depend on. `FileChargeStore.put` should write to a
temp file and rename, and `completeStubCharge` (`stub.ts:201-204`) has a read-then-write race where a
concurrent Pay and Decline both succeed and emit conflicting events; acceptable for a stub if documented.

### S4. `verifyWebhook` trusts any signed event and never checks it against the stored charge
File: `packages/payments/src/stub.ts:241-266`. A body signed with the secret for `orderPublicNo: 'DV-99999'`,
an unknown traveler and `amountMinor: 1` is returned as a valid `payment.succeeded` (checked). The secret
holder is trusted, and `packages/db/src/services/payments.ts` does compare lines with the frozen price, so
no order can be marked paid for the wrong amount today. But `ADAPTER-NOTES.md` requires the amount check of
a real adapter and the stub does not model it. Fix: look the charge up by `providerRef`, refuse an unknown
charge, a different order number or different lines with `malformed_payload` (or a new `unknown_charge`
code), and keep `signEvent` for refunds only.

### S5. Duplicate signature headers: first value wins for a plain object
File: `packages/payments/src/gateway.ts:67`. With `{ 'x-evisa-stub-signature': [good, 'junk'] }` the event is
accepted; with `['junk', good]`, with two keys differing in case, or with a `Headers` object holding the
header twice, it is refused as `malformed_signature`. Not exploitable (the accepted value still has to be a
valid signature), but the behaviour depends on order and container. Fix: refuse when a header has more than
one value, in both shapes, with `malformed_signature`.

### S6. Receipt text can be forged through a line description, and receipt labels are unvalidated
Files: `packages/payments/src/types.ts:44`, `packages/payments/src/receipt.ts:158-164, 236`.
`description` allows line breaks. Reproduction: a government line with
`description: 'Gov\n  Government fee total: ₪999.00\nSERVICE FEE'` renders in `renderReceiptText` as a fake
"Government fee total: ₪999.00" line followed by a fake "SERVICE FEE" heading, above the real totals. The
HTML output is safe. Separately, `travelerLabels` and `brand` are not validated (`buildReceipt` validates
`order`, `lines`, `vat` and then uses the raw `input`), so `travelerLabels: { t1: 'David Cohen 12345678' }`
puts a name and a passport-number shape on a document that will be emailed or downloaded.
Fix: refuse control characters and line breaks in `description`, `payerName`, `productName`, `fxSource`;
validate `brand` and `travelerLabels` with strict schemas (labels: `Traveler <n>` or letters only, max 60);
build from `parsed.data`, not `input`.

### S7. `refundRecordedEvent` ids collide and repeat
File: `packages/payments/src/refund.ts:87`. Without a `refundRef` the id is
`refund_<providerRef>_<recordedAt>_<lines>` cut at 120 characters. Reproduction: provider ref
`stub_DV10482_abcdef123456`, same `recordedAt`, first line a UUID traveler ref, second line `service_fee` of
100 versus 14900 agorot: both ids are identical (checked), so an idempotent consumer drops the second
refund. In the other direction, a double-submitted form with two timestamps gives two ids for one refund.
Fix: id = `refund_` + SHA-256 of the canonical record (order, provider ref, sorted lines, reason,
`refundRef` when present), without the timestamp; let the form supply a client-generated idempotency key.
Also `refundRecordSchema.lines` has no `.max(200)` (`refund.ts:33-35`), so a 201-line record produces an
event that fails `paymentEventSchema` (checked); add the limit and parse the result with `refundRecordedSchema`.

### S8. Internal legal documents are served by the same function as public ones
File: `packages/legal/src/index.ts:80-102`. `getLegalPage('breach-runbook', params)` works for any caller, so
the obvious site route `/legal/[slug]` guarded by `isLegalSlug` publishes the breach runbook and the data
request procedure. The README warns about listing, not about fetching.
Fix: `getLegalPage(slug, params, { audience })` that throws when the page's audience differs, with
`'public'` as the default; or two functions (`getPublicLegalPage`, `getInternalDocument`) and
`isPublicLegalSlug`.

### S9. Two public legal pages do not say the service is private
Files: `packages/legal/src/pages/public.ts:277-291` (sub-processors), `293-324` (accessibility).
Rendered output of both has no "not a government website" statement (checked with a regex over all ten
pages). The test at `legal.test.ts:263` covers only "every public page that names the brand" with its own
filter. Fix: append the same closing line the refund page has (`public.ts:231`) to both, or have
`getLegalPage` append `notGovernmentLine(brand.name)` to every public page, and make the test loop over
`listLegalPages('public')` with no filter.

### S10. Legal sentences written as settled fact that the plan does not state
Each needs the lawyer (or Tal) and should become a pending token or a parameter until confirmed.

| Where | Sentence | Problem |
|---|---|---|
| `pages/public.ts:117, 345` | "You are not legally required to give us any data." | A legal conclusion. The plan only says the notice states "whether it is required" |
| `pages/public.ts:32` | "You must be an adult to place an order." | Not in the plan (the squad lists it as L11, but the text is unmarked) |
| `pages/public.ts:205` | "Governments do not normally return their fee after a refusal, so we cannot refund a government fee that we have already paid for you." | A factual claim about governments that nobody checked, and a refund rule that is not in `POLICY.refunds` |
| `pages/public.ts:199` | "Once we have filed, the government fee has been paid to the government." | Not true for a zero fee, and payment timing per portal is unverified |
| `pages/public.ts:221` | "A duplicate payment is refunded in full." | A refund rule with no parameter (listed in ASSUMPTIONS choice 11, unmarked in the text) |
| `pages/public.ts:213` | "A mistake in the details or documents you gave us is not our mistake" | Allocates liability; belongs with the liability clause |
| `pages/public.ts:171` | "We cannot delete the limited record ... before its period ends" | Whether a deletion request can be refused for that record is a lawyer question |
| `pages/public.ts:83` | "The version that applies to an order is the one shown when you paid." | Contract-law claim |
| `pages/public.ts:102` | "under the Israeli Privacy Protection Law, including its Amendment 13 ... We treat passport scans ... as especially sensitive data" | The plan marks the classification as assumed. Acceptable as "we treat", but the lawyer should confirm the law's name and the sentence |
| `pages/public.ts:225` | "Refunds go back to the payment method you used ... depends on your card issuer." | Depends on the gateway, which is not chosen |
| `pages/public.ts:290` | "We update this page before a new provider starts handling personal data." | A commitment nobody has agreed to |
| `pages/public.ts:303-309` | "Every form can be completed with a keyboard ...", "Colour is never the only way information is shown." | Stated as done. The accessibility pass is phase 4 and has not happened; the package cannot know. Reword as aims or make the list a parameter filled after the review |
| `pages/internal.ts:47` | "Our working rule from the plan: a severe security incident is reported to the Authority immediately." | The plan contains no such rule (it says only "a written breach runbook"). The sentence invents a duty and attributes it to the plan |
| `pages/internal.ts:94` | "The plan treats seeing and correcting one's data as legal rights under the Israeli Privacy Protection Law" | The plan does not say this |

### S11. The consent hash is a 32-bit non-cryptographic hash
File: `packages/legal/src/engine.ts:192-199`. `contentHash` (FNV-1a, 8 hex characters) is what the consent
record stores to prove which wording was shown. Collisions are easy to construct, which weakens it as
dispute evidence. Fix: SHA-256 hex (Web Crypto or `node:crypto`; both work in server components). Also
`COLLECTION_NOTICE().contentHash` hashes the six items only (`index.ts:141`) while `getLegalPage` hashes the
full markdown, so the same notice has two different hashes; document which one the consent record stores.

### S12. Guard patterns collide with legitimate content
File: `packages/emails/src/guard.ts:7`. `findPassportData` reports a passport number for an order number
with 7 to 9 digits (`DV-1048212`; the contract allows "5 or more digits") and for an exchange rate such as
`3.7512345`. Today only the fixture test scans full renders, so nothing breaks at run time, but the guard
test will start failing on real data shapes, and anyone who adds a full-render scan at send time (a good
idea) will block real emails. Fix: exclude a `DV-` prefix and a preceding `.` in the lookbehind, cap
`fxRate` at 6 decimals in the schema, and add both as negative test cases.

## Nits

- `packages/payments/src/signature.ts:17-19`: bytes are decoded with a non-fatal `TextDecoder`, then the
  HMAC runs over the string. A body with a UTF-8 BOM prefix verifies with the original signature (checked),
  and invalid byte sequences collapse to U+FFFD. Compute the HMAC over the bytes, and decode with `{ fatal: true }`.
- `packages/payments/src/types.ts:26-28`: `travelerRef` accepts `A1234567`. "Never a passport number" is a
  comment only. Requiring a UUID would make it a check.
- `packages/payments/src/types.ts:40-46`: a zero government line next to a service line described as
  "Service fee incl. government fee" is accepted. The package cannot know the real fee; the service layer's
  comparison with the frozen price lines is the control. Worth one sentence in the README.
- `packages/payments/src/types.ts:23`: order number has no upper length. `original.currency` may be `ILS`
  and `fxRate` may be `0`.
- `packages/payments/src/stub.ts:302-309`: `actionUrl: 'javascript:alert(1)'` is escaped but kept as the form
  action. It is app-supplied; restrict to a relative path or http(s).
- `packages/payments/src/stub.ts:162`: `providerRef` is predictable from the request. Fine for a stub; say so.
- `packages/payments/src/receipt.ts:119-122`: the comment says integer arithmetic, but the division is
  floating point before `Math.round`, and `ratePct: 17.999` is accepted and printed. Use integer division
  with explicit half-up, and require the rate in hundredths of a percent as an integer.
- `packages/payments/src/receipt.ts:186-192`: only the government section's pending note is added to
  `notices`; a pending service-fee treatment has no way to be expressed (`appliesToServiceFee` is not nullable).
- `packages/payments/src/receipt.ts:230`: `paidAt` is printed as a raw ISO instant; show an Asia/Jerusalem date.
- `packages/emails/src/types.ts:32`: `shortText` allows line breaks inside the string. `destinationName:
  'Morocco\r\nBcc: x@evil.test'` and a `brand.name` with CRLF render, and the CRLF reaches the subject for
  `sign_in_code` and `resume_link`. The mailers refuse it at send time, so there is no injection, but the
  failure is late. Refuse control characters in the schema and in `emailBrandSchema`.
- `packages/emails/src/types.ts:20-28`: `emailBrandSchema` is not strict, while the file comment says every schema is.
- `packages/emails/src/render.ts:283`: `lang="en" dir="ltr"` is fixed and there is no locale parameter;
  strings are inline, not in a messages module (CONTRACTS conventions). Listed by the squad as T12.
- `packages/emails/src/render.ts:35-46` and `packages/payments/src/money.ts`: duplicated formatter, on
  purpose; the emails copy drops the minus sign for negative amounts.
- `packages/emails/src/mailer.ts:97`: the outbox file name uses `message.kind` unchecked; it is typed, but a
  cast value with `/` would escape the directory.
- `packages/legal/src/engine.ts:75`: `chargeCurrency: 'USD'` renders "You pay one amount in USD." with no
  pending item. ILS is a ground rule; anything else should throw or be pending.
- `packages/legal/src/engine.ts:30-33`: `afterTripEndDays: 30.5` renders "30.5 days". Require integers.
- `packages/legal/src/engine.ts:150-157`: country `name` and `officialUrl` go into a markdown table unescaped
  (`X | <script>` breaks the table and `javascript:alert(1)` becomes an autolink). Values come from config,
  but validate http(s) and escape `|`, `<`, `>`. Request to the site squad: render legal markdown with raw
  HTML disabled.
- `packages/legal/src/index.ts:128-143`: `COLLECTION_NOTICE().items` carry no draft marker; a UI that lays
  out the items itself can drop the banner. Return the banner as the first item or document it as mandatory.
- `packages/legal/src/engine.ts:139`: `PRIVACY_URL` defaults silently to `/legal/privacy`.

## What was checked and held

- Forged signature (wrong secret), tampered body, moved timestamp, missing header, malformed header, stale
  and future timestamps: all refused with the right code. Signature compare uses `timingSafeEqual` on
  equal-length buffers, and the header regex pins the hex length first.
- Charge schema: third fee kind refused, `cardNumber` key refused, non-ILS refused, float, negative, NaN,
  string and over-large amounts refused, missing or duplicate fee kind per traveler refused.
- HTML: `"><script>alert(1)</script>'` in line descriptions, payer name, product name, brand fields, hidden
  field names and values, nonce, provider ref, email destination name and brand: no raw tag in the stub
  checkout page, the receipt HTML or any email HTML.
- `decision_ready`: strict schema refuses `outcome`, `fileUrl`, `governmentReference`, `attachment`; the
  body has one link and no outcome wording (subject to B1 for `destinationName`).
- All six emails carry the private-service line and company details in HTML and text.
- All ten legal pages start with the draft banner and "not legal or tax advice"; no real gateway, API detail
  or price is claimed anywhere; `ADAPTER-NOTES.md` states no gateway API facts.
- Dependency direction: none of the three packages imports `@evisa/db`, `@evisa/core` or each other.

## Questions only Tal, the accountant or the lawyer can answer

Tal
1. Retention periods (decision 5): confirm 30 days after the trip, 90 after a refusal, 30 for unpaid drafts, 7 years for the record.
2. Refund rules (decision 4): confirm "service fee kept, one free refiling when fixable" and "our error: everything back", and the 10% threshold.
3. Who pays the government fee on the free refiling? The plan does not say.
4. Is a duplicate payment always refunded in full, and do refunds always go back to the original payment method?
5. Is "not directed at people in the European Union" your decision (decision 6), and may the privacy policy say so?
6. Which email address goes on the government application (decision 3)? Two paragraphs are drafted.
7. May a staging demo ever run the stub gateway with `NODE_ENV=production`? If not, the override can be removed.
8. Should the service commit to updating the sub-processor page before a new provider starts?
9. Is the outcome really to stay out of the decision email? The back-office design asked for it; the plan says link only.

Accountant
1. Does VAT apply to the service fee at the standard rate, and are consumer prices VAT-inclusive? The receipt and the terms currently say "includes VAT at 18%".
2. How does VAT apply to the government fee we pass on, and which document covers it?
3. VAT rounding: per line or per section total, and which rounding rule?
4. Is a "payment confirmation, not a tax invoice" acceptable as the customer document, and who issues the tax document?
5. Which document does a refund need (credit invoice), and what must the refund record hold?
6. Which exchange-rate source and date must be used and shown for the government fee?
7. Is 7 years the right period for the accounting record, and which fields must it contain?

Lawyer
1. May the notice say "You are not legally required to give us any data"?
2. Minimum age to place an order.
3. Cancellation before and after filing, any cancellation fee, and whether the refusal and "not our mistake" wording is enforceable.
4. May we refuse to delete the limited record before its period ends?
5. Is "the version shown when you paid applies" valid for terms changes?
6. Are passport scans, photos and form answers "especially sensitive data", what security level applies, and is a privacy officer required?
7. Breach notification: threshold, channel, deadline and content, for the Authority and for the people affected. The runbook's "reported immediately" rule is not from the plan.
8. Are access and correction legal rights as the internal procedure says, what is the response deadline, and how are requests from someone other than the account holder handled?
9. Which accessibility standard applies, and may the statement list measures before the review has happened?
10. Does EU hosting fit Israeli transfer rules (decision 9), and what must the policy say about sending data to destination governments?
11. Liability clause, governing law and courts.
12. May a government reference number be sent by email, given it identifies an application?
