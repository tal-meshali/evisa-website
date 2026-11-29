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
| T4 | Refund on government refusal, refund on our error, fee-change threshold (4) | Wording exists for `service_fee_kept_one_free_refiling_if_fixable`, `service_fee_refunded`, `service_fee_kept`, `full_refund`, `full_refund_or_free_refiling`. Any other value is left pending, not guessed |
| T5 | Who pays the government fee of the one free refiling (part of 4; the plan does not say) | Pending token in the refund policy (`refilingGovernmentFee`) |
| T6 | Retention periods (5) | All numbers come from parameters; none is written in a template |
| T7 | Passports served (6) | `passportsServed` parameter; pending if unset. The privacy policy says the service is not directed at people in the EU (plan default) |
| T8 | Hosting region (9) | `hostingRegion` parameter; pending if unset |
| T9 | Sub-processors: gateway, invoicing, hosting, storage, email | All five read "to be chosen" until `subProcessors` is passed |
| T10 | Email provider | Only file, console and memory transports exist |
| T11 | Incident lead and contacts, date of an accessibility review | Pending tokens in the runbook and the accessibility statement |
| T12 | Hebrew (8) | Emails and legal drafts are English only. Email HTML is `lang="en" dir="ltr"`; a Hebrew version needs translated templates, not just a flag |

## Waiting on the accountant

| # | Open item | What the code does now |
|---|---|---|
| A1 | How VAT applies to the government fee we pass on, and which document covers it | `vat.appliesToGovernmentFee: null` gives `pendingAccountant: true` on the receipt's government section with no VAT figure, and a pending token in the terms and pricing pages |
| A2 | Whether the service fee is standard-rated | Follows `vat.appliesToServiceFee` and `vat.ratePct` |
| A3 | Are consumer prices VAT-inclusive | **Assumed yes.** The receipt treats charged amounts as VAT-inclusive and shows "of which VAT". If prices are VAT-exclusive, `vatIncludedIn` and the section totals change |
| A4 | Rounding: VAT per line or per section total | **Assumed per section total**, half up to the agora |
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
| L7 | Breach notification: threshold, channel, deadline, notice to affected people | The runbook states the plan's working rule and carries two fixed pending lawyer tokens |
| L8 | Data requests from someone who is not the account holder | Fixed pending lawyer token in the procedure |
| L9 | Accessibility standard and whether Israeli accessibility rules apply | Pending token; the statement lists what we do without claiming conformance |
| L10 | Whether hosting in the EU fits Israeli transfer rules (9) | Not stated in any text |
| L11 | Minimum age to place an order | **Assumed** the terms may say "you must be an adult to place an order" |
| L12 | Whether the collection notice wording meets the notice duty | Covers purpose, recipients, whether required, consequences, access and correction, controller, as the plan lists |

## Choices this squad made (reversible)

1. **One government fee line and one service fee line per traveler**, also when the government charges
   per filing (Morocco family file, Sri Lanka group). The app that builds the charge must allocate a
   per-filing fee across travelers (for example on the lead traveler, zero lines on the others).
   Needs agreement with the Backend squad's quote.
2. **A charge with a total of zero is refused.** A free order would need a path that skips the gateway.
3. **The stub refuses to start in production** unless `PAYMENT_STUB_ALLOW_IN_PRODUCTION=1`.
4. **`verifyWebhook` throws `replayed` for a repeated event id.** The app should answer 200 to that code.
   The guard is in memory; the service layer still needs its own idempotency on `providerRef` + event `id`.
5. **`refund.recorded` is produced from the admin's record** (`refundRecordedEvent`), not from a gateway
   notification. Refund reason codes: `cancel_before_filing`, `our_error`, `gov_refusal`,
   `gov_fee_change`, `duplicate`, `goodwill` (from the proposal).
6. **Emails name travelers by number, never by name**, and have no greeting name.
7. **`action_needed` has no free-text message.** A bare field label such as "Date of birth" is allowed;
   a label with a value is refused.
8. **`decision_ready` says only that a decision is ready.** No outcome, no reason, no reference, no file.
   The back office design (section 12) asks for the outcome in this payload; the commander's instruction
   and the plan say sign-in link only, so the outcome is refused by the schema.
9. **The sign-in code is not in the subject line**, and is 4 to 6 digits.
10. **Money is written as `₪123.45`**; other currencies as `USD 50.00`.
11. **Legal texts added without an explicit plan line**: a duplicate payment is refunded in full; refunds
    go back to the original payment method; "we add no margin to the government fee" (plan default under
    Currency); "deletion runs every night" (plan). All are for Tal and the lawyer to confirm.
12. **No refund email and no receipt email template.** The plan names four emails; `sign_in_code` and
    `resume_link` were added by the brief.

## Environment variables this squad reads (requests to add to `.env.example`)

`PAYMENT_STUB_CHECKOUT_URL`, `PAYMENT_STUB_STORE_DIR`, `PAYMENT_STUB_ALLOW_IN_PRODUCTION`,
`MAIL_OUTBOX_DIR`. Already listed: `PAYMENT_GATEWAY`, `PAYMENT_WEBHOOK_SECRET`, `MAIL_TRANSPORT`,
`MAIL_FROM`, `SITE_URL`.
