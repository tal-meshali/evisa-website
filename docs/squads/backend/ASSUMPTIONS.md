# Backend squad: assumptions

What `@evisa/core` and `@evisa/db` assume where the plan, CONTRACTS or a pending decision left a gap.
Each one is a default that can be changed in one place. Items marked **Tal** need a business decision;
items marked **squad** need another squad to act.

## Time and deadlines

| Assumption | Where to change |
|---|---|
| Working time is Sunday to Thursday, 09:00 to 17:00, Asia/Jerusalem. The promise clock counts only those hours. There is no holiday calendar, so Israeli holidays count as working days. **Tal**: confirm hours; decide whether holidays must be excluded before launch. | `POLICY.workWeek`; `packages/core/src/worktime.ts` |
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
| A payment must match the frozen price line for line. Any difference refuses the event and writes nothing; there are no partial payments. | `services/payments.ts` |
| `recordRefund` and `recordGovFeePayment` record what a person did elsewhere (gateway dashboard, government portal). They move no money. | |
| Refund reason codes are `cancel_before_filing`, `our_error`, `gov_refusal`, `gov_fee_change`, `duplicate`, `goodwill`. Refund rules themselves (who gets what) are not enforced beyond "never more than the line". **Tal** (decision 4). | `REFUND_REASON_CODES` |
| A frozen price does not expire by time. It is dropped when anything that affects the price changes, and `startPayment` always re-quotes and compares with the total the traveler saw. | `services/traveler.ts` |

## Orders, travelers, filings

| Assumption | Where to change |
|---|---|
| At most 10 travelers per order. | `MAX_TRAVELERS` in `services/orders.ts` |
| Only nationalities in `POLICY.nationalitiesServed` (now `ISR`) can order, and the product must list the nationality. Nationality is per order, not per traveler. **Tal** (decision 6). | `createDraftOrder` |
| Filings and their step lists are created at payment, from the country's filing unit, in traveler order. Travelers cannot be added or removed after payment. | `markPaidFromPaymentEvent` |
| The order stores the config version it was created with, but the current config file is always used. There is no archive of old config versions, so a config change applies to open orders at once. Acceptable while configs change only with the country in Draft. | `configFor` in `services/internal.ts` |
| Steps are ticked strictly in order. Only the last ticked step can be undone, and nothing can be undone after "submitted". | `tickFilingStep` |
| A government reference is 1 to 100 characters, unique across filings, and not a passport number of the order. | `setGovernmentReference` |
| A decision cannot be corrected once recorded (the table is insert-only). A wrong decision needs a developer and a written reason. **Tal**: is an admin "correct decision" flow needed for launch? | `decisions_guard` trigger |
| A rejected application is final. A free re-filing after a fixable refusal (the refund policy default) would be a new order; no flow exists for it. **Tal** (decision 4). | |

## Personal data

| Assumption | Where to change |
|---|---|
| Deletion date: unpaid orders 30 days after creation. Paid orders 30 days after the trip ends (exit date, or arrival plus the product's stay length), or 90 days after a refusal, whichever is later. A paid order with no known trip end waits 395 days from payment. Orders with an application still with the government wait for the decision. **Tal** (decision 5). | `POLICY.retention`; `purgeAfter` in `services/internal.ts` |
| The purge removes files, encrypted answers, the data key, names, the passport index and info-request messages. It keeps the order number, payer email, money rows, statuses, government reference, decision outcome and date, consent records and both logs (accounting, 7 years). Deleting those after 7 years is not built. | `purgeExpired` |
| The government reference and the payer email are not treated as passport-grade. | |
| Surname and given names are stored in plain columns for queue search, as CONTRACTS allows; they are deleted by the purge. | |
| Staff free text is refused when it contains a passport number or birth date of the order, or anything shaped like a passport number (one or two letters plus 6 to 8 digits, or a run of 7 to 9 digits) or a date. This will sometimes refuse harmless text such as a long phone number. | `packages/core/src/redaction.ts` |
| Files are not encrypted by the application. The storage service must encrypt at rest (the plan's position). The local-disk store used in development does not. | `LocalDiskFileStore` |
| One master key wraps all order data keys. Key rotation is not built; `KeyWrapper` is the seam for a KMS. | `packages/core/src/crypto.ts` |

## Access

| Assumption | Where to change |
|---|---|
| Every staff call needs a second factor verified in the session (`actor.mfaVerifiedAt`). The service layer does not check how old it is; session length and step-up are the back office app's job. **squad** (back office). | `requireStaff` |
| The staff row decides role and active state on every call; `actor.role` is not trusted. | same |
| A traveler asking for someone else's order gets `not_found`. | `requireOwner` |
| One user account per email. An order belongs to the account that created it; the payer email on the order can differ. | |
| Admin-only actions: reassigning an order that someone else holds, check overrides, refunds, country Live/Draft, staff changes, resolving form reports. Everything else is open to agents. | |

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
