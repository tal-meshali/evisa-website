# Backend squad: assumptions

What `@evisa/core` and `@evisa/db` assume where the plan, CONTRACTS or a pending decision left a gap.
Each one is a default that can be changed in one place. Items marked **Tal** need a business decision;
items marked **squad** need another squad to act.

## Time and deadlines

| Assumption | Where to change |
|---|---|
| Working time is Sunday to Thursday, 09:00 to 17:00, Asia/Jerusalem. The promise clock counts only those hours. There is no holiday calendar, so Israeli holidays count as working days. **Tal**: confirm hours; decide whether holidays must be excluded before launch. | `POLICY.workWeek`; `packages/core/src/worktime.ts` |
| `filingPromiseHours` counts **working** hours (Sunday to Thursday, 09:00 to 17:00), so 24 means three working days, not one calendar day. **Tal** (review N9): confirm this is the promise shown to travelers. | `packages/core/src/deadline.ts` |
| The country's last safe filing moment is the 17:00 cutoff of the last working day on or before (arrival minus `latestDaysBeforeArrival`). | `packages/core/src/deadline.ts` |
| The filing deadline shown to staff is the earlier of the promise and the last safe moment. While an application waits for the traveler the promise clock is paused and only the last safe moment counts. A promise already overdue when paused stays overdue. | same |
| The promise clock pauses when any traveler of the order is in `needs_info` and resumes when none is. | `packages/db/src/services/backoffice.ts` |
| `orders.paid_at` is our own clock at the moment the payment event is processed. The gateway's time is stored separately in `payments.occurred_at`. | `services/payments.ts` |
| Dates are plain `YYYY-MM-DD` strings with no time zone. "Today" in the queue filters is the date in Asia/Jerusalem. | `packages/core/src/timing.ts` |

## Money

| Assumption | Where to change |
|---|---|
| Every traveler has exactly one government-fee line and one service-fee line. A fee charged per filing or per order sits on the lead traveler of that filing or order; the others carry a zero line. | `packages/core/src/fees.ts` |
| The caller supplies exchange rates. Conversion to shekels rounds half up to the agora, per line. Nothing in these packages fetches a rate. **squad** (traveler site): a real rate source is a launch blocker. | `convertToIls` |
| VAT is not computed. Amounts are stored as charged. **Tal** (decision 1, accountant): whether VAT applies to the passed-on government fee and whether prices include it. | `POLICY.vat` is read by nobody yet |
| A payment must match the frozen price line for line, with no line repeated. Any difference refuses the event; the order is not paid. The charge is then recorded as an `unmatched` payment row and an admin is alerted to refund it at the gateway (refunding is a person's job; no refund API). | `services/payments.ts` |
| `recordRefund` and `recordGovFeePayment` record what a person did elsewhere (gateway dashboard, government portal). They move no money. | |
| Refund reason codes are `cancel_before_filing`, `our_error`, `gov_refusal`, `gov_fee_change`, `duplicate`, `goodwill`. Refund rules themselves (who gets what) are not enforced beyond "never more than the line". **Tal** (decision 4). | `REFUND_REASON_CODES` |
| A frozen price does not expire by time. It is dropped when anything that affects the price changes (trip, product, travelers, date of birth, nationality), and `startPayment` always re-quotes and compares with the total the traveler saw. After payment a change of date of birth or nationality (only possible through an info request) does not change what was charged; it alerts an admin. | `services/orders.ts` |

## Orders, travelers, filings

| Assumption | Where to change |
|---|---|
| At most 50 travelers per order (2026-12-25). What a portal takes in one request is `portal.maxGroup`; a larger order is filed in parts. | `MAX_ORDER_TRAVELERS` in `@evisa/core` `filing.ts` |
| Only nationalities in `POLICY.nationalitiesServed` (now `ISR`) can order, and the product must list the nationality. Nationality is per order, not per traveler. **Tal** (decision 6). | `createDraftOrder` |
| Filings and their step lists are created at payment, from the country's filing unit, in traveler order. Travelers cannot be added or removed after payment. | `markPaidFromPaymentEvent` |
| An unpaid order follows the newest config (re-pinned on resume and at price freeze). A paid order uses exactly the version it was paid under, loaded with `getCountryVersion`; if that version cannot be loaded the call refuses `config_version_unavailable`. **squad** (countries): keep every version that a paid, unpurged order may still use in the registry. | `configFor` in `services/internal.ts` |
| After payment the traveler can change only what an agent asked for in an open info request. A trip change sends travelers already marked ready back to draft. | `services/orders.ts` |
| Steps are ticked strictly in order. Only the last ticked step can be undone, and nothing can be undone after "submitted". | `tickFilingStep` |
| A government reference is 1 to 100 characters, unique across filings, and not a passport number of the order. | `setGovernmentReference` |
| A decision cannot be corrected once recorded (the table is insert-only). A wrong decision needs a developer and a written reason. **Tal**: is an admin "correct decision" flow needed for launch? | `decisions_guard` trigger |
| A rejected application is final. A free re-filing after a fixable refusal (the refund policy default) would be a new order; no flow exists for it. **Tal** (decision 4). | |

## Personal data

| Assumption | Where to change |
|---|---|
| Deletion date: unpaid orders 30 days after creation. Paid orders 30 days after the trip ends (exit date, or arrival plus the product's stay length), or 90 days after a refusal, or 30 days after any decision, whichever is later; recomputed when the trip dates change and on every decision. Orders in draft, needs_info or ready_to_submit are purged without a notice when the date passes (review S8 noted it; **Tal**: should the traveler be warned first?). A paid order with no known trip end waits 395 days from payment. Orders with an application still with the government wait for the decision. **Tal** (decision 5). | `POLICY.retention`; `purgeAfter` in `services/internal.ts` |
| The purge removes files, encrypted answers, the data key, names, the passport index, info-request messages, refund and fee-payment notes, form-report text and override reasons. It keeps the order number, payer email, money rows, statuses, government reference, decision outcome and date, consent records and both logs (accounting, 7 years). Deleting those after 7 years is not built. | `purgeExpired` |
| The government reference and the payer email are not treated as passport-grade. | |
| Surname and given names are stored in plain columns for queue search, as CONTRACTS allows; they are deleted by the purge. | |
| Staff free text is refused when it contains a passport number (or five or more characters of one) or birth date of the order in any digit script or date form (including Hebrew month names, `23-Jul-85`, `850723`, month and year), or anything shaped like a passport number (one to three letters plus 6 to 9 digits, or 7 or more digits, alone or in groups) or a past date. A full date this year or later, an order number and a phone number with `+` are allowed. This will sometimes refuse harmless text; it is a filter for mistakes, not a proof. | `packages/core/src/redaction.ts` |
| Answers are bound to their application in the encryption (AAD), but not to their version: an older ciphertext of the same row would still decrypt (review N1). Not changed now, because it needs a re-encryption of existing rows; the status trigger stops answers changing after submission. | `packages/core/src/crypto.ts` |
| Files are not encrypted by the application. The storage service must encrypt at rest (the plan's position). The local-disk store used in development does not. | `LocalDiskFileStore` |
| One master key wraps all order data keys. Key rotation is not built; `KeyWrapper` is the seam for a KMS. | `packages/core/src/crypto.ts` |

## Access

| Assumption | Where to change |
|---|---|
| Every staff call needs a second factor verified in the session (`actor.mfaVerifiedAt`): a valid time, not in the future, at most 12 hours old by default (`mfaMaxAgeMs`). Shorter step-up rules stay the back office app's job. **squad** (back office). | `requireStaff`, `DEFAULT_MFA_MAX_AGE_MS` |
| The app role keeps UPDATE on `staff` because `updateStaff` needs it; anyone with SQL access as the app role can change roles. Access to the database as the app role is treated as full service-layer power. | `0003_grants.sql` |
| The staff row decides role and active state on every call; `actor.role` is not trusted. | same |
| A traveler asking for someone else's order gets `not_found`. | `requireOwner` |
| One user account per email. An order belongs to the account that created it; the payer email on the order can differ. | |
| Admin-only actions: reassigning an order that someone else holds, check overrides, refunds, country Live/Draft, staff changes, resolving form reports. Everything else is open to agents. | |

## Follow-ups for the apps

| Assumption | Where to change |
|---|---|
| Expired sign-in rows are deleted by `purgeExpiredAuth` (or `purgeExpired({ includeAuth: true })`): sessions and verification values past `"expiresAt"`, back office lockout rows untouched for 24 hours. **squad** (both apps): the daily job must call it; neither app has a scheduler yet. | `services/admin.ts` |
| Shared rate limits use a fixed window per key; up to twice the limit can pass across a window edge. Keys are stored as an HMAC under the passport blind-index key (own domain), so rotating that key resets every limit. **squad** (site): not wired; the in-process limiter stays until the site runs on more than one instance. | `services/ratelimit.ts` |
| A refusal reason is optional, for `rejected` only, up to 1000 characters, filtered for passport data, and visible to staff only. It is not put in the outbox, an email or the traveler's view. **Tal** (back office question 4): should the traveler see the reason, in the decision email or on My trips? | `recordDecision`, `decision_reasons` |
| A decision file can be discarded by the agent who uploaded it, or an admin, until a decision uses it. | `discardDecisionDocument` |
| Staff reads of unpaid orders stay allowed unless `paidOnly` or `staffReadsPaidOnly` is set, so the current callers behave as before. **squad** (back office): set `staffReadsPaidOnly: true` in `createDbFromEnv` (review S3). | `client.ts`, `staffPaidGate` |
| Staff admin events are recorded with ids and roles only (no email, no name), as `staff.invited`, `staff.role_changed`, `staff.disabled`, `staff.enabled`, `staff.mfa_reset`. | `recordStaffAdminEvent` |

## Development helpers

| Assumption | Where to change |
|---|---|
| No real country config is verified, so none can be switched Live. `devCountries()` treats them as verified outside production so the apps and the seed have something to order. Production must pass the real resolver. **Tal**: each country needs one watched real filing before it is marked verified. | `packages/db/src/devCountries.ts` |
| The fixtures in `@evisa/core/fixtures` are invented countries for tests (codes MA, LK, VN, TZ reused as labels only). They are not the real configs. | |

## Not built

- Reading a passport image. `recordPassportScan` takes the two machine-readable lines as text.
- Photo and scan checks (size, face, background). Uploads of an allowed type and size are accepted.
- The background worker that sends emails from the outbox, and the daily purge scheduler.
- S3 and KMS implementations.
- Sign-in, sessions and second factor.
- Hebrew labels in emails: `requestInfo` returns English labels only.
- Deleting accounting records after 7 years.
