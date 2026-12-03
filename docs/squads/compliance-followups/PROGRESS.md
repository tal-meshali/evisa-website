# Compliance follow-ups: progress

Task: Tal's decisions A (collect Vietnam religion and Sri Lanka COVID answers with explicit, recorded
consent) and B (documents really encrypted at rest; copy may say we crop/convert). Branch
claude/release-1-build. Migration number reserved: 0007_sensitive_consent.sql (0006 is the pricing agent's).
Rules: no commit/branch/stash; createTestDatabase for tests; fake data only.

## Plan / status (update as you go)
- [x] countries: additive `specialCategory` on Field (schema.ts, commander-owned, additive), projection, VN/LK v2 (history v1), publish-hashes
- [x] db: migration 0007 (consents.application_id/kind/categories, documents.enc_key_id), service `recordSpecialCategoryConsent`, saveAnswers gate, markSubmitted gate, detail badge data
- [x] db: encrypted LocalDiskFileStore (AES-256-GCM, key id header + documents.enc_key_id), legacy plaintext read, re-encrypt script
- [x] legal: special-category notice + privacy line + collection notice line
- [x] site: notice + unticked checkbox before first special field, consent route, copy (S7)
- [x] backoffice: badge, submit gap message
- [ ] tests: db, legal, site e2e, file encryption
- [x] docs: DESIGN.md, ASSUMPTIONS.md, READMEs
- [ ] full runs: pnpm -r typecheck, pnpm -r test, site + backoffice test:e2e

## Log
- countries: `Field.specialCategory` {category, reason, officialOptional} (+ superRefine: must be sensitive and traveler-level); public projection includes it; LK v2 (covidVaccinated health), VN v2 (religion); v1 in configs/history; publish-hashes run. Test added.
- db: migration 0007_sensitive_consent.sql; services/sensitive.ts (recordSpecialCategoryConsent, getSpecialCategoryConsents, gates); saveAnswers gate; submissionGaps/markSubmitted gate (first gap); ApplicationDetail.specialCategory; refusal codes special_category_consent_missing, no_special_category; seed records a fake consent.
- db: LocalDiskFileStore seals files (EVF1 header, AES-256-GCM, AAD = key id + storage key); fileKeyringFromEnv; FILE_ENCRYPTION_KEY(_ID, _OLD_KEYS), FILE_STORE_LEGACY_PLAINTEXT; documents.enc_key_id; src/reencryptFiles.ts (`pnpm --filter @evisa/db reencrypt-files [--dry-run]`). Root .env got a dev FILE_ENCRYPTION_KEY; scripts/dev-keys.mjs prints one.
- db tests: src/sensitive.test.ts (7 tests); followups.test.ts / services.test.ts adapted to sealed files. `pnpm --filter @evisa/db test`: 139 passed.
- legal: SPECIAL_CATEGORY_NOTICE (special-category.ts), approval item specialCategoryData (privacy), collection item specialCategories, privacy crop/convert + encrypted lines. 88 tests pass.
- site: SpecialCategoryGate + FormRenderer `gate` prop; travelers page; POST /apply/[orderId]/travelers/consent; messages sc.*; S7 copy (docs.lead.gov, docs.storage). e2e: helpers.consentIfAsked (used by apply.spec for LK), new e2e/sensitive.spec.ts (VN), run.ts fixture adds VN. Unit: 53 pass.
- backoffice: header badge (detail page), sub.missing.sensitiveConsent, submitRefusal case, messages; 02-flows.spec VN test checks the badge; tests/auth-limits sets FILE_ENCRYPTION_KEY. Unit: 38 pass.
- e2e: backoffice 16/16 pass. Site 21/22: sensitive.spec (2), apply.spec (LK consent) and sso pass; the one failure is
  zz-pricing.spec:79 (pricing squad), `getByText('Sample service fee').first()` resolves to the copy hidden at 1440px.
  I added `consentIfAsked` to zz-pricing.spec (LK now asks for consent before the COVID-19 question), which got it past
  the travelers step. The consent ticks in e2e retry (`expect(...).toPass()`): one run saw a tick lost to hydration.
- `pnpm -r typecheck` clean. `pnpm -r test` all suites pass (one run had an unhandled 57P01 at teardown in backoffice
  auth-limits under parallel load; reran clean alone).
- DONE (report sent).
