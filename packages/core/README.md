# @evisa/core

Pure domain rules for the eVisa service. No I/O, no database, no network. Both apps, `@evisa/db` and
`@evisa/filler` import it. Business constants live in `src/policy.ts` (commander-owned).

```
pnpm --filter @evisa/core typecheck
pnpm --filter @evisa/core test
```

## Entry points

| Import | Use from | Contents |
|---|---|---|
| `@evisa/core` | anywhere, including client components | everything below except crypto and file links |
| `@evisa/core/server` | server code only (uses `node:crypto`) | envelope encryption, blind index, signed file links |
| `@evisa/core/fixtures` | tests and seeds | three small fixture configs (one per filing unit), fake answers, fake FX |

Conventions: money is integer minor units; calendar dates are `YYYY-MM-DD` strings; instants are `Date`;
business time zone is `POLICY.workWeek.timeZone` (`Asia/Jerusalem`). Results carry codes, never answer values.

## Types (`types.ts`)

```ts
interface Actor { kind: 'traveler' | 'staff' | 'system'; id: string; role?: 'agent' | 'admin'; mfaVerifiedAt?: Date }
SYSTEM_ACTOR(name): Actor
type ApplicationStatus = 'draft' | 'needs_fixes' | 'filing' | 'submitted' | 'approved' | 'rejected'   // APPLICATION_STATUSES
type Command = 'requestInfo' | 'travelerResolved' | 'markReady' | 'returnToDraft' | 'markSubmitted' | 'recordDecision'   // COMMANDS
type AnswerValue = string | number | boolean | null
type Answers = Record<string, AnswerValue>      // flat: the config field key ("passport.number") is the property name
type FeeKind = 'government_fee' | 'service_fee'
interface CheckResult { fieldKey?: string; documentId?: string; rule: string; result: 'pass' | 'fail' | 'unverified'; detail: string }
WELL_KNOWN_KEYS = { surname, givenNames, dateOfBirth, sex, nationality,
                    passportNumber: 'passport.number', passportExpiry: 'passport.expiryDate', passportMrz: 'passport.mrz' }
ORDER_NUMBER_RE, isOrderNumber(s), formatOrderNumber(n)      // DV-20418
```

`WELL_KNOWN_KEYS` are the field keys the backend treats specially (search columns, blind index, child price,
MRZ comparison, free-text refusal). Country configs must use exactly these keys for these facts (a test in
`@evisa/db` checks the real configs). `passport.mrz` is reserved: it is not a config field; it holds the two
MRZ lines joined by `\n`.

## Status machine (`status.ts`)

```ts
decideTransition(facts: TransitionFacts, command: Command):
  { ok: true; from; to } | { ok: false; reason: TransitionRefusal }
TRANSITIONS            // per command: allowed `from` and `to` statuses
TRAVELER_EDITABLE      // ['draft', 'needs_fixes']
FINAL_STATUSES         // ['approved', 'rejected']
```

Pure decision. `TransitionFacts` is `{ status, actor, orderPaid }` plus what the command needs:

| Command | From → to | Facts used | Refusal codes |
|---|---|---|---|
| `requestInfo` | draft, filing → needs_fixes | `infoRequestCreated` | `staff_required`, `mfa_required`, `info_request_missing` |
| `travelerResolved` | needs_fixes → draft | `unreplacedInfoItems`, `checksRerun` | `traveler_required`, `info_items_not_replaced`, `checks_not_rerun` |
| `markReady` | draft → filing | `latestCheckRun: { failuresWithoutOverride, current? } \| null` (`current: false` = run made for older answers or trip answers) | `staff_required`, `mfa_required`, `no_check_run`, `checks_stale`, `check_failures` |
| `returnToDraft` | filing → draft | `answersChanged` (any actor; it follows from an edit after payment, never a person's choice) | `illegal_transition` when nothing changed |
| `markSubmitted` | filing → submitted | `filing: { governmentReference, byHandSteps: [{ done, doneByKind }] }` | `staff_required`, `mfa_required`, `filing_missing`, `by_hand_step_not_ticked`, `by_hand_step_not_ticked_by_staff`, `government_reference_missing` |
| `recordDecision` | submitted → approved or rejected | `decision: { outcome, governmentReference, decisionDate, fileSha256 }` | `staff_required`, `mfa_required`, `decision_missing`, `decision_incomplete` |

Every command: wrong starting status → `illegal_transition`; unpaid order → `order_not_paid`. "Staff" means
`actor.kind === 'staff'` with a `role` and a valid `mfaVerifiedAt` (an Invalid Date is refused; its age is checked in `@evisa/db`). Only `transition()` in `@evisa/db` acts on the result.

## Fees (`fees.ts`)

```ts
interface FxRate { from: string; to: 'ILS'; rate: string /* ILS per 1 major unit, decimal string */; source: string; asOf: string }
quoteOrder(config: OfferedCountry, input: {
  productCode: string;
  travelers: Array<{ ref: string; nationality: string; dateOfBirth?: string | null }>;
  arrivalDate?: string | null;
  fx: FxRate[];
}): Quote
convertToIls(amountMinor, currency, rates): { amountMinor: number; rate: FxRate | null }   // exact, rounds half up
currencyExponent(currency): 0 | 2 | 3
class QuoteError { code: 'unknown_product' | 'nationality_not_served' | 'no_travelers' | 'fx_rate_missing' | 'fx_rate_invalid' | 'duplicate_traveler' }
```

`Quote = { countryCode, configVersion, productCode, currency: 'ILS', lines, totals: { governmentFeeMinor,
serviceFeeMinor, totalMinor }, governmentOriginal: [{ currency, amountMinor }], fx /* rates actually used */,
servicePlaceholder }`. Each `QuoteLine = { travelerRef, kind, amountMinor /* ILS */, currency: 'ILS',
original: { amountMinor, currency }, basis: 'traveler' | 'filing' | 'order', carriesFee, child }`.

Rules:
- Exactly one `government_fee` line and one `service_fee` line per traveler. The two kinds are never merged.
- Government fee `per: 'traveler'`: each traveler's line carries the fee. A child price applies when the
  config has one, the date of birth and arrival date are known, and the age on arrival is under `underAge`.
- Government fee `per: 'filing'`: the filing's first traveler carries it; the others get a zero line
  (`carriesFee: false`). Service fee `per: 'order'`: the first traveler carries it, the others get zero lines.
- A zero government fee is a line of zero and needs no exchange rate. ILS needs none either.
- No margin on the government line: conversion is `amount × rate`, rounded half up to the agora.

## Working time and deadlines (`worktime.ts`, `deadline.ts`)

```ts
addWorkingMs(from: Date, ms: number, week: WorkWeek): Date
workingMsBetween(from: Date, to: Date, week: WorkWeek): number
zonedParts(at, timeZone), zonedDate(at, timeZone): 'YYYY-MM-DD', zonedTimeToUtc(y, m, d, h, min, timeZone): Date
isWorkingDay(date, week), cutoffOnOrBefore(date, week): Date

computeFilingDeadline({ paidAt, timing, arrivalDate, workWeek? }): { promiseDeadlineAt, hardDeadlineAt, filingDeadlineAt, binding: 'promise' | 'country' }
promiseDeadline(paidAt, filingPromiseHours, week?), hardDeadline(timing, arrivalDate, week?)
pausePromise({ promiseDeadlineAt, hardDeadlineAt, now }): { remainingMs, filingDeadlineAt }
resumePromise({ remainingMs, previousPromiseDeadlineAt, hardDeadlineAt, now }): FilingDeadline
promiseDeadlineWithPauses(paidAt, hours, pauses: [{ from, to | null }]): Date | null
```

- The clock runs only on `POLICY.workWeek.days` (Sunday to Thursday) from `startHour` (09:00) to
  `cutoffHour` (17:00), Jerusalem wall time, across daylight-saving changes. Paid at or after 17:00, or on a
  Friday or Saturday, starts the next working morning. No holiday calendar.
- Promise deadline = `timing.filingPromiseHours` working hours after payment.
- Hard deadline = the country's last safe apply date (`arrival − latestDaysBeforeArrival`) at 17:00, moved
  back to the previous working day when that date is a Friday or Saturday. It never pauses.
- Filing deadline = the earlier of the two. While paused (needs_fixes) only the hard deadline applies.

## Timing rules (`timing.ts`)

```ts
checkApplyWindow(timing, arrival, today): { state: 'too_early' | 'open' | 'too_late'; earliestApplyDate; lastSafeApplyDate }
checkPassportValidity(timing, { passportExpiry, arrivalDate, exitDate? }): { ok; requiredUntil; reason?: 'expires_too_soon' | 'exit_date_missing' }
earliestApplyDate(timing, arrival), lastSafeApplyDate(timing, arrival)
isIsoDate(s), addDays(date, n), daysBetween(a, b), ageOn(dateOfBirth, on)
```

## Validation rules (`rules.ts`)

```ts
compileValidator(fields, { strict? }): Validator
  validator.validateField(key, value, ctx): ValidationIssue[]
  validator.validate(ctx, level = 'traveler' | 'trip'): ValidationIssue[]
  validator.keys, .has(key), .field(key)
validateField(field, value, ctx), isFieldActive(field, ctx), isEmpty(value)
RULES, RULE_NAMES, unknownRules(fields): string[]
interface RuleContext { today: string; arrivalDate?; exitDate?; answers: Answers; tripAnswers?: Answers }
interface ValidationIssue { fieldKey: string; rule: string; code: string; message?: LocalizedText }
```

Same function in the browser and on the server. Order per field: `when` (inactive field → no issues), then
`required` (rule `required`), then the field type (rule `type`), then each named rule. An unknown rule name
gives one issue with rule `unknownRule` (or `compileValidator(..., { strict: true })` throws).

| Rule | Params | Passes when | Code on failure |
|---|---|---|---|
| `latinOnly` | | ASCII printable only | `not_latin` |
| `latinName` | | letters, space, hyphen, apostrophe, full stop; starts with a letter | `not_latin_name` |
| `maxLength` / `minLength` / `exactLength` | `{ max }` / `{ min }` / `{ length }` | length fits | `too_long` / `too_short` / `wrong_length` |
| `pattern` | `{ regex, flags? }` | the whole value matches | `pattern_mismatch` |
| `digitsOnly`, `noDigits`, `upperCase` | | as named | `not_digits`, `has_digits`, `not_upper_case` |
| `oneOf` | `{ values }` | value (as text) is listed; `[false]` on a boolean means only "No" | `not_allowed` |
| `email`, `phone`, `passportNumber`, `isoDate` | | format | `not_email`, `not_phone`, `not_passport_number`, `not_a_date` |
| `notFuture` / `notPast` | | date ≤ today / ≥ today | `in_future` / `in_past` |
| `minAgeYears` / `maxAgeYears` | `{ years, on?: 'today' \| 'arrival' \| 'exit' }` | age of the date of birth | `too_young` / `too_old` |
| `afterField` / `notBeforeField` / `beforeField` | `{ field }` | date compared with another field (traveler answers, then trip answers) | `not_after_field` / `before_field` / `not_before_field` |
| `minDaysAfter` / `maxDaysAfter` | `{ days, on? }` | date at least / at most `days` after the reference date | `too_soon` / `too_late` |
| `min` / `max` | `{ min }` / `{ max }` | number in range | `too_small` / `too_large` |
| `mustBeTrue` | | boolean is true | `must_be_true` |
| `differentFrom` | `{ field }` | differs from the other field | `same_as_field` |

Type codes: `not_boolean`, `not_number`, `not_a_date`, `not_email`, `not_phone`, `not_latin`,
`not_country_code`, `not_an_option`, `not_text`.

## Checks (`checks.ts`)

```ts
runApplicationChecks({ config, travelerAnswers, tripAnswers?, today, arrivalDate?, exitDate?, documents?: [{ id, kind }] }): CheckResult[]
checkMrzAgainstAnswers(answers, mrzLines | null, { currentYear? }): CheckResult[]
checkDocuments(config, documents): CheckResult[]
failures(results): CheckResult[]
```

| Rule in the result | Key | Meaning |
|---|---|---|
| `fieldRules` (pass), or the failing rule name | field key | field validation, traveler and trip level |
| `passportValidity` | `passport.expiryDate` | pass / fail; `unverified` when the rule counts from exit and no exit date is known |
| `applyWindow` | `arrivalDate` | pass when open, fail when too late, `unverified` when too early |
| `mrzMatch` | the six MRZ-comparable keys | pass / fail against the MRZ; `unverified` with `typed_by_traveler` when there is no MRZ, `mrz_unreadable` when its check digits fail |
| `documentRequired` | `document.<kind>` | fail when a required document is missing |
| `documentPresent` | `documentId` | `unverified`: uploaded, content not reviewed by code |

## MRZ (`mrz.ts`)

```ts
parseMrzTd3(lines: string | string[], { currentYear? }):
  { ok: true; mrz: MrzTd3 } | { ok: false; reason: 'wrong_line_count' | 'wrong_length' | 'invalid_characters' | 'not_a_passport' }
mrzCheckDigit(field: string): number
```

TD3 passports (two lines of 44). `mrz.valid` is true only when all five check digits (number, birth, expiry,
personal number, composite) match and both dates are real; `mrz.checks` says which failed. Reading the image
is not here.

## Redaction (`redaction.ts`)

```ts
findSensitiveInText(text, known?: { passportNumbers?, datesOfBirth? }, { shapes = true, referenceYear? }): SensitiveMatch[]
containsPassportOrDobShape(text, { referenceYear? }): boolean
redactSensitive(text, known?, opts?): string
// SensitiveMatch = { kind: 'known_passport_number' | 'known_date_of_birth' | 'passport_number_shape' | 'date_of_birth_shape'; index; length }
```

The text is normalised first (`normalizeForMatching`: NFKC, every Unicode decimal digit to 0-9, every dash to
`-`); positions are reported against the text as typed. Known values are found in any case, spacing, digit
script or date form (`15/03/1990`, `15–03–1990`, `15\03\1990`, `15 March 1990`, `15-Mar-90`, `15mar1990`,
`15 במרץ 1990`, `19900315`, `900315`, and month-and-year `March 1990`), and five or more consecutive characters
of a known passport number count. With `shapes` on, anything shaped like a passport number (1 to 3 letters +
6 to 9 digits, a space or dash allowed between, or 7+ digits alone or in groups) and any full date in a past
year is flagged too. Order numbers (`DV-20418`), phone numbers written with `+`, and dates this year or later
are not flagged. It is a filter for mistakes, not a proof.

`convertToIls` throws `RangeError` when the result would leave the safe integer range.

## Filing planner (`filing.ts`), files (`files.ts`)

```ts
planFilings(config, travelerRefs: string[]): Array<{ position; unit; travelerRefs; steps: PlannedStep[] }>
MAX_ORDER_TRAVELERS                       // 50: most travelers in one order (ours; a portal's limit is portal.maxGroup)
planSteps(config): PlannedStep[]          // { position, key, label (English), kind, byHand }
interface FileStore { put(key, bytes, opts?); get(key): Promise<Uint8Array>; delete(key); signedUrl(key, { expiresInSeconds, contentType? }): Promise<string> }
class FileNotFoundError
```

`family` and `group` → one per `maxGroup` consecutive travelers (a family without `maxGroup`: one filing); `person` → one per traveler. Every filing gets
its own copy of the config's portal steps.

## `@evisa/core/server` (`crypto.ts`, `filelinks.ts`)

```ts
generateDataKey(): Buffer                                    // 32 random bytes
encryptJson(key, value, aad): Buffer;  decryptJson<T>(key, blob, aad): T
encryptBytes(key, bytes, aad): Buffer; decryptBytes(key, blob, aad): Buffer
interface KeyWrapper { wrap(dataKey, context): Promise<Uint8Array>; unwrap(wrapped, context): Promise<Uint8Array> }
class LocalKeyWrapper implements KeyWrapper                  // new LocalKeyWrapper(masterKey) | LocalKeyWrapper.fromBase64(env.ANSWERS_MASTER_KEY)
keyFromBase64(b64): Buffer                                   // must decode to 32 bytes
blindIndex(hmacKey, passportNumber): string                  // HMAC-SHA-256 hex of the normalised number
normalizePassportNumber(s), sha256Hex(bytes), hmacSha256(key, data), safeEqual(a, b)
class CryptoError { code: 'bad_key' | 'bad_format' | 'decrypt_failed' }

signFileLink(signingKey, { key, expiresInSeconds, contentType?, now? }): { token, expiresAt }
verifyFileLink(signingKey, token, now?): { ok: true; claims: { key, exp, contentType? } } | { ok: false; reason: 'malformed' | 'bad_signature' | 'expired' }
```

AES-256-GCM, blob layout `version(1) | IV(12) | tag(16) | ciphertext`. `aad` binds a blob to its row
(`answers:<applicationId>`, `trip:<orderId>`); a wrapped key is bound to its order (`dek:<orderId>`). Any
changed byte, wrong key or wrong `aad` throws `decrypt_failed`. To use a managed KMS, implement `KeyWrapper`
and pass it to `createDb`.

## Service-fee pricing rules (`src/pricing.ts`, pricing squad)
- `ServiceRuleInput` / `PriceModifier` (Zod): base in ILS agorot per traveler or per order, modifiers `minor`,
  `group_size`, `urgent` (flat agorot or whole percent of the base). `validateServiceRule(input)` returns the
  parsed rule or `RuleIssue[]` (integers, bounded percents, signs, duplicates, no combination below zero).
- `priceServiceUnit(rule, facts)` prices one traveler (or the order) with explained `ServiceComponent`s.
  Stacking: base → minor → group_size → urgent; percents of the base; rounding half away from zero.
- `serviceRuleFromConfig(config)`: the config's `fees.service` as the fallback rule. `offersUrgent(rule)`.
- `quoteOrder(config, { …, serviceRule?, urgent? })`: service lines carry `components`; the quote carries
  `serviceRule` and `servicePlaceholder`. Government lines never see the rule.
- Round 2: `resolveTrack(config, productCode, urgent?)` picks the filed product (the government's urgent track
  where the config links one); the quote prices it (`quote.productCode`, `quote.government`). Government lines
  apply the fee's age bands (`QuoteLine.ageBand`, age on arrival).
- Round 3 (Tal 2026-12-01): no separate urgent filing promise (`URGENT_TRACK_FILING_PROMISE_HOURS` and
  `filingPromiseHoursFor` removed). The filing deadline uses `timing.filingPromiseHours` on both tracks; the
  urgent track's timing is the government's stated time (`Product.governmentProcessing`, display only).
See `docs/squads/pricing/DESIGN.md`.
