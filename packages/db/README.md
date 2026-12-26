# @evisa/db

Postgres schema, migrations and the **service layer** both apps call. Server code only: never import it
from a client component.

- Every service function is `async (db, actor, input)`.
- Each call is one transaction, and writes `activity_log` in that transaction (field **names** only, never values).
- A refused call throws a `ServiceError` with a typed `code`. Nothing else is thrown on purpose.
- `applications.status` is written in exactly one place (`services/transition.ts`); a database trigger
  refuses any other write.

## Changes after review

What the two apps must know after the backend review (`docs/reviews/backend.md`). Every function name and input
shape still works; the changes are additions or stricter refusals. Test file: `src/review.test.ts`.

**1. Database role and environment (B1).** The apps connect as a non-superuser login role that is a member of
`evisa_app`; migrations and the seed connect as the owner. Proposed `.env` lines (the role is created, with
this dev-only password, by `pnpm --filter @evisa/db migrate` outside production):

```sh
DATABASE_URL=postgres://evisa_app_dev:evisa_app_dev_only@127.0.0.1:5432/evisa_dev   # apps (application role)
DATABASE_ADMIN_URL=postgres://evisa:evisa@127.0.0.1:5432/evisa_dev                  # migrate + seed (owner)
TEST_DATABASE_ADMIN_URL=postgres://evisa:evisa@127.0.0.1:5432/postgres              # unchanged
# optional, tests only: TEST_DATABASE_APP_ROLE=evisa_app_test  TEST_DATABASE_APP_PASSWORD=evisa_app_test_dev_only
```

  Until `.env` changes, `DATABASE_URL` still names the owner and everything keeps working (migrate prints a
  warning). Under the app role: `schema_migrations` is not readable, `activity_log`/`access_log`/`decisions`
  are insert-only by grant, money and consent rows cannot be deleted, `order_lines` rows only while the order
  is unpaid. `evisa_dev` already has migration `0004_review.sql` and the role `evisa_app_dev`. Production: create
  the login role by hand (`CREATE ROLE … LOGIN; GRANT evisa_app TO …`); `ensureRuntimeRole` refuses there.

**2. After payment, travelers edit only through an info request (B2).** `saveAnswers`, `saveAnswer`,
`saveTripAnswers`, `recordPassportScan` and traveler `registerDocument` on a paid order refuse
`not_editable { reason: 'paid' }` unless the application is `needs_fixes`, and then only for the field keys /
document kinds the open request names (`{ reason: 'not_requested', key }`). Trip answers: only requested trip
fields, while some traveler of the order is `needs_fixes`. Unpaid drafts are unchanged.
- An edit to trip answers after payment sends every `filing` traveler of the order back to `draft`
  (internal command `returnToDraft`, logged `status.returnToDraft`, outbox `application.status_changed`) and
  re-runs the checks. `transition()` does not accept `returnToDraft`.
- `markReady` refuses **`checks_stale`** when the latest check run was made for older answers or trip answers
  (run `runChecks` again); `markSubmitted` refuses `checks_stale { applicationId }` when that holds for any
  traveler of the filing. Edits always re-run checks, so the apps normally never see it.

**3. Config versions (B3).** `CountryResolver` is now `(code, version?) => CountryConfig | undefined`; a
one-argument resolver still type-checks. Wire **`versionedCountries`** (exported here; `getCountry` /
`getCountryVersion` of `@evisa/countries`), in development `devCountries(versionedCountries)`. Paid orders use
exactly `orders.config_version`; a resolver that ignores the version refuses **`config_version_unavailable`**
on paid orders once the config changes. Unpaid drafts are re-pinned to the newest version by `resumeOrder`.

**4. Database errors (B4).** Every database failure leaves the service layer as a `ServiceError` with
`details: { pgCode, constraint?, table?, retry? }` and no SQL, values or driver message: unique violation and
serialization failure → `conflict` (`retry: true` for the latter), malformed value (bad uuid, NUL byte, number
out of range) → `invalid_input`, anything else → **`database_error`**. `toServiceError(e)` is exported. Search:
a term that could be a passport number (or holds passport-shaped data) is looked up by keyed hash only, so a
government reference is then found only by its exact value (case, spaces and dashes ignored), not by prefix.

**5. Price and payment (S1, S2, S3, N3, N8).**
- Changing `dateOfBirth` or `nationality` on an unpaid order drops the frozen price (`price: null`; quote and
  `startPayment` again). After payment such a change queues `admin.alert { kind: 'price_basis_changed' }`.
- `freezePriceSnapshot` runs the same pay gate as `startPayment` (`country_not_live`, `order_incomplete`,
  `consents_missing`) and refuses staff (`forbidden`). Prefer `startPayment`.
- A verified charge the service refuses (`already_paid`, `payment_mismatch`, `no_price_snapshot`,
  `order_purged`, `trip_dates_missing`, `not_found`, `config_version_unavailable`) is **recorded** as a
  `payments` row with `status: 'unmatched'` and `unmatched_reason`, and queues **`payment.unmatched`** for an
  admin to refund. The refusal then carries `details.recorded = true` and `details.paymentId` (null when the
  order number is unknown: then only the outbox event holds the gateway reference). **Answer the gateway 200**
  in that case; a retry changes nothing. `getOrderMoney().payments[]` has `status` and `unmatchedReason`;
  unmatched rows are not in `totals`.
- An event with the same traveler and fee type twice is `payment_mismatch { reason: 'duplicate_line' }`; the
  same gateway reference for two orders is `payment_mismatch { reason: 'provider_ref_used_for_another_order' }`.
- Paid after the country's last safe filing moment: `admin.alert { kind: 'paid_after_last_safe_filing' }`.

**6. Filing checklist (S4).** When an application leaves `filing` for anything but `submitted`
(`requestInfo`, or a trip edit), its filing's ticks are cleared (logged `filing.steps_reset`); the payment step
keeps its tick when a government fee payment was recorded. The agent ticks the steps again.

**7. Documents and decisions (S5, S6, N5).**
- Staff `registerDocument`: `kind` must be one of `STAFF_DOCUMENT_KINDS` (`decision`, `govFeeReceipt`,
  `portalConfirmation`, `other`) else `unknown_document_kind`; the bytes must be PDF, JPEG, PNG, HEIC or WebP
  (`document_type_not_accepted`); the stored `mime` is the sniffed type, not the claim.
- Traveler uploads: the bytes must be the type claimed in `mime` (and one the config accepts).
- `derivedFrom` and `filingId` must belong to the same order (`not_found`).
- `recordDecision`: `decisionDate` must be on or before today and on or after the payment date (Israel time),
  else `invalid_input { field: 'decisionDate' }`; a `documentId` must be a `decision` document from the
  government, else `decision_incomplete`; the file must be a PDF or image by content.
- Travelers: `issueDocumentLink`, `listDocuments` and `listOrderDocuments` cover the traveler's own uploads
  only; anything else is `not_found`. The decision file goes through `issueDecisionLink` /
  `getDecisionFileForTraveler`. Every link (staff or traveler) re-hashes the stored bytes first
  (`file_integrity_failed`).

**8. Free text (S7).** The passport-data filter now folds full-width and other Unicode digits, every dash,
Hebrew month names, `23-Jul-85`, `850723`, month-and-year of a known date of birth, and 5-character fragments of
a known passport number. It is applied to every staff free-text field: info-request message, override reason,
refund note and gateway reference, fee-payment note, card label and portal reference, form-report description,
portal page and resolution note. A government reference that *contains* a traveler's passport number or date
of birth is `reference_is_passport_number`. Outbox `last_error` and provider ids are blanked where they look
like passport data.

**9. Retention (S8).** `purge_after` is recomputed when trip dates change after payment and on every decision
(kept at least 30 days after a decision, 90 after a refusal). The purge also clears refund notes, fee-payment
notes, form-report text and override reasons.

**10. Staff second factor (S10).** `mfaVerifiedAt` must be a valid `Date`, not more than 5 minutes in the future
and not older than `DbDeps.mfaMaxAgeMs` (default `DEFAULT_MFA_MAX_AGE_MS`, 12 hours; set with
`createDb({ mfaMaxAgeMs })` / `createDbFromEnv({ mfaMaxAgeMs })`). Otherwise `mfa_required { reason }`. Pass the
session's real verification time, not `new Date()`.

**11. Input checks (S11, N4).** Every id must be a UUID and paging values positive integers, else
`invalid_input { field }`. `runChecks` takes `trigger` from the actor (a traveler's run is `traveler_edit`).

**12. Other.** New refusal codes: `checks_stale`, `config_version_unavailable`, `database_error`. New outbox
topics: `payment.unmatched`, `admin.alert`. The passport-search access log row now names the matched order and
application. Two filings can no longer get the same government reference in parallel. New exports:
`versionedCountries`, `toServiceError`, `DEFAULT_MFA_MAX_AGE_MS`, `STAFF_DOCUMENT_KINDS`, `ensureRuntimeRole`,
`adminUrlFromEnv`; `createTestDatabase()` connects as the app role and adds `owner`, `ownerConnectionString`, `appRole`.

## Follow-ups for the apps

Additive: no existing signature or default behaviour changed, except that new files get an extension in their
storage key. Migrations `0005_followups.sql` (tables `rate_limits`, `decision_reasons`) and
`0300_auth_maintenance.sql` (rights and indexes in `site_auth` / `bo_auth`); `evisa_dev` has both. Tests:
`src/followups.test.ts`.

| Need | Call | Notes |
|---|---|---|
| Site N15: later tables in the sign-in schemas | migration `0300` | `ALTER DEFAULT PRIVILEGES` in `site_auth` and `bo_auth` gives `evisa_app` SELECT/INSERT/UPDATE/DELETE on tables (and USAGE/SELECT on sequences) the migration owner creates later; indexes on `"expiresAt"`. A login role created later needs only `GRANT evisa_app TO <role>`. |
| Site N15: expired sign-in rows | `purgeExpiredAuth(db, systemOrAdmin, { now? }): Promise<AuthPurgeResult>` or `purgeExpired(db, actor, { includeAuth: true })` | Deletes `site_auth` and `bo_auth` sessions and verification values past `"expiresAt"`, `bo_auth."rateLimit"` rows untouched for 24 h, and ended `rate_limits` windows. `AuthPurgeResult = { siteSessions, siteVerifications, staffSessions, staffVerifications, staffRateLimits, rateLimits }` (counts). Logged `auth.purged` (counts only). With `includeAuth`, `purgeExpired` returns it as `auth`. |
| Site N11: real file extensions | storage keys; `fileExtensionFor(mime)` | New files are stored as `orders/<orderId>/<documentId>.<ext>` (`pdf jpg png heic webp`, else `bin`; `image/heif` → `heic`). Older files keep their key. Use `fileExtensionFor` for download names (the back office's own map lacks `webp`). |
| Shared rate limit (several site instances) | `hitRateLimit(db, key, limit, windowSeconds): Promise<RateLimitResult>` | Counts every hit; `allowed` while `count <= limit` in a fixed window that starts at the first hit. `RateLimitResult = { allowed, count, remaining, resetAt }`. Not used by the site yet; see [rate limits](#rate-limits-and-attempt-counters). |
| Lockouts (atomic attempt counter) | `reserveAttempt(db, key, { max, windowSeconds }): Promise<RateLimitResult>`, `clearRateLimit(db, key): Promise<void>` | Reserve before checking a password or code; a refused call counts nothing. Clear on success. |
| Refusal reason | `recordDecision(..., { reason? })` | Optional, `rejected` only, 1 to 1000 characters, passport-data filter (`sensitive_data_in_text {field: 'reason'}`), else `invalid_input {field: 'reason'}`. Read back as `getApplicationDetail().decision.reason` (null when none). Never in the outbox or an email. The purge clears it. |
| Discard an unused decision file | `discardDecisionDocument(db, staff, { documentId }): Promise<{ documentId, discarded: true }>` | A `decision` document from the government that no decision, derived copy or fee payment uses. The uploader or an admin (`forbidden` otherwise). Deletes the file, keeps the row as deleted, logs `document.discarded`. Refusals: `not_found` `forbidden` `document_in_use` `file_deleted`. |
| Filing → order without an access row | `getFilingOrder(db, staff, { filingId }): Promise<FilingOrderRef>` | `{ filingId, position, unit, submittedAt, orderId, orderNo, countryCode }`. No names, answers or locks; writes nothing. Unpaid → `not_found`. |
| Open orders before Live/Draft | `countOpenOrders(db, staff, { countryCode }): Promise<{ countryCode, openOrders }>` | The number `setCountryState` returns after the switch, read before it. |
| Staff admin events | `recordStaffAdminEvent(db, adminOrSystem, { event, staffId, fromRole?, toRole? }): Promise<{ activityId, action }>` | `event` ∈ `STAFF_ADMIN_EVENTS` (`invited role_changed disabled enabled mfa_reset`); `role_changed` needs both roles. Writes `activity_log` `staff.<event>`, `meta { staffId, fromRole?, toRole? }`, no email or name. Changes nothing else (use `updateStaff` for the row). Replaces the back office's direct insert in `logStaffAdminEvent`. |
| Review S3: staff must not read unpaid orders | `paidOnly?: boolean` on `getOrderOverview`, `getApplicationDetail`, `getFiling`, `listActivity`, `getOrderMoney`, `listDocuments`, `listOrderDocuments`, `issueDocumentLink`, staff `registerDocument`; or `createDb({ staffReadsPaidOnly: true })` / `createDbFromEnv({ staffReadsPaidOnly: true })` | For a staff actor and an order without `paid_at`: `not_found { what: 'order' }`, checked before anything is decrypted or logged (no access row). Default off, so current callers are unchanged; with the Db default on, `paidOnly: false` opts one call out. Travelers and the system actor are not affected. Recommended: turn the Db default on in the back office. |

New refusal code: `document_in_use`. New exports: `AuthPurgeResult`, `FilingOrderRef`, `PaidOnlyOption`,
`RateLimitResult`, `StaffAdminEvent`, `STAFF_ADMIN_EVENTS`.

Contents: [changes after review](#changes-after-review) · [setup](#setup) · [the Db handle](#the-db-handle) · [actors](#actors-and-who-may-call-what) ·
[refusals](#refusals) · [traveler calls](#traveler-calls) · [payment](#payment) · [documents](#documents) ·
[back office calls](#back-office-calls) · [admin and jobs](#admin-and-jobs) · [tables](#tables) ·
[database guards](#database-guards) · [rate limits](#rate-limits-and-attempt-counters) · [testing](#testing) · [seed](#seed) · [not included](#not-included)

## Setup

```sh
node scripts/dev-keys.mjs                  # writes the three dev keys into .env (see .env.example)
pnpm --filter @evisa/db migrate            # applies migrations/*.sql as DATABASE_ADMIN_URL; creates the DATABASE_URL role (dev)
pnpm --filter @evisa/db seed               # fake data only; safe to run twice
pnpm --filter @evisa/db typecheck
pnpm --filter @evisa/db test               # needs Postgres; each test file creates and drops its own database
```

Environment variables read by `createDbFromEnv`, the migrate script and the seed:

| Variable | Meaning |
|---|---|
| `DATABASE_URL` | the application role the apps connect as (member of `evisa_app`, not a superuser), e.g. `postgres://evisa_app_dev:evisa_app_dev_only@127.0.0.1:5432/evisa_dev` |
| `DATABASE_ADMIN_URL` | the owner, for `migrate` and `seed` only (`MIGRATE_DATABASE_URL` also accepted); falls back to `DATABASE_URL` |
| `ANSWERS_MASTER_KEY` | 32 bytes, base64. Wraps the per-order data keys (local wrapper; production uses a KMS-backed `KeyWrapper`) |
| `PASSPORT_HMAC_KEY` | 32 bytes, base64. Key of the passport-number blind index |
| `FILE_LINK_SIGNING_KEY` | 32 bytes, base64. Signs short-lived file links |
| `FILE_STORE_DIR` | local-disk file store directory, default `.data/files`; a relative value is relative to the repo root (`src/dataDir.ts`), also for migrate/seed |
| `FILE_ENCRYPTION_KEY` | 32 bytes, base64. **Required.** Every stored file is sealed with it (AES-256-GCM) |
| `FILE_ENCRYPTION_KEY_ID` | id of that key, written in each file's header and in `documents.enc_key_id` (default `k1`; dev `dev1`) |
| `FILE_ENCRYPTION_OLD_KEYS` | older keys still needed for reading during a rotation: `id:base64,id:base64` |
| `FILE_STORE_LEGACY_PLAINTEXT` | development only: `read` (default) serves files stored before encryption; `refuse` does not. Production always refuses |
| `TEST_DATABASE_ADMIN_URL` | used by `createTestDatabase`, default `postgres://evisa:evisa@127.0.0.1:5432/postgres` |
| `TEST_DATABASE_APP_ROLE` / `TEST_DATABASE_APP_PASSWORD` | the login role tests connect as, default `evisa_app_test` / `evisa_app_test_dev_only` |

Relative data directories (`FILE_STORE_DIR`, `PAYMENT_STUB_STORE_DIR`, `MAIL_OUTBOX_DIR`) are now resolved against the repo root everywhere (before, the seed wrote to `packages/db/.data`); if you seeded before, move the old files once from the repo root: `mv packages/db/.data/* .data/`.

Migrations are hand-written SQL in `migrations/` (`0001_init.sql` tables and CHECKs, `0002_guards.sql`
triggers, `0003_grants.sql` the `evisa_app` role, `0004_review.sql` the review fixes, `0005_followups.sql` rate
limits and refusal reasons, `0007_sensitive_consent.sql` per-traveler religion/health consent and `documents.enc_key_id`; `0100`/`0200` are the apps' own auth schemas, and `0300_auth_maintenance.sql` gives
`evisa_app` rights on tables added to them later). `migrate(connectionString)` is exported; it records
applied files in `schema_migrations` and runs each file in a transaction. `src/schema.ts` is the Drizzle
mirror of the SQL (`import { schema } from '@evisa/db'` or `@evisa/db/schema`); the SQL is the source of truth.

## The Db handle

```ts
import { createDbFromEnv, devCountries, versionedCountries } from '@evisa/db';

export const db = createDbFromEnv({
  countries: process.env.NODE_ENV === 'production' ? versionedCountries : devCountries(versionedCountries),
  fileBaseUrl: `${process.env.SITE_URL}/files`,   // the app route that serves signed links
});
```

- `createDb({ connectionString, max?, keyWrapper, passportHmacKey, fileStore, countries, now?, mfaMaxAgeMs?, staffReadsPaidOnly? }): Db`
- `createDbFromEnv({ countries, fileBaseUrl, env?, mfaMaxAgeMs?, staffReadsPaidOnly? }): Db & { fileStore: LocalDiskFileStore }`
- `Db = { pool, orm, deps, close() }`. `deps: DbDeps = { keyWrapper, passportHmacKey, fileStore, countries, now, mfaMaxAgeMs, staffReadsPaidOnly? }`.
- `staffReadsPaidOnly: true` makes staff reads refuse unpaid orders with `not_found` (see [follow-ups](#follow-ups-for-the-apps)).
- `CountryResolver = (code: string, version?: number) => CountryConfig | undefined`. Use `versionedCountries`
  (current config without `version`, exactly that version with it), so paid orders keep their rules.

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

**Encrypted at rest (migration 0007, Tal's decision B).** `put` seals the bytes: `"EVF1"`, key-id length, key
id, a fresh random 12-byte IV, the GCM tag, the ciphertext; the AAD binds the key id and the storage key, so
a changed byte, a file copied to another key, or an unknown key id is refused (`FileIntegrityError`; the
services answer `file_integrity_failed`, `readSigned` answers `{ ok: false, reason: 'integrity' }`). `get` and
`readSigned` return the decrypted bytes, so hashes and downloads are unchanged. `inspect(key)` tells sealed
(with key id) from legacy plaintext. Rotation: set a new `FILE_ENCRYPTION_KEY`/`_ID`, move the old pair to
`FILE_ENCRYPTION_OLD_KEYS`, run `pnpm --filter @evisa/db reencrypt-files` (`--dry-run` only counts). The same
script seals files written before encryption and sets `documents.enc_key_id`.

## Religion and health answers (migration 0007, Tal's decision A)

A config field with `specialCategory` (Vietnam `religion`, Sri Lanka `covidVaccinated`) is saved only after
the traveler's explicit consent for that traveler:

| Call | Input | Returns | Refusals |
|---|---|---|---|
| `recordSpecialCategoryConsent` | `{ applicationId, noticeVersion, noticeSha256, locale?, categories? }` (owner) | `{ consentId, categories, noticeVersion, noticeSha256, locale, acceptedAt }` | `not_found` `order_purged` `no_special_category` `invalid_input` |
| `getSpecialCategoryConsents` | `{ orderId }` (owner) | `{ categories, keys, travelers: [{ applicationId, consent }] }` | `not_found` |

The notice version and hash come from `SPECIAL_CATEGORY_NOTICE` in `@evisa/legal`, built by the app on the
server. The row (`consents`, kind `special_category`, `application_id`, `categories`) holds no value and
cannot be changed or deleted. `saveAnswers` refuses `special_category_consent_missing {applicationId, keys,
categories}`; `markSubmitted` refuses `special_category_consent_missing {applicationId}` first, and
`getFiling().missing` lists it; `getApplicationDetail().specialCategory` gives the badge data (no values).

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
   No `mfaVerifiedAt`, an invalid one, one in the future or one older than `mfaMaxAgeMs` (default 12 hours)
   refuses `mfa_required`; an inactive row refuses `staff_inactive`.

`updateStaff(db, admin, { staffId, role?, active?, displayName? })` changes a row. Staff rows are never deleted.

**System.** `SYSTEM_ACTOR` from `@evisa/core`: webhooks, jobs, and `ensureUser`.

## Refusals

```ts
import { attempt, isServiceError, ServiceError, type RefusalCode } from '@evisa/db';

const r = await attempt(() => markSubmitted(db, actor, { filingId }));
if (!r.ok) return showMessage(r.code, r.details);   // r.value otherwise
```

`ServiceError { code: RefusalCode; details: Record<string, unknown> }`. The message is the code itself.
`details` holds only non-personal facts (ids, order numbers, step keys, counts, a SQLSTATE and constraint name).
Database failures are converted to a `ServiceError` at the service boundary (`database_error`, `conflict` or
`invalid_input`, see `toServiceError`), so no SQL text or bound value leaves this package. That makes a
`ServiceError` safe to log. Errors from your own code, or from calls outside this package, are not covered.
Map codes to text in the app; never show the code.

| Group | Codes |
|---|---|
| Who is asking | `staff_required` `admin_required` `mfa_required` `traveler_required` `system_required` `staff_inactive` `forbidden` |
| Request | `not_found` `invalid_input {field}` `version_conflict {currentVersion}` `conflict {pgCode?, retry?}` `database_error {pgCode}` |
| Country and order | `country_not_offered` `country_not_live` `cannot_go_live {reason}` `unknown_product` `nationality_not_served` `order_paid` `order_not_paid` `order_purged` `already_paid` `not_editable {status, reason?, key?}` `config_version_unavailable` `trip_dates_missing` `too_many_travelers {max}` `last_traveler` |
| Answers, documents, consents | `unknown_field {key}` `unknown_document_kind` `document_type_not_accepted {accept}` `document_too_large {maxBytes}` `file_deleted` `file_integrity_failed` `unknown_declaration` |
| Money | `fx_rate_missing` `fx_rate_invalid` `no_price_snapshot` `payment_mismatch` `refund_exceeds_line {refundableMinor}` `price_changed {totalMinor, governmentFeeMinor, serviceFeeMinor}` `consents_missing {missing}` `order_incomplete {completeness}` |
| Back office | `document_in_use {decisionId \| documentId \| govFeePaymentId}` `already_assigned {assignedTo, assignedToName}` `sensitive_data_in_text {field, matches}` `info_request_open` `no_open_info_request` `step_not_found` `step_out_of_order {stepKey, currentStepKey}` `step_not_ticked {stepKey, label}` `step_not_by_person {stepKey, label}` `use_record_gov_fee_payment` `filing_submitted` `reference_missing` `reference_duplicate {orderNo}` `reference_is_passport_number` `gov_fee_not_recorded` `not_ready {applicationId}` `not_overridable` |
| Status machine (`TransitionRefusal` from `@evisa/core`) | `illegal_transition {status}` `info_request_missing` `info_items_not_replaced {items}` `checks_not_rerun` `no_check_run` `checks_stale` `check_failures` `filing_missing` `by_hand_step_not_ticked` `by_hand_step_not_ticked_by_staff` `government_reference_missing` `decision_missing` `decision_incomplete {field}` |

The back office design writes codes in capitals; they are the same words in lower case:
`STEP_NOT_TICKED` → `step_not_ticked`, `STEP_NOT_BY_PERSON` → `step_not_by_person`,
`REFERENCE_MISSING` → `reference_missing`, `REFERENCE_DUPLICATE` → `reference_duplicate`,
`GOV_FEE_NOT_RECORDED` → `gov_fee_not_recorded`, `NOT_READY` → `not_ready`, `MFA_REQUIRED` → `mfa_required`,
`CONFLICT` → `conflict`.

`sensitive_data_in_text`: free text typed by staff (info-request message, notes, reasons, form reports,
card labels, portal references, refund notes and references, form reports) is refused when it contains a
passport number (or 5+ characters of one) or date of birth of the order in any script or date form, or anything
shaped like a passport number, a long digit run or a past date. `matches` names the kinds and positions found,
never the text. It is a filter for mistakes, not a proof.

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
| `saveAnswers` | `{ applicationId, answers, expectedVersion }` | `SaveResult` | `not_editable {status, reason?: 'paid' \| 'not_requested', key?}` `version_conflict` `unknown_field` `order_purged` |
| `saveAnswer` | `{ applicationId, key, value, expectedVersion }` | `SaveResult` | as `saveAnswers` |
| `saveTripAnswers` | `{ orderId, answers, expectedVersion }` | `SaveResult` | as `saveAnswers` |
| `recordPassportScan` | `{ applicationId, mrz, expectedVersion, documentId? }` | `{ outcome: 'unreadable', reason }` or `{ outcome: 'read', version, fields }` | `not_editable` `version_conflict` |
| `recordConsents` | `{ orderId, consents: [{ key, version, locale? }] }` | `{ recorded, missing }` | `unknown_declaration` `order_purged` |
| `recordCollectionNoticeShown` | `{ orderId, contentHash }` (64 hex chars) | `{ recorded }` | |
| `quoteOrder` | `{ orderId, fx: FxRate[] }` | `Quote` (from `@evisa/core`); stores nothing | `fx_rate_missing` `fx_rate_invalid` `trip_dates_missing` |
| `freezePriceSnapshot` | `{ orderId, fx }` (owner or system) | `PriceSnapshotView` | as `quoteOrder`, `order_paid`, `country_not_live` `order_incomplete` `consents_missing` `forbidden` |
| `startPayment` | `{ orderId, fx, expectedTotalMinor }` | `{ orderPublicNo, payerEmail, price }` | `order_incomplete` `consents_missing` `price_changed` `country_not_live` `order_paid` |
| `runChecks` | `{ applicationId }` | `CheckRunView` (trigger comes from the actor) | `order_not_paid` |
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
  replaced. **After payment** a traveler can only change what an open info request names, while that traveler
  is `needs_fixes` (trip fields: while any traveler is), and each such save re-runs the checks; a trip edit sends
  `filing` travelers back to `draft`. Any change that can move the price (trip, product, travelers,
  date of birth, nationality) drops the frozen price of an unpaid order.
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
  otherwise `payment_mismatch` and the order is not paid. A refused charge is kept as an `unmatched` payment
  row with a `payment.unmatched` outbox event, and the refusal has `details.recorded: true`: answer the gateway
  200 then (see [changes after review](#changes-after-review), item 5). On success, in one transaction: payment row,
  `orders.paid_at`, filings and their steps (from the country's filing unit), the deadlines, a first check run
  per traveler, and an `order.paid` outbox event. Application status stays `draft`.
  Refusals: `payment_mismatch` `already_paid` `no_price_snapshot` `trip_dates_missing` `order_purged` `config_version_unavailable`.
- **`getOrderMoney(db, staff, { orderId } | { orderNo })`** → `OrderMoney`: payments, each line with
  `refundedMinor` and `refundableMinor`, totals, refunds.
- **`recordRefund(db, admin, { orderLineId } | { orderId, travelerRef, line }, plus { amountMinor, reasonCode, note?, providerRef?, refundedOn? })`**
  → `{ refundId, refundableMinor }`. Records a refund made at the gateway; it moves no money. Per line, never
  more than the line. `REFUND_REASON_CODES`: `cancel_before_filing our_error gov_refusal gov_fee_change
  duplicate goodwill`. Refusals: `admin_required` `order_not_paid` `refund_exceeds_line` `sensitive_data_in_text`.

## Documents

Files are stored unchanged under `orders/<orderId>/<documentId>.<ext>` (extension from the stored type,
`fileExtensionFor`; files stored before the follow-ups have no extension); the SHA-256 and size are recorded.

| Call | Actor | Input | Result |
|---|---|---|---|
| `registerDocument` | owner or staff | `{ applicationId?, orderId?, filingId?, kind, mime, content: Uint8Array, source?, derivedFrom? }` | `{ documentId, sha256, bytes, state: 'accepted' }` |
| `listDocuments` | owner or staff | `{ applicationId, includeSuperseded? }` | `DocumentView[]` |
| `listOrderDocuments` | owner or staff | `{ orderId }` | `DocumentView[]` |
| `issueDocumentLink` | staff, or the owner for their own uploads | `{ documentId, purpose?, paidOnly? }` (`document_open` default, `portal_upload`, `assist_view`) | `{ url, expiresAt, mime, sha256 }` |
| `discardDecisionDocument` | the staff uploader, or an admin | `{ documentId }` | `{ documentId, discarded: true }` |
| `getDecisionFileForTraveler` | owner | `{ applicationId }` or `{ decisionId }` | `{ bytes, mime, sha256, outcome, decisionDate }` |
| `issueDecisionLink` | owner | `{ decisionId }` or `{ applicationId }` | `{ url, expiresAt, mime, sha256, outcome }` |

- A traveler upload must name a document kind of the country config, match its `accept` list and `maxBytes`
  (and its bytes must be the type claimed in `mime`), and the application must be `draft`, or `needs_fixes` with
  that kind requested once the order is paid. Refusals: `unknown_document_kind` `document_type_not_accepted`
  `document_too_large` `not_editable` `order_purged`. A new upload of the same kind supersedes the old one.
- `state` is always `accepted`: image checks (photo size, face, background) are not built.
- Staff store one of `STAFF_DOCUMENT_KINDS` (`decision`, `govFeeReceipt`, `portalConfirmation`, `other`) as a
  PDF, JPEG, PNG, HEIC or WebP (by content; the stored `mime` is the detected type); a traveler may not set
  `source` to anything but `traveler` (`forbidden`). `derivedFrom` and `filingId` must be of the same order.
- The owner sees and links only their own uploads; staff-side files do not exist for them (`not_found`), and
  the decision file goes through `issueDecisionLink` / `getDecisionFileForTraveler`.
- Every file open is written to `access_log`. Every link and download re-hashes the stored bytes and refuses
  `file_integrity_failed` when they differ from the recorded hash; `file_deleted` after the purge.

## Back office calls

Actor: staff with a verified second factor. "Admin" means the staff row's role is `admin`.

### Reading

| Call | Input | Result |
|---|---|---|
| `listStaff` | `{ includeInactive? }` | `StaffView[]` `{ staffId, displayName, email, role, active }` |
| `queryQueue` | `QueueInput` | `QueueResult` |
| `getOrderOverview` | `{ orderNo }` or `{ orderId }`, `paidOnly?` | `OrderOverview` |
| `getApplicationDetail` | `{ applicationId, orderNo?, purpose?, paidOnly? }` | `ApplicationDetail` |
| `getFiling` | `{ filingId, purpose?, paidOnly? }` | `FilingView` |
| `getFilingOrder` | `{ filingId }` | `FilingOrderRef` (no access row; paid orders only) |
| `listActivity` | `{ orderId, applicationId?, filter?: 'all' \| 'activity' \| 'access', before?, limit?, paidOnly? }` | `ActivityEntry[]`, newest first |
| `countOpenOrders` | `{ countryCode }` | `{ countryCode, openOrders }` |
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
  or not it matched (one row per matched application, naming it). Such a term is never sent to the database as
  text: government references are then matched exactly by keyed hash, not by prefix. The term itself is never stored or logged; a match shows `matchedBy: 'passport'` and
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
| `markReady` | staff | `{ applicationId }` | `{ status }` | `no_check_run` `checks_stale` `check_failures` `illegal_transition` `order_not_paid` |
| `tickFilingStep` | staff | `{ filingId, stepKey, undo? }` | `{ steps }` | `not_ready` `step_not_found` `step_out_of_order` `use_record_gov_fee_payment` `filing_submitted` |
| `setGovernmentReference` | staff | `{ filingId, reference }` | `{ reference }` | `reference_missing` `reference_duplicate` `reference_is_passport_number` `filing_submitted` |
| `recordGovFeePayment` | staff | `{ filingId, amountMinor, currency, cardLabel, paidAt?, portalRef?, receiptDocumentId?, note? }` | `{ govFeePaymentId, steps }` | `not_ready` `step_out_of_order` `filing_submitted` `sensitive_data_in_text` |
| `markSubmitted` | staff | `{ filingId }` | `{ applicationIds, governmentReference, submittedAt }` | `not_ready` `step_not_ticked` `step_not_by_person` `gov_fee_not_recorded` `reference_missing` `reference_duplicate` `checks_stale {applicationId}` `filing_submitted` `conflict` |
| `recordDecision` | staff | `RecordDecisionInput` (optional `reason`, rejected only) | `{ decisionId, documentId, sha256, status }` | `illegal_transition` `decision_incomplete` `document_type_not_accepted` `invalid_input {field: 'decisionDate' \| 'reason'}` `reference_is_passport_number` `sensitive_data_in_text {field: 'reason'}` `file_deleted` `file_integrity_failed` |
| `transition` | as the command | `{ command, ...input of the named call }` | `{ applicationIds, status }` | those of the named call |
| `reportFormChanged` | staff | `{ countryCode?, filingId?, portalPage?, changeKind, description, canFinishByHand }` | `{ formReportId }` | `sensitive_data_in_text` |
| `resolveFormReport` | admin | `{ formReportId, note? }` | | `conflict` (already resolved) `sensitive_data_in_text` |
| `recordRefund` | admin | see [payment](#payment) | | |

- **Statuses.** `draft → needs_fixes → draft`, `draft → filing → submitted → approved | rejected`,
  `filing → needs_fixes`, and `filing → draft` when the trip answers change after payment
  (internal; not a command the apps call). Leaving `filing` for anything but `submitted` clears the
  filing's ticks. `transition(db, actor, { command: 'requestInfo' | 'travelerResolved' |
  'markReady' | 'markSubmitted' | 'recordDecision', ... })` and the named calls are the same code.
- **`overrideCheck`** needs a reason and applies to one failed result of the latest run. A new run (after any
  answer change) starts without overrides. `markReady` needs a run made for the current answers version
  and trip answers version with no failure lacking an override (else `checks_stale` / `check_failures`).
- **`requestInfo`** pauses the promise clock and enqueues `info.requested` with `labels` (the English labels
  of the requested fields and documents from the country config). The email is built from `labels` only;
  **the agent's `message` is never in the outbox payload or any email**. It is stored on the info request
  and shown to the traveler after sign-in (`listMyInfoRequests`). `resolveInfo` (the traveler who owns the order; staff cannot call it) needs
  every item replaced, resumes the clock, re-runs the checks and returns the application to `draft`.
- **Filing steps** are copied from the country config at payment and are ticked in order, one at a time,
  each recording who and when. A by-hand step can be ticked only by a signed-in staff member; no system
  actor can tick it, and a CHECK constraint enforces the same in the database. `undo` reverses only the
  last ticked step. The payment step is ticked only by `recordGovFeePayment`. All travelers of the filing
  must be `filing` first.
- **`setGovernmentReference`** refuses a reference already used on another filing (`reference_duplicate`,
  with the other order's number; checked under a lock, so two filings cannot race to the same reference) and a
  reference that equals or contains a passport number or date of birth of any traveler on the order
  (`reference_is_passport_number`).
- **`recordGovFeePayment`**: `cardLabel` is a label such as "Company card ending 4821"; card numbers are
  refused. Zero records "the portal asked for no payment".
- **`markSubmitted`** moves every traveler of the filing to `submitted` together and enqueues
  `filing.submitted`. It needs every step ticked, by-hand steps ticked by staff, the government fee recorded
  (when the filing has a payment step) and the reference set.
- **`recordDecision`** is the only way to `approved` or `rejected`. It needs the outcome, the government
  reference (`govReference`, alias `reference`), a decision date between the payment date and today (Israel
  time), and the government's file (`file: { bytes, mime }`, a PDF or image by content, or the `documentId` of a
  stored `decision` document from the government). The file is stored byte for byte with its hash. A CHECK
  constraint refuses a final status without a decision row. Rejected starts the 90-day deletion clock; any
  decision keeps the data at least 30 days. Enqueues `decision.recorded` (ids and outcome only).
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
| `purgeExpired` | system or admin | `{ now?, limit?, includeAuth? }` | `{ purgedOrderIds, filesDeleted, auth? }` |
| `purgeExpiredAuth` | system or admin | `{ now? }` | `AuthPurgeResult` (counts) |
| `countOpenOrders` | staff | `{ countryCode }` | `{ countryCode, openOrders }` |
| `recordStaffAdminEvent` | admin or system | `{ event, staffId, fromRole?, toRole? }` | `{ activityId, action }` |
| `hitRateLimit(db, key, limit, windowSeconds)`, `reserveAttempt(db, key, { max, windowSeconds })`, `clearRateLimit(db, key)` | no actor | see [rate limits](#rate-limits-and-attempt-counters) | `RateLimitResult` |
| `claimOutbox` | system | `{ limit?, topics? }` | `OutboxEvent[]` |
| `completeOutbox` | system | `{ id, error? }` | |
| `logEmail` | system | `{ orderId?, kind, toEmail, outboxId?, status, providerMessageId? }` | `{ emailLogId }` |

- **`setCountryState`** to `live` asks `canGoLive(config)` from `@evisa/countries` and refuses
  `cannot_go_live {reason}`. Draft is always allowed; existing orders continue.
- **`purgeExpired`** deletes, for each order past `purge_after`: every stored file, the encrypted answers,
  the wrapped data key, names, the passport index, the info-request messages, refund and fee-payment notes,
  form-report text, override reasons and refusal reasons. It keeps the order number,
  payer email, money rows, statuses, government reference and the logs. Orders with a submitted, undecided
  application are skipped. Run it daily, with `includeAuth: true` to also delete expired sign-in rows (or call
  `purgeExpiredAuth` from the same job).
- **Outbox.** The service layer only enqueues; a worker in the app claims, sends and completes. Payloads
  hold ids and codes only.

  | Topic | Payload | Email |
  |---|---|---|
  | `order.paid` | `orderId, publicNo, priceSnapshotId` | payment received |
  | `info.requested` | `orderId, publicNo, applicationId, infoRequestId, labels` | action needed |
  | `filing.submitted` | `orderId, publicNo, filingId, applicationIds` | filed |
  | `decision.recorded` | `orderId, publicNo, applicationId, decisionId, outcome` | decision ready |
  | `payment.unmatched` | `orderId, publicNo, paymentId, reason, amountMinor` (or `providerRef, eventId` when the order is unknown) | none: admin refunds at the gateway |
  | `admin.alert` | `kind` (`price_basis_changed`, `paid_after_last_safe_filing`), `orderId, publicNo`, ids | none: admin looks |
  | `application.status_changed` | `orderId, applicationId, from, to, command` | none |

  `claimOutbox` locks rows with `SKIP LOCKED` and counts an attempt; `completeOutbox({ id })` marks it done,
  with `error` it stays for a retry. The payer email is on the order: read it with a system-side query on
  `orders.email` in the worker.

## Tables

`users`, `staff`, `orders`, `applications`, `filings`, `filing_steps`, `documents`, `check_runs`,
`check_results`, `info_requests`, `decisions`, `price_snapshots`, `order_lines`, `payments`, `refunds`,
`gov_fee_payments`, `activity_log`, `access_log`, `consents`, `country_state`, `outbox`, `email_log`, and
`form_reports`, `rate_limits`, `decision_reasons` (added). Column lists: `migrations/0001_init.sql`. Points an app developer may need:

- Passport-grade data lives only in `applications.answers_enc`, `orders.trip_answers_enc` (AES-256-GCM, one
  data key per order, wrapped by the master key) and in stored files. `applications.surname` and
  `given_names` are plain copies for the queue; `passport_hash` is the HMAC blind index. All are removed by
  the purge.
- `access_log(at, actor_kind, actor_id, purpose, order_id, application_id, document_id)`. `purpose` is one of
  `detail_view assist_view document_open portal_upload passport_search decision_download`.
- `payments` has `provider_ref` and `event_id` (both unique), `occurred_at`, and `status` `succeeded` or
  `unmatched` (a charge to refund, with `unmatched_reason`).
- `orders.public_no` is the order number (`formatOrderNo` in `@evisa/core`), safe for URLs and emails.
- Money is integer minor units. `order_lines` keeps both the ILS amount and the original amount and currency.

## Database guards

Enforced in Postgres as well as in code (`migrations/0002_guards.sql`):

- `applications.status` changes only inside a transaction that set `evisa.transition` to
  `<applicationId>:<newStatus>`; only the transition writer does.
- `approved` or `rejected` requires a decision row; `submitted` requires the application's filing to hold the
  same government reference and every by-hand step ticked by staff; `filing` requires a check run for
  the current answers version; `filing → draft` is legal (an edit after "ready").
- Encrypted answers cannot be rewritten once an application is submitted or decided (only nulled by the purge).
- `order_lines` rows can be deleted only while the order is unpaid; never truncated.
- `activity_log`, `access_log` and `decisions` are insert-only (no update, delete or truncate).
- `decision_reasons` is written once; afterwards the reason can only be set to NULL (the purge). No delete.
- `orders.paid_at` and `orders.public_no` cannot change once set.
- A by-hand filing step can only be marked done by staff.
- `order_lines.kind` is `government_fee` or `service_fee`; amounts are never negative.
- `0003_grants.sql` creates the role `evisa_app` (no login) with only the rights the service layer needs;
  `0004` adds default privileges so tables added by later migrations get them too (a later migration that adds
  an insert-only or money table must revoke UPDATE/DELETE itself). The apps connect as a login role that is a
  member of it, never as the owner: the owner (a superuser locally) could switch the triggers off.
- These guards repeat the service rules so a forged `evisa.transition` token alone is not enough; they are not a
  full second implementation (for example, the trigger does not check check-run failures or overrides).

## Rate limits and attempt counters

For limits that must hold across several instances of an app. One row per key in `rate_limits`, changed by one
`INSERT ... ON CONFLICT DO UPDATE` per call, so parallel calls from any number of instances count exactly
(tested with 40 parallel hits). No actor: these are plumbing for sign-in and form limits.

```ts
import { clearRateLimit, hitRateLimit, reserveAttempt } from '@evisa/db';

// A plain limit: 5 code emails per address per hour (every hit counts, refused ones too).
const r = await hitRateLimit(db, `site:code-email:${email}`, 5, 3600);
if (!r.allowed) return tooMany(r.resetAt);

// A lockout: reserve an attempt before checking; at most 5 per 15 minutes; clear on success.
const a = await reserveAttempt(db, `bo:pw:${email}`, { max: 5, windowSeconds: 900 });
if (!a.allowed) return locked(a.resetAt);
if (await passwordOk()) await clearRateLimit(db, `bo:pw:${email}`);
```

- `RateLimitResult = { allowed, count, remaining, resetAt }`.
- Fixed window per key: it starts at the first hit and lasts `windowSeconds`; the first hit after it starts a new
  window at 1. Up to twice the limit can pass across a window edge; the site's in-process limiter is a sliding
  window, so moving to this changes the edge behaviour slightly.
- `reserveAttempt` is a conditional update: while `count >= max` in the window it writes nothing and returns
  `allowed: false`, so the lock ends `windowSeconds` after the window's first attempt.
- The key is stored only as an HMAC (the Db's blind-index key, its own domain), never as text. Prefix keys per use
  (`site:`, `bo:`) so two limits never share a row by accident. Never put passport data in a key.
- `key` 1 to 512 characters; `limit`/`max` and `windowSeconds` (up to 31 days) positive integers, else
  `invalid_input {field}`. Ended windows are deleted by `purgeExpiredAuth`.

## Testing

```ts
import { createTestDatabase } from '@evisa/db/testing';

const t = await createTestDatabase();          // or { countries: getCountry }
afterAll(() => t.drop());
const admin = await t.staffActor('admin');     // staff row + actor whose second factor is always fresh (reads the test clock)
t.setNow(new Date('2026-12-01T08:00:00Z'));    // fixed clock; null = real time
```

Returns `{ db, connectionString, ownerConnectionString, owner, appRole, name, fileStore, fileDir, setNow, staffActor, drop }`.
Each call creates a database named `evisa_test_<random>`, migrates it as the owner, and gives a `db` connected as
the application role (`evisa_app_test`, created if missing; member of `evisa_app`, not a superuser), as the apps
connect. `owner` is a `pg.Pool` as the owner for tests that must bypass the app role on purpose. It uses random keys, a temp-dir file store and the
fixture countries of `@evisa/core/fixtures` (`MA` family, `LK` group, `VN` person, `TZ` unverified).
One per test file; always `drop()`.

## Seed

`pnpm --filter @evisa/db seed` (with the dev keys in `.env`). It runs the migrations, connects as the owner
(`DATABASE_ADMIN_URL`), uses the real registry of `@evisa/countries` through `devCountries(versionedCountries)`,
switches LK, MA and VN to Live, and creates:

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

## Pricing platform (migration 0006, `src/services/pricing.ts`, pricing squad)
- Tables `service_price_rules` (versioned, insert-only, consecutive versions) and `order_price_options` (urgent
  choice, frozen once paid). `price_snapshots` records the rule id/version/source, placeholder and urgent;
  `order_lines.components` keeps a service line's explained sub-lines. A frozen price can no longer be updated
  (only `superseded_at`, once); order lines cannot be updated.
- `getServicePricing(db, anyActor, { countryCodes })`, `listPricing` / `getPricingDetail` (staff),
  `saveServiceRule(db, admin, { countryCode, expectedVersion, baseMinor, per, modifiers, note? })` (step-up:
  second factor within `PRICING_STEP_UP_MAX_AGE_MS`; logs `pricing.rule_saved`), `setOrderUrgent`,
  `getOrderPricingChoices` (owner). `quoteOrder`, `freezePriceSnapshot` and `startPayment` price the service fee
  with the active rule; `PriceSnapshotView` has `lines[].components` and `serviceRule`.
- Government urgent track and child bands (migration 0009, round 2): `orders.product_code` is the product filed
  (the urgent-track product when urgent); `setOrderUrgent` switches it; `price_snapshots.product_code` and
  `urgent` (= urgent track) are frozen; `order_lines.age_band_under` names a government child band.
  `markPaidFromPaymentEvent` uses the country's `timing.filingPromiseHours` on both tracks (round 3, Tal);
  `queryQueue` rows have `urgentTrack` and open urgent orders sort first (deadline sort: done last, then urgent,
  then filing deadline); `OrderOverview.urgentTrack`. `QueueRow.governmentProcessing` and
  `OrderOverview.governmentProcessing`: the government's stated processing time of the filed product (from the
  pinned config version, else the latest config; null when none is stated), shown next to the urgent badge.
- Tests: `src/pricing.test.ts`.

## Details confirmation (migration 0008, `src/services/details.ts`, auth follow-ups)

Tal's decision 1: before paying, the traveler confirms that every detail matches the passport and is correct.

- `orders.details_revision` moves (trigger) on every new trip-answers version, every traveler added or removed and
  every change of a traveler's `answers_version`; it never goes back.
- `getDetailsConfirmation(db, actor, { orderId })` → `{ revision, confirmed, confirmedAt, confirmedRevision }`. Owner or staff.
- `confirmDetails(db, actor, { orderId, revision, text, locale? })`: owner, unpaid order. Stores a `consents` row
  (`declaration_key = 'details_accuracy'` = `DETAILS_ACCURACY_KEY`, `version` = revision, `text_sha256` of the
  sentence shown; no answer values). Refuses `details_changed` ({ revision }) when the answers moved since the page
  was drawn; `order_paid`, `order_purged`, `invalid_input`.
- `startPayment(..., { requireDetailsConfirmed: true })` refuses `details_not_confirmed` ({ revision }) unless the
  confirmation is at the current revision (the site passes it; without the option the call is unchanged).
- `getApplicationDetail(...).detailsConfirmation` gives the back office the same view.
- The seed confirms before it pays.

## Language of an order (migration 0013)

`orders.locale` (`en` or `he`) is the language the traveler last used on the site; the site writes later emails in it.
`createDraftOrder` takes `locale?`, and `setTravelerLocale(db, traveler, { locale, orderId? })` changes one order (at
payment) or all of the traveler's (language switch). Refusals: `traveler_required`, `invalid_input`, `not_found`.
