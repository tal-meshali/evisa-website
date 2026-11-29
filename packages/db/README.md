# @evisa/db

Postgres schema, migrations and the **service layer** both apps call. Server code only: never import it
from a client component.

- Every service function is `async (db, actor, input)`.
- Each call is one transaction, and writes `activity_log` in that transaction (field **names** only, never values).
- A refused call throws a `ServiceError` with a typed `code`. Nothing else is thrown on purpose.
- `applications.status` is written in exactly one place (`services/transition.ts`); a database trigger
  refuses any other write.

Contents: [setup](#setup) · [the Db handle](#the-db-handle) · [actors](#actors-and-who-may-call-what) ·
[refusals](#refusals) · [traveler calls](#traveler-calls) · [payment](#payment) · [documents](#documents) ·
[back office calls](#back-office-calls) · [admin and jobs](#admin-and-jobs) · [tables](#tables) ·
[database guards](#database-guards) · [testing](#testing) · [seed](#seed) · [not included](#not-included)

## Setup

```sh
node scripts/dev-keys.mjs                  # writes the three dev keys into .env (see .env.example)
pnpm --filter @evisa/db migrate            # applies migrations/*.sql to DATABASE_URL
pnpm --filter @evisa/db seed               # fake data only; safe to run twice
pnpm --filter @evisa/db typecheck
pnpm --filter @evisa/db test               # needs Postgres; each test file creates and drops its own database
```

Environment variables read by `createDbFromEnv`, the migrate script and the seed:

| Variable | Meaning |
|---|---|
| `DATABASE_URL` | default `postgres://evisa:evisa@127.0.0.1:5432/evisa_dev` |
| `ANSWERS_MASTER_KEY` | 32 bytes, base64. Wraps the per-order data keys (local wrapper; production uses a KMS-backed `KeyWrapper`) |
| `PASSPORT_HMAC_KEY` | 32 bytes, base64. Key of the passport-number blind index |
| `FILE_LINK_SIGNING_KEY` | 32 bytes, base64. Signs short-lived file links |
| `FILE_STORE_DIR` | local-disk file store directory, default `.data/files` |
| `TEST_DATABASE_ADMIN_URL` | used by `createTestDatabase`, default `postgres://evisa:evisa@127.0.0.1:5432/postgres` |

Migrations are hand-written SQL in `migrations/` (`0001_init.sql` tables and CHECKs, `0002_guards.sql`
triggers, `0003_grants.sql` the `evisa_app` role). `migrate(connectionString)` is exported; it records
applied files in `schema_migrations` and runs each file in a transaction. `src/schema.ts` is the Drizzle
mirror of the SQL (`import { schema } from '@evisa/db'` or `@evisa/db/schema`); the SQL is the source of truth.

## The Db handle

```ts
import { createDbFromEnv, devCountries } from '@evisa/db';
import { getCountry } from '@evisa/countries';

export const db = createDbFromEnv({
  countries: process.env.NODE_ENV === 'production' ? getCountry : devCountries(getCountry),
  fileBaseUrl: `${process.env.SITE_URL}/files`,   // the app route that serves signed links
});
```

- `createDb({ connectionString, max?, keyWrapper, passportHmacKey, fileStore, countries, now? }): Db`
- `createDbFromEnv({ countries, fileBaseUrl, env? }): Db & { fileStore: LocalDiskFileStore }`
- `Db = { pool, orm, deps, close() }`. `deps: DbDeps = { keyWrapper, passportHmacKey, fileStore, countries, now }`.
- `CountryResolver = (code: string) => CountryConfig | undefined` (`getCountry` from `@evisa/countries` fits).

Create one `Db` per process. Both apps must use the same three keys and the same file store directory.

**`devCountries(resolver, env?)`** wraps a resolver so every offered config counts as verified. No real
country config is verified yet (that needs one watched real filing), so without it `setCountryState` refuses
`cannot_go_live` for every country and nothing can be ordered locally. It throws when `NODE_ENV` is
`production`. The seed uses it. Use it only in development and tests.

**Serving files.** `issueDocumentLink` and `issueDecisionLink` return a URL `"<fileBaseUrl>/<token>"` valid
for 60 seconds. The app owns that route; it calls

```ts
const r = await db.fileStore.readSigned(token);
// { ok: true, bytes, contentType? } | { ok: false, reason: 'malformed' | 'bad_signature' | 'expired' | 'not_found' }
```

and answers with the bytes (`Cache-Control: no-store`) or 404. The token carries no personal data. The
traveler site can skip links entirely and stream `getDecisionFileForTraveler` from its own route.
`LocalDiskFileStore` implements the `FileStore` interface of `@evisa/core`
(`put`, `get`, `delete`, `signedUrl`); an S3-style store can replace it in `createDb`.

## Actors and who may call what

`Actor` comes from `@evisa/core`:
`{ kind: 'traveler' | 'staff' | 'system'; id: string; role?: 'agent' | 'admin'; mfaVerifiedAt?: Date }`.

**Traveler.** After the sign-in code is verified, the site calls
`ensureUser(db, SYSTEM_ACTOR, { email })` and uses `{ kind: 'traveler', id: userId }`. Every traveler call
checks that the order's `user_id` equals `actor.id`. Someone else's order answers `not_found`, never
`forbidden`, so order ids and numbers cannot be probed.

**Staff.** The back office's auth library (better-auth) owns its own user, session and second-factor tables.
This package keeps only `staff(id, email, display_name, role, active, created_at)`:

1. When a staff account is created, call `createStaff(db, actor, { email, displayName, role, id: <auth user id> })`
   so `staff.id` equals the auth user id (it must be a UUID; omit `id` to get a fresh one and store the link
   on your side). Caller: an admin, or `SYSTEM_ACTOR` for the first account.
2. On each request build `{ kind: 'staff', id: staff.id, role, mfaVerifiedAt }`. `mfaVerifiedAt` is the time
   the second factor was verified in this session.
3. Every staff call re-reads the `staff` row: the row's `role` and `active` decide, not `actor.role`.
   No `mfaVerifiedAt` refuses `mfa_required`; an inactive row refuses `staff_inactive`.

`updateStaff(db, admin, { staffId, role?, active?, displayName? })` changes a row. Staff rows are never deleted.

**System.** `SYSTEM_ACTOR` from `@evisa/core`: webhooks, jobs, and `ensureUser`.

## Refusals

```ts
import { attempt, isServiceError, ServiceError, type RefusalCode } from '@evisa/db';

const r = await attempt(() => markSubmitted(db, actor, { filingId }));
if (!r.ok) return showMessage(r.code, r.details);   // r.value otherwise
```

`ServiceError { code: RefusalCode; details: Record<string, unknown> }`. The message is the code itself.
`details` holds only non-personal facts (ids, order numbers, step keys, counts), so both are safe to log.
Map codes to text in the app; never show the code.

| Group | Codes |
|---|---|
| Who is asking | `staff_required` `admin_required` `mfa_required` `traveler_required` `system_required` `staff_inactive` `forbidden` |
| Request | `not_found` `invalid_input {field}` `version_conflict {currentVersion}` `conflict` |
| Country and order | `country_not_offered` `country_not_live` `cannot_go_live {reason}` `unknown_product` `nationality_not_served` `order_paid` `order_not_paid` `order_purged` `already_paid` `not_editable {status}` `trip_dates_missing` `too_many_travelers {max}` `last_traveler` |
| Answers, documents, consents | `unknown_field {key}` `unknown_document_kind` `document_type_not_accepted {accept}` `document_too_large {maxBytes}` `file_deleted` `file_integrity_failed` `unknown_declaration` |
| Money | `fx_rate_missing` `fx_rate_invalid` `no_price_snapshot` `payment_mismatch` `refund_exceeds_line {refundableMinor}` `price_changed {totalMinor, governmentFeeMinor, serviceFeeMinor}` `consents_missing {missing}` `order_incomplete {completeness}` |
| Back office | `already_assigned {assignedTo, assignedToName}` `sensitive_data_in_text {field, matches}` `info_request_open` `no_open_info_request` `step_not_found` `step_out_of_order {stepKey, currentStepKey}` `step_not_ticked {stepKey, label}` `step_not_by_person {stepKey, label}` `use_record_gov_fee_payment` `filing_submitted` `reference_missing` `reference_duplicate {orderNo}` `reference_is_passport_number` `gov_fee_not_recorded` `not_ready {applicationId}` `not_overridable` |
| Status machine (`TransitionRefusal` from `@evisa/core`) | `illegal_transition {status}` `info_request_missing` `info_items_not_replaced {items}` `checks_not_rerun` `no_check_run` `check_failures` `filing_missing` `by_hand_step_not_ticked` `by_hand_step_not_ticked_by_staff` `government_reference_missing` `decision_missing` `decision_incomplete {field}` |

The back office design writes codes in capitals; they are the same words in lower case:
`STEP_NOT_TICKED` → `step_not_ticked`, `STEP_NOT_BY_PERSON` → `step_not_by_person`,
`REFERENCE_MISSING` → `reference_missing`, `REFERENCE_DUPLICATE` → `reference_duplicate`,
`GOV_FEE_NOT_RECORDED` → `gov_fee_not_recorded`, `NOT_READY` → `not_ready`, `MFA_REQUIRED` → `mfa_required`,
`CONFLICT` → `conflict`.

`sensitive_data_in_text`: free text typed by staff (info-request message, notes, reasons, form reports,
card labels) is refused when it contains a passport number or date of birth of the order, or anything shaped
like a passport number, a long digit run or a date. `matches` names the kinds found, never the text.

Every call can also refuse with the "who is asking" codes of its actor, `not_found`, and `invalid_input`;
the lists below name the others.

## Traveler calls

Actor: the traveler who owns the order, unless noted.

| Call | Input | Result | Refusals |
|---|---|---|---|
| `ensureUser` (system) | `{ email }` | `{ userId, created }` | `system_required` |
| `getCountryState` (anyone) | `{ code }` | `'live' \| 'draft'` | |
| `createDraftOrder` | `{ countryCode, productCode, email, travelerCount, arrivalDate?, exitDate?, nationality? }` | `OrderView` | `country_not_offered` `country_not_live` `unknown_product` `nationality_not_served` `too_many_travelers` |
| `resumeOrder` | `{ orderId }` or `{ publicNo }` | `OrderView` | |
| `listMyOrders` | `{}` | `OrderSummary[]`, newest first | |
| `getMyOrder` | `{ orderId }` or `{ publicNo }` | `MyOrderDetail` | |
| `listMyInfoRequests` | `{ orderId? }` | `MyInfoRequest[]` | |
| `getOrderCompleteness` | `{ orderId }` | `OrderCompleteness` | |
| `updateTrip` | `{ orderId, arrivalDate?, exitDate?, productCode? }` | `OrderView` | `order_paid` `order_purged` `unknown_product` |
| `addTraveler` | `{ orderId }` | `{ applicationId, position }` | `order_paid` `too_many_travelers` |
| `removeTraveler` | `{ applicationId }` | | `order_paid` `last_traveler` |
| `saveAnswers` | `{ applicationId, answers, expectedVersion }` | `SaveResult` | `not_editable` `version_conflict` `unknown_field` `order_purged` |
| `saveAnswer` | `{ applicationId, key, value, expectedVersion }` | `SaveResult` | as `saveAnswers` |
| `saveTripAnswers` | `{ orderId, answers, expectedVersion }` | `SaveResult` | as `saveAnswers` |
| `recordPassportScan` | `{ applicationId, mrz, expectedVersion, documentId? }` | `{ outcome: 'unreadable', reason }` or `{ outcome: 'read', version, fields }` | `not_editable` `version_conflict` |
| `recordConsents` | `{ orderId, consents: [{ key, version, locale? }] }` | `{ recorded, missing }` | `unknown_declaration` `order_purged` |
| `recordCollectionNoticeShown` | `{ orderId, contentHash }` (64 hex chars) | `{ recorded }` | |
| `quoteOrder` | `{ orderId, fx: FxRate[] }` | `Quote` (from `@evisa/core`); stores nothing | `fx_rate_missing` `fx_rate_invalid` `trip_dates_missing` |
| `freezePriceSnapshot` | `{ orderId, fx }` | `PriceSnapshotView` | as `quoteOrder`, `order_paid` |
| `startPayment` | `{ orderId, fx, expectedTotalMinor }` | `{ orderPublicNo, payerEmail, price }` | `order_incomplete` `consents_missing` `price_changed` `country_not_live` `order_paid` |
| `runChecks` | `{ applicationId }` | `CheckRunView` | `order_not_paid` |
| `resolveInfo` | `{ applicationId }` or `{ infoRequestId }` | `{ status, failuresWithoutOverride }` | `no_open_info_request` `info_items_not_replaced` `illegal_transition` |
| `registerDocument`, `listDocuments`, `listOrderDocuments`, `getDecisionFileForTraveler`, `issueDecisionLink` | see [documents](#documents) | | |

Notes:

- **`OrderView`**: `orderId, publicNo, email, countryCode, productCode, nationality, configVersion,
  arrivalDate, exitDate, paidAt, purged, tripAnswers, tripAnswersVersion, applications[], missingConsents[],
  price`. Each application: `applicationId, position, isLead, status, answersVersion, answers,
  infoRequest { id, message, items[{ type, key, replaced }] } | null, hasDecision`. `answers` are decrypted:
  send them only to the signed-in owner's own page.
- **`MyOrderDetail`** adds `travelers[]` (name, status, `filingId`), `filings[]` (`governmentReference` only
  after the filing was submitted, `filedAt`, `applicationIds`), `decisions[]` (`decisionId, applicationId,
  outcome, decisionDate, fileAvailable`), `paidLines[]` and `filingDeadlineAt`.
- **`MyInfoRequest`**: `infoRequestId, orderId, publicNo, countryCode, applicationId, position, message,
  createdAt, items[{ type, key, label, replaced }], canResolve`. The agent's `message` is shown here, after
  sign-in. It is never put in an email.
- **Saving.** Values are stored even when they have validation issues, so a draft can be half done;
  `SaveResult = { version, issues: ValidationIssue[] }`. The version is per application (one more for the trip
  answers). Send the returned `version` as the next `expectedVersion`. Only keys the config declares at that
  level are accepted. Saving a field or uploading a document named in an open info request marks that item
  replaced. Saving on a paid order re-runs the checks. Any change that can move the price drops the frozen
  price.
- **Trip dates.** `saveTripAnswers` copies the country's arrival and exit keys (`tripDateKeys(config)` from
  `@evisa/countries`) into `orders.arrival_date` and `orders.exit_date`; `updateTrip` and `createDraftOrder`
  copy the other way. Either route is fine.
- **`getOrderCompleteness`**: `{ complete, trip { complete, missingKeys, issues, applyWindow },
  travelers[{ applicationId, position, complete, missingKeys, issues, missingDocuments }],
  documents { complete }, consents { complete, missing } }`.
- **`recordPassportScan`** takes the two machine-readable lines as text. Reading them out of the image is
  not part of this package (see [not included](#not-included)). The lines are stored inside the encrypted
  answers under `passport.mrz`, and the checks compare them with the typed fields.
- **Exchange rates.** The caller supplies `FxRate[]` (`{ from, to: 'ILS', rate, source, asOf }`, type from
  `@evisa/core`). This package never fetches rates.

## Payment

One frozen price, charged exactly, recorded once.

```ts
// 1. Pay button (traveler). expectedTotalMinor is the total the page showed.
const { orderPublicNo, payerEmail, price } = await startPayment(db, actor, { orderId, fx, expectedTotalMinor });
//    refuses price_changed with the new totals when they differ: show the new total and ask again.
// 2. gateway.createCharge({ orderPublicNo, payerEmail, lines: price.lines.map(...) })
//    price.lines: { orderLineId, travelerRef, kind, amountMinor, currency: 'ILS', original { amountMinor, currency } }
//    travelerRef is the application id.
// 3. Webhook, after verifyWebhook (system actor):
await markPaidFromPaymentEvent(db, SYSTEM_ACTOR, { ...event, provider: gateway.describe().id });
```

- **Lines.** Exactly one `government_fee` and one `service_fee` line per traveler, always, stored as
  `order_lines`. Where the government (or service) fee is per filing or per order, the filing's lead traveler
  carries it and the others get a zero-amount line. The two fees are never merged.
- **`startPayment`** checks completeness, consents and that the country is still Live, re-quotes with the
  given rates, compares with `expectedTotalMinor`, and freezes a new price. It never talks to a gateway.
- **`markPaidFromPaymentEvent(db, system, PaymentSucceededInput)`**: input
  `{ type?: 'payment.succeeded', id, orderPublicNo, provider?, providerRef, currency: 'ILS', occurredAt?, lines[{ kind, travelerRef, amountMinor }] }`.
  Result `{ orderId, alreadyProcessed, filingIds, filingDeadlineAt }`.
  Idempotent on the provider reference **or** the event id, both stored in `payments`: a replay returns
  `alreadyProcessed: true` and changes nothing. The lines must equal the active frozen price line for line,
  otherwise `payment_mismatch` and nothing is written. On success, in one transaction: payment row,
  `orders.paid_at`, filings and their steps (from the country's filing unit), the deadlines, a first check run
  per traveler, and an `order.paid` outbox event. Application status stays `draft`.
  Refusals: `payment_mismatch` `already_paid` `no_price_snapshot` `trip_dates_missing` `order_purged`.
- **`getOrderMoney(db, staff, { orderId } | { orderNo })`** → `OrderMoney`: payments, each line with
  `refundedMinor` and `refundableMinor`, totals, refunds.
- **`recordRefund(db, admin, { orderLineId } | { orderId, travelerRef, line }, plus { amountMinor, reasonCode, note?, providerRef?, refundedOn? })`**
  → `{ refundId, refundableMinor }`. Records a refund made at the gateway; it moves no money. Per line, never
  more than the line. `REFUND_REASON_CODES`: `cancel_before_filing our_error gov_refusal gov_fee_change
  duplicate goodwill`. Refusals: `admin_required` `order_not_paid` `refund_exceeds_line` `sensitive_data_in_text`.

## Documents

Files are stored unchanged under `orders/<orderId>/<documentId>`; the SHA-256 and size are recorded.

| Call | Actor | Input | Result |
|---|---|---|---|
| `registerDocument` | owner or staff | `{ applicationId?, orderId?, filingId?, kind, mime, content: Uint8Array, source?, derivedFrom? }` | `{ documentId, sha256, bytes, state: 'accepted' }` |
| `listDocuments` | owner or staff | `{ applicationId, includeSuperseded? }` | `DocumentView[]` |
| `listOrderDocuments` | owner or staff | `{ orderId }` | `DocumentView[]` |
| `issueDocumentLink` | staff | `{ documentId, purpose? }` (`document_open` default, `portal_upload`, `assist_view`) | `{ url, expiresAt, mime, sha256 }` |
| `getDecisionFileForTraveler` | owner | `{ applicationId }` or `{ decisionId }` | `{ bytes, mime, sha256, outcome, decisionDate }` |
| `issueDecisionLink` | owner | `{ decisionId }` or `{ applicationId }` | `{ url, expiresAt, mime, sha256, outcome }` |

- A traveler upload must name a document kind of the country config, match its `accept` list and `maxBytes`,
  and the application must be `draft` or `needs_info`. Refusals: `unknown_document_kind`
  `document_type_not_accepted` `document_too_large` `not_editable` `order_purged`. A new upload of the same
  kind supersedes the old one.
- `state` is always `accepted`: image checks (photo size, face, background) are not built.
- Staff may store any kind (`decision`, `govFeeReceipt`); a traveler may not set `source` to anything but
  `traveler` (`forbidden`).
- Every file open is written to `access_log`. Decision downloads re-hash the stored bytes and refuse
  `file_integrity_failed` when they differ from the recorded hash; `file_deleted` after the purge.

## Back office calls

Actor: staff with a verified second factor. "Admin" means the staff row's role is `admin`.

### Reading

| Call | Input | Result |
|---|---|---|
| `listStaff` | `{ includeInactive? }` | `StaffView[]` `{ staffId, displayName, email, role, active }` |
| `queryQueue` | `QueueInput` | `QueueResult` |
| `getOrderOverview` | `{ orderNo }` or `{ orderId }` | `OrderOverview` |
| `getApplicationDetail` | `{ applicationId, orderNo?, purpose? }` | `ApplicationDetail` |
| `getFiling` | `{ filingId, purpose? }` | `FilingView` |
| `listActivity` | `{ orderId, applicationId?, filter?: 'all' \| 'activity' \| 'access', before?, limit? }` | `ActivityEntry[]`, newest first |
| `getOrderMoney` | see [payment](#payment) | |
| `listFormReports` | `{ countryCode?, includeResolved? }` | `FormReportView[]` |

- **`queryQueue`** lists paid orders only, one row per application. `QueueInput`: `status, country,
  agent ('me' | 'unassigned' | staff id), arrival ('7d' | '30d'), due ('overdue' | 'today'), term, sort
  ('fileBy' | 'arrival'), dir, page (1-based), pageSize`. `QueueResult`: `rows, total, totalOrders,
  counts` per status, `tiles { overdue, dueToday, unassigned }`, `passportSearched, page, pageSize`.
  Row fields include `fileByAt` (the filing deadline: the earlier of our promise and the country's last safe
  date; only the latter while the promise clock is paused), `promisePaused`, `failedChecks`, `matchedBy`.
- **Search and passport numbers.** `term` matches surname, given names, order number and government
  reference. When it looks like a full passport number it is also looked up through the HMAC blind index
  (exact match only), and **that lookup is written to `access_log`** with purpose `passport_search`, whether
  or not it matched. The term itself is never stored or logged; a match shows `matchedBy: 'passport'` and
  never the number. Do not put the term in a URL.
- **`getApplicationDetail`** returns decrypted `answers` and `tripAnswers`, the latest check run (`checks`,
  with overrides and `failuresWithoutOverride`), `documents`, `openInfoRequest`, `filing`, `decision`,
  `money`, and `viewerOpened` (documents this staff member already opened). Each call writes `access_log`
  with `purpose` (`detail_view` default, or `assist_view`). Render on the server; never log the result.
- **`getFiling`** returns the filing with `steps[]` (`stepKey, position, label, kind, byHand, done, doneAt,
  doneByKind, doneByStaffId, doneByName, current`), the travelers with decrypted answers and documents (for
  the assisted-filing sheet), `feeDue`, `feePayments`, `consents`, and `missing[]`: what "mark as submitted"
  still needs, as `{ code, stepKey?, applicationId? }`. Writes `access_log` per traveler.
- **`listActivity`** merges `activity_log` and `access_log` (`source`). `fields` are field names only.

### Acting

| Call | Who | Input | Result | Refusals |
|---|---|---|---|---|
| `assignOrder` | staff; admin to reassign | `{ orderId, toStaffId?, onlyIfUnassigned? }` | `{ assignedTo, assignedToName }` | `already_assigned` `admin_required` `order_not_paid` |
| `assignToMe` | staff | `{ orderId }` | same | `already_assigned` |
| `runChecks` | staff | `{ applicationId, trigger? }` | `CheckRunView` | `order_not_paid` |
| `overrideCheck` | admin | `{ checkResultId, reason }` | `{ checkResultId, failuresWithoutOverride }` | `admin_required` `not_overridable` `sensitive_data_in_text` |
| `previewInfoRequest` | staff | `InfoRequestInput` | `InfoRequestPreview`; writes nothing | as `requestInfo` |
| `requestInfo` | staff | `{ applicationId, items[{ type, key }], message, templateKey? }` | `{ infoRequestId, status, labels }` | `illegal_transition` `order_not_paid` `unknown_field` `unknown_document_kind` `sensitive_data_in_text` |
| `markReady` | staff | `{ applicationId }` | `{ status }` | `no_check_run` `checks_not_rerun` `check_failures` `illegal_transition` |
| `tickFilingStep` | staff | `{ filingId, stepKey, undo? }` | `{ steps }` | `not_ready` `step_not_found` `step_out_of_order` `use_record_gov_fee_payment` `filing_submitted` |
| `setGovernmentReference` | staff | `{ filingId, reference }` | `{ reference }` | `reference_missing` `reference_duplicate` `reference_is_passport_number` `filing_submitted` |
| `recordGovFeePayment` | staff | `{ filingId, amountMinor, currency, cardLabel, paidAt?, portalRef?, receiptDocumentId?, note? }` | `{ govFeePaymentId, steps }` | `not_ready` `step_out_of_order` `filing_submitted` `sensitive_data_in_text` |
| `markSubmitted` | staff | `{ filingId }` | `{ applicationIds, governmentReference, submittedAt }` | `not_ready` `step_not_ticked` `step_not_by_person` `gov_fee_not_recorded` `reference_missing` `reference_duplicate` `filing_submitted` `conflict` |
| `recordDecision` | staff | `RecordDecisionInput` | `{ decisionId, documentId, sha256, status }` | `illegal_transition` `decision_incomplete` `file_deleted` |
| `transition` | as the command | `{ command, ...input of the named call }` | `{ applicationIds, status }` | those of the named call |
| `reportFormChanged` | staff | `{ countryCode?, filingId?, portalPage?, changeKind, description, canFinishByHand }` | `{ formReportId }` | `sensitive_data_in_text` |
| `resolveFormReport` | admin | `{ formReportId, note? }` | | `conflict` (already resolved) |
| `recordRefund` | admin | see [payment](#payment) | | |

- **Statuses.** `draft → needs_info → draft`, `draft → ready_to_submit → submitted → approved | rejected`,
  and `ready_to_submit → needs_info`. `transition(db, actor, { command: 'requestInfo' | 'travelerResolved' |
  'markReady' | 'markSubmitted' | 'recordDecision', ... })` and the named calls are the same code.
- **`overrideCheck`** needs a reason and applies to one failed result of the latest run. A new run (after any
  answer change) starts without overrides. `markReady` needs a run made for the current answers version
  with no failure lacking an override.
- **`requestInfo`** pauses the promise clock and enqueues `info.requested` with `labels` (the English labels
  of the requested fields and documents from the country config). The email is built from `labels` only;
  **the agent's `message` is never in the outbox payload or any email**. It is stored on the info request
  and shown to the traveler after sign-in (`listMyInfoRequests`). `resolveInfo` (the traveler who owns the order; staff cannot call it) needs
  every item replaced, resumes the clock, re-runs the checks and returns the application to `draft`.
- **Filing steps** are copied from the country config at payment and are ticked in order, one at a time,
  each recording who and when. A by-hand step can be ticked only by a signed-in staff member; no system
  actor can tick it, and a CHECK constraint enforces the same in the database. `undo` reverses only the
  last ticked step. The payment step is ticked only by `recordGovFeePayment`. All travelers of the filing
  must be `ready_to_submit` first.
- **`setGovernmentReference`** refuses a reference already used on another filing (`reference_duplicate`,
  with the other order's number) and a reference equal to the passport number of any traveler on the order
  (`reference_is_passport_number`, compared through the blind index).
- **`recordGovFeePayment`**: `cardLabel` is a label such as "Company card ending 4821"; card numbers are
  refused. Zero records "the portal asked for no payment".
- **`markSubmitted`** moves every traveler of the filing to `submitted` together and enqueues
  `filing.submitted`. It needs every step ticked, by-hand steps ticked by staff, the government fee recorded
  (when the filing has a payment step) and the reference set.
- **`recordDecision`** is the only way to `approved` or `rejected`. It needs the outcome, the government
  reference (`govReference`, alias `reference`), a decision date not in the future, and the government's file
  (`file: { bytes, mime }` or the `documentId` of a stored government document). The file is stored byte for
  byte with its hash. A CHECK constraint refuses a final status without a decision row. Rejected starts the
  90-day deletion clock. Enqueues `decision.recorded` (ids and outcome only).
- **`reportFormChanged`** stores a row in `form_reports` (a table added beyond the CONTRACTS list) for the
  admin to act on. `FORM_CHANGE_KINDS`: `new_field field_gone field_renamed options_or_format new_step other`.
  It does not change the country's state; switch the country to Draft with `setCountryState` if needed.

## Admin and jobs

| Call | Who | Input | Result |
|---|---|---|---|
| `getCountryStates` | anyone | `{}` | `Record<code, 'draft' \| 'live'>` (absent = draft) |
| `isCountryLive(db, code)` | anyone | | `boolean` |
| `setCountryState` | admin | `{ countryCode, state }` | `{ countryCode, state, openOrders }` |
| `createStaff` / `updateStaff` | admin (or system) | see [actors](#actors-and-who-may-call-what) | |
| `purgeExpired` | system or admin | `{ now?, limit? }` | `{ purgedOrderIds, filesDeleted }` |
| `claimOutbox` | system | `{ limit?, topics? }` | `OutboxEvent[]` |
| `completeOutbox` | system | `{ id, error? }` | |
| `logEmail` | system | `{ orderId?, kind, toEmail, outboxId?, status, providerMessageId? }` | `{ emailLogId }` |

- **`setCountryState`** to `live` asks `canGoLive(config)` from `@evisa/countries` and refuses
  `cannot_go_live {reason}`. Draft is always allowed; existing orders continue.
- **`purgeExpired`** deletes, for each order past `purge_after`: every stored file, the encrypted answers,
  the wrapped data key, names, the passport index and the info-request messages. It keeps the order number,
  payer email, money rows, statuses, government reference and the logs. Orders with a submitted, undecided
  application are skipped. Run it daily.
- **Outbox.** The service layer only enqueues; a worker in the app claims, sends and completes. Payloads
  hold ids and codes only.

  | Topic | Payload | Email |
  |---|---|---|
  | `order.paid` | `orderId, publicNo, priceSnapshotId` | payment received |
  | `info.requested` | `orderId, publicNo, applicationId, infoRequestId, labels` | action needed |
  | `filing.submitted` | `orderId, publicNo, filingId, applicationIds` | filed |
  | `decision.recorded` | `orderId, publicNo, applicationId, decisionId, outcome` | decision ready |
  | `application.status_changed` | `orderId, applicationId, from, to, command` | none |

  `claimOutbox` locks rows with `SKIP LOCKED` and counts an attempt; `completeOutbox({ id })` marks it done,
  with `error` it stays for a retry. The payer email is on the order: read it with a system-side query on
  `orders.email` in the worker.

## Tables

`users`, `staff`, `orders`, `applications`, `filings`, `filing_steps`, `documents`, `check_runs`,
`check_results`, `info_requests`, `decisions`, `price_snapshots`, `order_lines`, `payments`, `refunds`,
`gov_fee_payments`, `activity_log`, `access_log`, `consents`, `country_state`, `outbox`, `email_log`, and
`form_reports` (added). Column lists: `migrations/0001_init.sql`. Points an app developer may need:

- Passport-grade data lives only in `applications.answers_enc`, `orders.trip_answers_enc` (AES-256-GCM, one
  data key per order, wrapped by the master key) and in stored files. `applications.surname` and
  `given_names` are plain copies for the queue; `passport_hash` is the HMAC blind index. All are removed by
  the purge.
- `access_log(at, actor_kind, actor_id, purpose, order_id, application_id, document_id)`. `purpose` is one of
  `detail_view assist_view document_open portal_upload passport_search decision_download`.
- `payments` has `provider_ref` and `event_id` (both unique) and `occurred_at`.
- `orders.public_no` is the order number (`formatOrderNo` in `@evisa/core`), safe for URLs and emails.
- Money is integer minor units. `order_lines` keeps both the ILS amount and the original amount and currency.

## Database guards

Enforced in Postgres as well as in code (`migrations/0002_guards.sql`):

- `applications.status` changes only inside a transaction that set `evisa.transition` to
  `<applicationId>:<newStatus>`; only the transition writer does.
- `approved` or `rejected` requires a decision row; `submitted` requires a filing with a government reference.
- `activity_log`, `access_log` and `decisions` are insert-only (no update, delete or truncate).
- `orders.paid_at` and `orders.public_no` cannot change once set.
- A by-hand filing step can only be marked done by staff.
- `order_lines.kind` is `government_fee` or `service_fee`; amounts are never negative.
- `0003_grants.sql` creates the role `evisa_app` (no login) with only the rights the service layer needs.
  Production should connect as a login role that is a member of it, not as the owner.

## Testing

```ts
import { createTestDatabase } from '@evisa/db/testing';

const t = await createTestDatabase();          // or { countries: getCountry }
afterAll(() => t.drop());
const admin = await t.staffActor('admin');     // staff row + actor with a fresh second factor
t.setNow(new Date('2026-12-01T08:00:00Z'));    // fixed clock; null = real time
```

Returns `{ db, connectionString, name, fileStore, fileDir, setNow, staffActor, drop }`. Each call creates a
database named `evisa_test_<random>`, migrates it, and uses random keys, a temp-dir file store and the
fixture countries of `@evisa/core/fixtures` (`MA` family, `LK` group, `VN` person, `TZ` unverified).
One per test file; always `drop()`.

## Seed

`pnpm --filter @evisa/db seed` (after `migrate`, with the dev keys in `.env`). Uses the real registry of
`@evisa/countries` through `devCountries`, switches LK, MA and VN to Live, and creates:

- staff `admin@staff.test` (admin) and `agent@staff.test` (agent);
- seven orders, each for its own traveler (`traveler1@example.test` … `traveler7@example.test`): unpaid draft, paid, needs info, ready, submitted, approved, rejected.

All names, passports (`ZZ…`) and emails are fake. Running it again adds nothing. It refuses to run when
`NODE_ENV` is `production`.

## Not included

- Reading a passport image (OCR). `recordPassportScan` takes the MRZ text.
- Photo and scan quality checks. `registerDocument` accepts any file of an allowed type and size.
- The outbox worker and email sending (`claimOutbox` / `completeOutbox` / `logEmail` are the hooks).
- A scheduler for `purgeExpired`.
- S3 and KMS implementations of `FileStore` and `KeyWrapper` (interfaces in `@evisa/core`).
- Sign-in, sessions and second factor for either app.
- Fetching exchange rates.
- Any contact with a government portal. Filing is done by a person; this package records that it happened.
