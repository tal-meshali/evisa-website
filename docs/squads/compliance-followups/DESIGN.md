# Compliance follow-ups: design

Tal's decisions of 2026-11-30 (project timeline: "can you collect them with a judicial disclaimer?" /
"yes both"), on top of the site review (`docs/reviews/site.md` S7, Q3, Q4) and
`docs/squads/traveler-frontend/ASSUMPTIONS.md` part C.

## A. Religion (Vietnam) and COVID-19 / health (Sri Lanka): explicit, recorded consent

Religion and health data are special-category data (Israeli Privacy Protection Law, Amendment 13; GDPR
art. 9 for EU residents). A disclaimer alone is not a basis for processing them, so they are collected
only after an explicit, unticked-by-default consent per traveler, which is recorded.

### Country config (`@evisa/countries`)
- `schema.ts` (commander-owned, **additive change**): optional `Field.specialCategory`
  `{ category: 'religion' | 'health', reason: 'required_by_destination_government', officialOptional: boolean }`.
  Schema rules: a special-category field must also be `sensitive: true` and `level: 'traveler'` (consent is
  per traveler).
- `officialOptional` says whether the government form accepts no answer / "prefer not to say". Both known
  cases are `false` (the Vietnamese religion box is required; "None" is an answer, not a refusal; the Sri
  Lankan COVID-19 pop-up is Yes/No). When it is `true` a future version should offer that choice; today the
  only alternative offered is not to apply.
- The public projection includes `specialCategory` (metadata only) so the site can place the notice.
- LK and VN were bumped to **v2**; v1 is kept in `configs/history/` and `published.json` has both hashes.

### Database (`@evisa/db`, migration `0007_sensitive_consent.sql`)
- `consents` gains `kind` (`declaration` | `special_category`), `application_id`, `categories text[]`.
  A CHECK keeps the two shapes apart. The old `UNIQUE (order_id, declaration_key, version)` becomes two
  partial unique indexes (order-level rows unchanged; per-traveler rows unique per application). No foreign
  key on `application_id`: removing a traveler from an unpaid draft must not be blocked by, or delete, the
  record that consent was given. Consents are now insert-only (update trigger; delete was already revoked).
- `services/sensitive.ts`:
  - `recordSpecialCategoryConsent(db, traveler, { applicationId, noticeVersion, noticeSha256, locale?, categories? })`
    writes one row (notice version and SHA-256 of the exact text shown, categories, time). No value.
  - `getSpecialCategoryConsents(db, traveler, { orderId })` for the site.
  - `saveAnswers` refuses a non-empty special-category value without a consent covering its category
    (`special_category_consent_missing`, details: application id, field keys, categories). Clearing is allowed.
  - `markSubmitted` refuses (first gap, before steps and reference) when a traveler of the filing has a
    special-category answer and no consent; `getFiling().missing` lists it.
  - `getApplicationDetail().specialCategory`: categories, keys, which are answered, the consent (date,
    notice version), `answeredWithoutConsent`. No values.
- Why the hash comes from the app: `@evisa/db` must not depend on `@evisa/legal` (contract's dependency
  direction). The site builds the notice on the server from the order's own config and passes version +
  hash; the browser never supplies them.
- Values stay in the encrypted answers only. Activity rows carry field names and categories; refusals carry
  keys; the retention purge nulls the encrypted answers and the data key (tested). The assist sheet shows
  the value only on the agent's filing screen (Submission tab), as for every other answer.

### Legal (`@evisa/legal`)
- `SPECIAL_CATEGORY_NOTICE(params, { countryName, categories })` → version 1, `[LEGAL REVIEW]` marker,
  items (what, why, use, who, retention, choice incl. "stop and not apply" and withdrawal, on-behalf),
  `checkboxLabel` "I agree that you collect this to file my application.", markdown and `contentHash`.
- New approval item `specialCategoryData` (lawyer) with a draft sentence, used in the privacy policy;
  new collection-notice item `specialCategories`.

### Site
- Travelers step: until this traveler's consent exists, the first special-category field is replaced by the
  notice and its unticked box (`SpecialCategoryGate`), the other special fields are not rendered (so they are
  never sent). The box posts to `/apply/[orderId]/travelers/consent` (Origin and owner checked); without the
  tick nothing is recorded and an error says so. After consent a line "You agreed on <date>" stands above the
  question. Continue stays refused while the required question is unanswered; the error summary points to
  the box.
- Works without JavaScript (plain form post, 303 back).

### Back office
- Detail header badge: "Sensitive data: consent recorded <date>", or a red "no consent recorded. Do not
  file" when an answer exists without consent (only possible for data saved before this rule).
- Submission tab lists the missing consent; "Mark as submitted" refusal has its own message.

## B. Documents encrypted at rest; crop/convert copy

- `LocalDiskFileStore` seals every file: `"EVF1" | key-id length | key id | IV(12) | GCM tag(16) | ciphertext`,
  AES-256-GCM, fresh random IV per write, AAD = magic + key id + storage key (a file moved to another key or
  path fails). Writes go to a temp file and are renamed. `get` / `readSigned` decrypt; a tampered file is
  `FileIntegrityError` → `file_integrity_failed` in the services, `{ ok: false, reason: 'integrity' }` from
  `readSigned`.
- Keys: `FILE_ENCRYPTION_KEY` (32 bytes base64, required), `FILE_ENCRYPTION_KEY_ID` (default `k1`; dev
  `dev1`), `FILE_ENCRYPTION_OLD_KEYS` (`id:base64,...`) for rotation. `scripts/dev-keys.mjs` prints them.
  `documents.enc_key_id` records the key of each file.
- Existing plaintext dev files: read only when `legacyPlaintext: 'read'` (development default via
  `FILE_STORE_LEGACY_PLAINTEXT`, never in production), and `pnpm --filter @evisa/db reencrypt-files
  [--dry-run]` seals them (and rotates files on old keys), updating `enc_key_id`.
- Copy: documents step says documents are stored encrypted and that a person on our team crops or converts
  them when the portal needs another size or file type; the privacy policy says the same and that the
  uploaded original is kept too.
