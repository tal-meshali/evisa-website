# Backend squad design: `@evisa/core` and `@evisa/db`

Scope: `packages/core` (pure rules) and `packages/db` (schema, migrations, service layer). Precise API
reference lives in each package's `README.md`; this file records the shape and the reasons.

## Decisions

| Decision | Why |
|---|---|
| `@evisa/core` has two entry points: `@evisa/core` (browser-safe) and `@evisa/core/server` (uses `node:crypto`) | The validator must run in the browser; crypto must never be bundled there |
| Service functions take a `Db` handle made by `createDb(...)` that carries the pool, Drizzle, and injected dependencies (key wrapper, HMAC key, file store, link key, country resolver, clock) | Keeps the `(db, actor, input)` signature while making crypto, files, config and time replaceable in tests and in production (KMS, S3) |
| Country configs are resolved through an injected `countries(code, version?)` function, never imported statically; a paid order asks for exactly `orders.config_version` | Config stays in files (critique, revised position); a config change never alters an order in flight (review B3) |
| Answers are one encrypted JSON blob per application plus one for trip-level fields on the order, AES-256-GCM, with a per-order data key wrapped by the master key | Deleting `orders.wrapped_dek` makes answers unreadable, also in backups |
| Search columns `surname`, `given_names` (plain) and `passport_hmac` (HMAC blind index) sit next to the blob | Queue search without decrypting; passport number is never stored in plain |
| `applications.gov_reference` is a copy of the filing's reference, written by `transition()` at `markSubmitted` | A CHECK constraint cannot look at another table; the copy lets the database refuse `submitted` without a reference |
| The status trigger checks a transaction-local setting `evisa.transition = '<applicationId>:<newStatus>'`, the legal from/to pairs, that a decision row with the matching outcome exists, and (since `0004`) that `ready_to_submit` has a check run for the current answers version and `submitted` has the filing's own reference and every by-hand step ticked by staff | A stray `UPDATE applications SET status` fails even from a superuser session. The token is not a secret: any session with SQL access as the app role can set it, so it stops mistakes and stray writes, not a person with SQL access. The repeated rules make a forged token alone insufficient (review S9). The apps connect as a non-superuser member of `evisa_app`, which cannot disable triggers (review B1) |
| Filings and their steps are created at payment (not at "ready") | The task brief asks for it; the checklist is visible as soon as the order is in the queue |
| Promise clock is stored as `promise_deadline_at` + `promise_remaining_ms` + `promise_paused_at` on the order | Pause and resume during `needs_info` is exact and needs no history replay. `hard_deadline_at` never pauses. `filing_deadline_at` is the earlier of the two |
| Per-filing government fee and per-order service fee are carried by the lead traveler's line; other travelers get a zero line of the same kind | Keeps "one line per traveler per fee type" true for every country, so refunds and receipts always have a line to point at |
| Files are not encrypted by the app; the store does it (critique, revised position). Every file is hashed (SHA-256) at upload and re-hashed before every link or download | Signed links must work; integrity is still provable |
| Staff calls require `actor.kind === 'staff'`, a role, and a valid `mfaVerifiedAt` no older than `mfaMaxAgeMs` (12 h default) | Mandatory second factor is a plan rule; the service layer refuses a staff actor without a real, recent one (review S10) |
| After payment a traveler edits only through an info request; any change of answers or trip answers re-runs the checks, and `markReady` needs a run made for the current versions | What the agent checked is what gets filed (review B2) |
| Database errors are converted to `ServiceError` at the transaction boundary (`inTx` → `toServiceError`) | Driver errors carry SQL text and bound values, which can be names or a passport number (review B4) |

## Modules

`packages/core/src`

| File | Contents |
|---|---|
| `types.ts` | `Actor`, `ApplicationStatus`, `Command`, `CheckResult`, `Answers`, `Money`, well-known field keys |
| `status.ts` | `STATUSES`, `COMMANDS`, `decideTransition(facts, command)` and reason codes |
| `fees.ts` | `quoteOrder(config, input)`, `convertToIls`, `FxRate` |
| `worktime.ts` | Zone-aware working-hours maths: `addWorkingMs`, `workingMsBetween`, `zonedParts`, `zonedTimeToUtc` |
| `deadline.ts` | `computeFilingDeadline`, `pausePromise`, `resumePromise`, `lastSafeApplyDate` |
| `timing.ts` | `checkApplyWindow`, `checkPassportValidity`, date helpers |
| `rules.ts` | Named rules, `compileValidator(fields)`, `validateAnswers`, `RULE_NAMES`, `unknownRules` |
| `checks.ts` | `runApplicationChecks`, `checkMrzAgainstAnswers`, `checkDocuments` |
| `mrz.ts` | `parseMrzTd3`, `mrzCheckDigit` |
| `redaction.ts` | `findSensitiveInText`, `containsPassportOrDobShape` |
| `filing.ts` | `planFilings(config, travelerRefs)` |
| `files.ts` | `FileStore` interface |
| `server.ts` → `crypto.ts`, `filelinks.ts` | `KeyWrapper`, `LocalKeyWrapper`, `generateDataKey`, `encryptJson`, `decryptJson`, `blindIndex`, `sha256Hex`, `signFileLink`, `verifyFileLink` |

`packages/db`

| File | Contents |
|---|---|
| `migrations/0001_init.sql`, `0002_guards.sql`, `0003_grants.sql` | Tables; constraints and triggers; app role and grants |
| `src/schema.ts` | Drizzle tables mirroring the SQL (a test compares columns with the live catalog) |
| `src/migrate.ts` | `migrate(connectionString)`; CLI `pnpm --filter @evisa/db migrate` |
| `src/client.ts` | `createDb`, `createDbFromEnv`, `Db`, `DbDeps` |
| `src/testing.ts` | `createTestDatabase()`, fixtures |
| `src/localFileStore.ts` | `LocalDiskFileStore` |
| `src/services/*.ts` | Service layer (below) |
| `src/seed.ts` | Fake data seed |

## Tables (columns)

All ids are `uuid default gen_random_uuid()`. Times are `timestamptz`. Dates are `date`.

- `users`: id, email (unique, lower case), created_at
- `staff`: id, email (unique), display_name, role (`agent`|`admin`), active, created_at
- `orders`: id, public_no (unique, `DV-` + sequence), user_id, email, country_code, product_code, nationality,
  config_version, arrival_date, exit_date, trip_answers_enc, trip_answers_version, wrapped_dek, paid_at,
  assigned_to, assigned_at, promise_deadline_at, promise_paused_at, promise_remaining_ms, hard_deadline_at,
  filing_deadline_at, purge_after, purged_at, created_at, updated_at
- `applications`: id, order_id, position (0 = lead), status, status_changed_at, answers_enc, answers_version,
  surname, given_names, passport_hmac, filing_id, gov_reference, decision_id, created_at, updated_at
- `filings`: id, order_id, position, unit (`family`|`group`|`person`), gov_reference, gov_reference_hmac, gov_reference_set_by,
  gov_reference_set_at, submitted_at, created_at
- `filing_steps`: id, filing_id, position, step_key, label, kind, by_hand, done_at, done_by_kind, done_by_staff_id
- `documents`: id, order_id, application_id, filing_id, kind, source (`traveler`|`derived`|`government`),
  storage_key, sha256, mime, bytes, derived_from, uploaded_by_kind, uploaded_by_id, superseded_at, deleted_at, created_at
- `check_runs`: id, application_id, trigger, answers_version, trip_answers_version, created_by_kind, created_by_id, created_at
- `check_results`: id, run_id, field_key, document_id, rule, result (`pass`|`fail`|`unverified`), detail,
  override_by, override_reason, override_at
- `info_requests`: id, application_id, from_status, items (jsonb), template_key, message, created_by, created_at, resolved_at
- `decisions` (insert-only): id, application_id (unique), outcome, gov_reference, decision_date, document_id, recorded_by, created_at
- `price_snapshots`: id, order_id, config_version, currency, government_total_minor, service_total_minor,
  total_minor, fx (jsonb), frozen_at, superseded_at
- `order_lines`: id, order_id, price_snapshot_id, application_id, kind (`government_fee`|`service_fee`),
  amount_minor, currency, original_amount_minor, original_currency, created_at
- `payments`: id, order_id, provider, provider_ref (unique), event_id (unique), occurred_at, amount_minor, currency,
  status (`succeeded`|`unmatched`), unmatched_reason, received_at
- `refunds`: id, order_id, order_line_id, amount_minor, currency, reason_code, note, provider_ref, recorded_by, created_at
- `gov_fee_payments`: id, filing_id, amount_minor, currency, paid_at, card_label, reference, recorded_by, created_at
- `activity_log` (insert-only): id, at, actor_kind, actor_id, action, order_id, application_id, filing_id,
  from_status, to_status, fields (text[]; names only), meta (jsonb; non-personal)
- `access_log` (insert-only): id, at, actor_kind, actor_id, purpose, order_id, application_id, document_id
- `consents`: id, order_id, user_id, country_code, declaration_key, version, text_sha256, locale, accepted_at
- `country_state`: country_code (pk), state (`draft`|`live`), updated_by, updated_at
- `outbox`: id, topic, order_id, payload (jsonb; ids only), created_at, processed_at, attempts, last_error
- `email_log`: id, order_id, kind, to_email, outbox_id, status, provider_message_id, sent_at

## Service functions

All are `async (db: Db, actor: Actor, input) => result`, run in one transaction, and write `activity_log`
(field names only). Errors are `ServiceError` with a stable `code`.

The list below is the plan made before coding (kept for the record). The current list, with inputs and
refusals, is `packages/db/README.md` and `packages/db/src/index.ts`; where they differ, those are right.

```ts
ensureUser(db, actor, { email }): Promise<{ userId }>
createStaff(db, actor, { email, displayName, role }): Promise<{ staffId }>
createDraftOrder(db, actor, { countryCode, productCode, email, arrivalDate, exitDate?, travelerCount, nationality? }): Promise<OrderView>
resumeOrder(db, actor, { orderId } | { publicNo }): Promise<OrderView>
listMyOrders(db, actor, {}): Promise<OrderSummary[]>
updateTrip(db, actor, { orderId, arrivalDate?, exitDate?, productCode? }): Promise<OrderView>
addTraveler(db, actor, { orderId }): Promise<{ applicationId }>
removeTraveler(db, actor, { applicationId }): Promise<void>
saveAnswer(db, actor, { applicationId, key, value, expectedVersion }): Promise<SaveResult>
saveAnswers(db, actor, { applicationId, answers, expectedVersion }): Promise<SaveResult>
saveTripAnswers(db, actor, { orderId, answers, expectedVersion }): Promise<SaveResult>
runChecks(db, actor, { applicationId, trigger? }): Promise<CheckRunView>
overrideCheckResult(db, actor, { checkResultId, reason }): Promise<void>
quoteOrder(db, actor, { orderId, fx }): Promise<Quote>
freezePriceSnapshot(db, actor, { orderId, fx }): Promise<PriceSnapshotView>
recordConsents(db, actor, { orderId, consents: [{ key, version, locale? }] }): Promise<{ recorded }>
markPaidFromPaymentEvent(db, actor, { orderPublicNo, provider, providerRef, currency: 'ILS', lines }): Promise<{ orderId, alreadyProcessed }>
queryQueue(db, actor, { status?, countryCode?, assigned?, search?, limit?, offset? }): Promise<{ rows, counts, total }>
assignToMe(db, actor, { orderId }): Promise<{ assignedTo }>
reassign(db, actor, { orderId, staffId }): Promise<void>
getApplicationDetail(db, actor, { applicationId }): Promise<ApplicationDetail>   // logs access
getFilingData(db, actor, { filingId }): Promise<FilingData>                      // logs access
requestInfo(db, actor, { applicationId, items, message, templateKey? }): Promise<{ infoRequestId }>
resolveInfo(db, actor, { applicationId }): Promise<{ status }>
markReady(db, actor, { applicationId }): Promise<{ status }>
tickFilingStep(db, actor, { filingId, stepKey, done? }): Promise<FilingStepView>
setGovernmentReference(db, actor, { filingId, reference }): Promise<void>
recordGovFeePayment(db, actor, { filingId, amountMinor, currency, paidAt, cardLabel, reference? }): Promise<{ id }>
markSubmitted(db, actor, { filingId }): Promise<{ applicationIds }>
recordDecision(db, actor, { applicationId, outcome, govReference, decisionDate, file: { bytes, mime } }): Promise<{ decisionId, documentId, sha256 }>
transition(db, actor, { applicationId, command, ... }): Promise<{ from, to }>     // the only status writer
registerDocument(db, actor, { orderId, applicationId?, kind, mime, content | { storageKey, sha256, bytes } }): Promise<{ documentId, sha256 }>
issueDocumentLink(db, actor, { documentId }): Promise<{ url, expiresAt }>          // staff issue logged
getDecisionFileForTraveler(db, actor, { applicationId }): Promise<{ bytes, mime, sha256 }>
setCountryState(db, actor, { countryCode, state }): Promise<void>
getCountryStates(db): Promise<Record<string, 'draft' | 'live'>>
recordRefund(db, actor, { orderLineId, amountMinor, reasonCode, note?, providerRef? }): Promise<{ refundId }>
purgeExpired(db, actor, { now? }): Promise<{ purgedOrderIds }>
claimOutbox(db, actor, { limit? }) / completeOutbox(db, actor, { id, error? }) / logEmail(db, actor, {...})
listActivity(db, actor, { orderId }): Promise<ActivityRow[]>
```

## As built: changes after this design was written

The sections above are the plan made before coding. Where they differ from the list below, the list and
`packages/db/README.md` are right.

Schema:

- `access_log` has `purpose` (`detail_view`, `assist_view`, `document_open`, `portal_upload`,
  `passport_search`, `decision_download`) in place of the free `what` column.
- `form_reports` is a new table (form-change reports from agents). It is not in the CONTRACTS table list.
- `payments` has `event_id` (unique) and `occurred_at` next to `provider_ref` (unique).
- `check_runs`, `activity_log` and `outbox` have `seq` (identity) so "latest" and "oldest" stay exact when
  several rows share one timestamp.
- `refunds.refunded_on`; `gov_fee_payments.receipt_document_id` and `note`.
- `activity_log` and `access_log` have no foreign keys on `application_id`, `filing_id` and `document_id`, so
  a removed traveler does not block or erase log rows.
- `order_lines` always holds one `government_fee` and one `service_fee` line per traveler; zero lines are stored.

Services added beyond the first list:

- Back office reads: `listStaff`, `queryQueue` (with logged passport lookups), `getOrderOverview`,
  `getApplicationDetail`, `getFiling`, `listActivity`, `getOrderMoney`, `listFormReports`.
- Back office actions: `overrideCheck`, `recordGovFeePayment`, `recordRefund`, `reportFormChanged`,
  `resolveFormReport`, `previewInfoRequest`, `assignToMe`, `tickFilingStep` with `undo`.
- Traveler site (`services/traveler.ts`): `getCountryState`, `getOrderCompleteness`, `getMyOrder`,
  `listMyInfoRequests`, `recordPassportScan`, `recordCollectionNoticeShown`, `startPayment`; plus
  `listOrderDocuments`, `getDecisionFileForTraveler`, `issueDecisionLink`.
- `markPaidFromPaymentEvent` is idempotent on the provider reference or the event id.
- `requestInfo` returns and enqueues `labels`; the agent's message is never in the outbox.
- `setGovernmentReference` refuses a reference equal to a passport number on the order.
- Refusals are a typed union (`RefusalCode`) thrown as `ServiceError`; `attempt()` gives a discriminated result.
- `devCountries()` marks configs verified for development only, because no real config passes `canGoLive` yet.

## After the review (`docs/reviews/backend.md`)

Migration `0004_review.sql` and the "Changes after review" section of `packages/db/README.md` list everything.
Design points:

- **Roles (B1).** The owner runs migrations and the seed; the apps and the tests connect as a login role that is
  a member of `evisa_app`. Price lines of an unpaid order can be deleted (removing a traveler); a trigger refuses
  it once the order is paid. Default privileges give later tables the app role's rights.
- **Edits after "ready" (B2).** A new internal command `returnToDraft` (`ready_to_submit → draft`) is applied by
  `transition()` when trip answers change after payment; leaving `ready_to_submit` (other than to `submitted`)
  clears the filing's ticks (S4), keeping the payment step when a fee payment was recorded.
- **Config versions (B3).** `configFor(order)` uses the pinned version once paid and refuses
  `config_version_unavailable` rather than fall back to a newer file.
- **Unmatched charges (S2).** Recorded in their own transaction after the refusal rolled back, as a `payments`
  row with `status = 'unmatched'`, plus an outbox event for an admin.
- **Government reference search (B4).** `filings.gov_reference_hmac` lets a passport-shaped term match a
  reference exactly without sending the term as text.
- **Not done:** answers version in the AAD (N1), see ASSUMPTIONS; moving the status write into a
  `SECURITY DEFINER` function owned by the migration role (S9 "longer term").

## Follow-ups for the apps

What the site and back office asked for after their builds and reviews. All additive; reference in
`packages/db/README.md` ("Follow-ups for the apps"), tests in `src/followups.test.ts`.

| Decision | Why |
|---|---|
| New public tables go in `0005_followups.sql`; rights in the apps' sign-in schemas in a separate `0300_auth_maintenance.sql` | Migrations run in name order; the default privileges for `site_auth` and `bo_auth` must run after `0100` and `0200` create those schemas. Applied migrations are never edited |
| The expiry purge of sign-in rows is a service call (`purgeExpiredAuth`), also reachable as `purgeExpired({ includeAuth: true })` | One nightly job can run both in one transaction; the default `purgeExpired` result and behaviour stay as they were. A missing schema or table is skipped, so the call works in any database |
| Rate limits are one fixed-window row per key, changed by one `INSERT ... ON CONFLICT DO UPDATE` | Atomic across instances without advisory locks or transactions; a sliding log would need a row per hit. The edge burst (up to twice the limit) is acceptable for abuse limits |
| `reserveAttempt` is the same table with a conditional `WHERE count < max` on the update | A lockout must not grow while locked and must count exactly under parallel guesses; "reserve first, then check, clear on success" makes the check-then-count race impossible |
| Rate-limit keys are stored as an HMAC (blind-index key, own domain) | Keys usually hold an email or IP address; this keeps them out of the table and backups |
| The refusal reason lives in `decision_reasons`, not on `decisions` | `decisions` is insert-only (grant and trigger), but the reason is staff free text that the retention purge must delete. The new table is write-once with "clear to NULL" as the only allowed update, and no delete |
| Staff paid-only reads are an optional `paidOnly` per call plus a Db-wide `staffReadsPaidOnly` default | Additive for current callers; the back office can switch the rule on in one place, and the check runs before any decryption or access-log write |
| `discardDecisionDocument` marks the row deleted and removes the file, as the purge does | Keeps the hash and who uploaded it; the file (personal data) goes. It refuses a file a decision, a derived copy or a fee payment uses |
| New files get an extension in the storage key (`<documentId>.<ext>` from the sniffed type) | Site N11. The key is stored per document, so older files without an extension are still found |
