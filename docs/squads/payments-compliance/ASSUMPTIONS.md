# Payments and compliance squad: assumptions and open items

Nothing in the three packages is legal or tax advice. Each item says who decides. Until then the code
runs on the default shown, and where the default would appear in customer-facing text it is left visibly
open instead.

## Waiting on Tal

| # | Open item (plan decision) | What the code does now |
|---|---|---|
| T1 | Payment gateway (2) | Only `StubGateway`. `tranzila`, `cardcom`, `payplus`, `hyp` throw "not configured: pending gateway decision". Unknowns are listed in `packages/payments/ADAPTER-NOTES.md` |
| T2 | Brand, domain, company name, number, address (7) | Taken from the `brand` parameter. Bracketed placeholders pass through and are listed as pending on legal pages |
| T3 | Email address used on government applications (3) | Terms and privacy policy have a paragraph for each answer (`applicationEmail`: `agency_mailbox` or `traveler_email`). Unset means a visible pending token |
| T4 | Refund on government refusal, refund on our error, fee-change threshold (4) | Marked pending until `confirmed.refunds` is true. Wording exists for `service_fee_kept_one_free_refiling_if_fixable`, `service_fee_refunded`, `service_fee_kept`, `full_refund`, `full_refund_or_free_refiling`. Any other value is left pending, not guessed |
| T5 | Who pays the government fee of the one free refiling (part of 4; the plan does not say) | Pending token in the refund policy (`refilingGovernmentFee`) |
| T6 | Retention periods (5) | All numbers come from parameters; none is written in a template. Until `confirmed.retention` is true each number carries a visible pending marker and is listed in `page.pending` |
| T7 | Passports served, and whether the service is directed at people in the EU (6) | `passportsServed` and `notDirectedAtEu` parameters; pending if unset, marked pending until `confirmed.marketsServed` is true. No EU sentence is hard-coded |
| T8 | Hosting region (9) | `hostingRegion` parameter; pending if unset |
| T9 | Sub-processors: gateway, invoicing, hosting, storage, email | All five read "to be chosen" until `subProcessors` is passed |
| T10 | Email provider | Only file, console and memory transports exist |
| T11 | Incident lead and contacts, date of an accessibility review | Pending tokens in the runbook and the accessibility statement |
| T13 | Duplicate payments, how refunds are paid, a commitment to update the sub-processor page first | Pending items (`approved.duplicatePayment`, `approved.refundMethod`, `approved.subProcessorUpdates`); no sentence is printed |
| T14 | May a staging demo run the stub with `NODE_ENV=production`? | Allowed only with `PAYMENT_STUB_ALLOW_IN_PRODUCTION=1` and a 32+ character secret. If the answer is no, the override can be removed |
| T12 | Hebrew (8) | Emails and legal drafts are English only. Email HTML is `lang="en" dir="ltr"`; a Hebrew version needs translated templates, not just a flag |

## Waiting on the accountant

| # | Open item | What the code does now |
|---|---|---|
| A1 | How VAT applies to the government fee we pass on, and which document covers it | `vat.appliesToGovernmentFee: null` gives `pendingAccountant: true` on the receipt's government section with no VAT figure, and a pending token in the terms and pricing pages |
| A2 | Whether the service fee is standard-rated | Follows `vat.appliesToServiceFee` (may be `null`: pending) and `vat.ratePct`. On legal pages every VAT sentence is marked pending until `confirmed.vat` is true |
| A3 | Are consumer prices VAT-inclusive | **Assumed yes.** The receipt treats charged amounts as VAT-inclusive and shows "of which VAT". If prices are VAT-exclusive, `vatIncludedIn` and the section totals change |
| A4 | Rounding: VAT per line or per section total | **Assumed per section total**, half up to the agora, in exact integer arithmetic |
| A5 | What the customer document is | **Assumed** our receipt is a payment confirmation, labelled "not a tax invoice". The tax invoice or receipt comes from the gateway's module or an invoicing service, not chosen |
| A6 | Exchange-rate source for the government fee | The line carries `fxRate`, `fxSource`, `fxDate` as given by the caller. "Bank of Israel representative rate" appears only in test data |
| A7 | Refund documents (credit invoice) | Not built. `RefundRecord` holds what was refunded and why |
| A8 | How long accounting records are kept | From `retention.accountingRecordYears` |

## Waiting on the lawyer

| # | Open item | What the code does now |
|---|---|---|
| L1 | Review of every legal page | Every page has the banner "Draft, not reviewed by a lawyer" and `draft: true` |
| L2 | Cancellation before and after filing, and any cancellation fee | Pending tokens (`cancellation.beforeFiling`, `cancellation.afterFiling`). No figure is written anywhere |
| L3 | Liability clause, governing law and courts | Pending tokens in the terms |
| L4 | Privacy officer: required or not, and who | Pending token; the plan assumes one is named |
| L5 | Time to answer a data request | `dataRequestResponseDays`; pending if unset |
| L6 | Classification of passport scans and form answers as especially sensitive data, and the security level | The privacy policy says we treat them as especially sensitive (the plan's assumption). The security level is not mentioned in public text |
| L7 | Breach notification: whether, when and how to report; notice to affected people | Two fixed pending lawyer tokens in the runbook. No reporting duty is stated |
| L8 | Data requests from someone who is not the account holder | Fixed pending lawyer token in the procedure |
| L9 | Accessibility standard and whether Israeli accessibility rules apply | Pending token; the statement lists what we do without claiming conformance |
| L10 | Whether hosting in the EU fits Israeli transfer rules (9) | Not stated in any text |
| L11 | Minimum age to place an order | Pending item in the terms (`approved.minimumAge`); no sentence is printed |
| L13 | Whether the traveler is legally required to give the data; whether a deletion request can be refused for the limited record; which terms version applies after a change; whether a paid government fee is refunded after a refusal; the privacy-law sentence | Pending items (`approved.*`). Only the privacy-law sentence has a draft, shown with a lawyer marker |
| L14 | Which data requests are legal rights | Fixed pending lawyer token in the internal procedure |
| L15 | May a government reference be sent by email | Allowed today under the conditions in choice 13 below |
| L12 | Whether the collection notice wording meets the notice duty | Covers purpose, recipients, whether required, consequences, access and correction, controller, as the plan lists |

## Choices this squad made (reversible)

1. **One government fee line and one service fee line per traveler**, also when the government charges
   per filing (Morocco family file, Sri Lanka group). The app that builds the charge must allocate a
   per-filing fee across travelers (for example on the lead traveler, zero lines on the others).
   Needs agreement with the Backend squad's quote.
2. **A charge with a total of zero is refused.** A free order would need a path that skips the gateway.
3. **The stub and the dev mail transports fail closed.** They run only when `NODE_ENV` is exactly
   `development` or `test`, or with an explicit flag (`PAYMENT_STUB_ALLOW_IN_PRODUCTION=1` plus a 32+
   character secret; `MAIL_ALLOW_DEV_TRANSPORT=1`). The apps must set `NODE_ENV` for local runs.
4. **`verifyWebhook` does not detect duplicates.** The same event verifies every time it is delivered.
   The service layer is idempotent on `providerRef` + event `id`. The route answers 200 only after the
   service layer accepted the event or recognised a duplicate, 5xx when it failed, 400 on a bad webhook.
5. **`refund.recorded` is produced from the admin's record** (`refundRecordedEvent`), not from a gateway
   notification. A record needs `refundRef` or a form-generated `idempotencyKey`; the event id is a
   SHA-256 of the record without its timestamp. Refund reason codes: `cancel_before_filing`, `our_error`, `gov_refusal`,
   `gov_fee_change`, `duplicate`, `goodwill` (from the proposal).
6. **Emails name travelers by number, never by name**, and have no greeting name.
7. **`action_needed` has no free-text message.** Field labels must be on the allow-list the caller passes
   (config field labels) and contain no digits. A bare label such as "Date of birth" is allowed.
8. **`decision_ready` says only that a decision is ready.** No outcome, no reason, no reference, no file.
   The back office design (section 12) asks for the outcome in this payload; the commander's instruction
   and the plan say sign-in link only, so the outcome is refused by the schema.
9. **The sign-in code is not in the subject line**, and is 4 to 6 digits.
10. **Money is written as `₪123.45`**; other currencies as `USD 50.00`.
11. **Legal texts that restate plan lines**: "we add no margin to the government fee" (plan default under
    Currency) and "deletion runs every night" (plan). Statements with no plan line were turned into
    pending items after review (see T13, L11, L13).
12. **No refund email and no receipt email template.** The plan names four emails; `sign_in_code` and
    `resume_link` were added by the brief.

13. **Government references in email** need three things: no spaces and at most 40 characters; the caller
    states `checkedNotPassportNumber: true` (the service layer compares with the order's passport numbers;
    request to Backend); and no passport-number, MRZ or date shape. A reference that is 7 to 9 digits
    cannot be emailed and is shown after sign-in instead.
14. **Emails need a `context`** with allowed link origins, country names and field labels. The apps build
    it once from `SITE_URL` and the country configs.
15. **Internal legal documents** are returned only with `{ audience: 'internal' }`.
16. **A `travelerRef` shaped like a passport number is refused.** A UUID is not required, so other squads'
    test ids keep working.

## Environment variables this squad reads (requests to add to `.env.example`)

`PAYMENT_STUB_CHECKOUT_URL`, `PAYMENT_STUB_STORE_DIR`, `PAYMENT_STUB_ALLOW_IN_PRODUCTION`,
`MAIL_OUTBOX_DIR`, `MAIL_ALLOW_DEV_TRANSPORT`. `NODE_ENV` must be `development` or `test` for the stub and the
dev mailers. Already listed: `PAYMENT_GATEWAY`, `PAYMENT_WEBHOOK_SECRET`, `MAIL_TRANSPORT`,
`MAIL_FROM`, `SITE_URL`.
