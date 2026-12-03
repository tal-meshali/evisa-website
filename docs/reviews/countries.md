# Review: `packages/countries` (country configs)

Reviewed 2026-11-29 against `docs/CONTRACTS.md`, `docs/plan.md`, the three family fillers
(`README`, `TEMPLATE` files, `targets/mock.js`, `targets/live.js`, `fill.js`), the three mocks (README,
openapi) and the project notes (`reference-*.md`). Nothing in the package was edited.

## Verdict: approve with fixes

No blockers. The package can be merged as a draft that other squads build on: every hand-kind step is by
hand, the fees are two structures, nothing can go Live, there is no personal data, and today's public
projection leaks nothing. The field lists match the fillers closely, and the assumptions file is honest
about what is unverified.

Fifteen should-fix items follow. Items 1 to 4 should be done before any other squad depends on the
behaviour; item 5 before the first paid order; item 6 before Sri Lanka can be verified.

## Test results

| Command | Result |
|---|---|
| `pnpm --filter @evisa/countries typecheck` | Passed (exit 0) |
| `pnpm --filter @evisa/countries test` | Passed: 1 file, 49 tests |

Checked on a temporary copy outside the repo:

| Check | Result |
|---|---|
| Change `latestDaysBeforeArrival` 7 to 8 in `lk.ts` without a version bump | The hash guard test fails with "LK changed but is still v1" |
| `publish-hashes` on that change | Refuses, exit 1 |
| Registry freezing | The list, option arrays, value maps, rule params and steps are all frozen; a write throws |
| Public projection of the three real configs | No `official`, portal step, note or template survives |

## What was compared, and what matched

| Country | Matches the source |
|---|---|
| Sri Lanka | All 29 mapped fields sit in the exact order of `targets/live.js`, with order 13 and 26 left free for "Requested visa days" and email. Dates are `dateMDY`. Gender and purpose option texts match. The three visa questions and the COVID question are asked of the traveler; the filler always ticks "No". Step order matches the live flow |
| Morocco | Step order matches `live.js`: check, email twice and terms, CAPTCHA, emailed link, one-time code, Eligibility, Travel Conditions, Personal, Further, Attachments, validation, payment. Dates are `dateDMYSlash`. Home-page option texts match. Upload limits and photo size match. All seven conditions are present |
| Vietnam | Step order matches `live.js`: notice, uploads, pre-fill check, form, review, CAPTCHA, submit, record code, payment, bank code. Dates are `dateDMYSlash`. Photo spec matches. Emergency contact, employer and expenses are included. All six declaration statements are present |

Fee facts: every government fee has a recorded source.

| Fee | Source in the notes |
|---|---|
| LK 0 USD for ISR | `reference-srilanka-eta-family`: read on eta.gov.lk on 2026-11-27 |
| MA 770 and 1,100 MAD per person | `reference-morocco-evisa-portal`: "Fees seen 2026-11-27"; per person is from the filler README (terms) |
| VN 25 and 50 USD | `reference-vietnam-evisa-family`: live facts from public pages, 2026-11-27 |

The service fee (ILS 99) is flagged `placeholder: true`. Numbers that are not sourced are listed in
should-fix 8.

## Blockers

None.

## Should-fix

### 1. The public projection strips by name, so any field added later is public by default
`src/public.ts:44-53`

The projection removes four named keys and copies everything else. The schema may only grow ("additive
changes only"), so the next internal field added anywhere is sent to browsers without anyone deciding so.

Failing example (run on a copy): a config object carrying `agentNotes` at the top level,
`documents[0].portalSelector`, `declarations[0].portalCheckbox`, `products[0].portalCode`,
`fields[0].officialAlt`, `fields[0].options[0].official` and `content.agentScript`. All seven appear in
`JSON.stringify(publicProjection(config))`.

Fix: build the public object from an explicit list of keys at every level (country, field, option,
document, declaration, product, fee, timing, content). Add a test that fails when a schema key is in
neither the public list nor a "private" list.

### 2. The package root is not browser-safe, and the subpath export exposes raw configs
`src/index.ts:2`, `src/registry.ts:16`, `src/hash.ts:6`, `package.json:8-11`

`index.ts` re-exports the registry, which imports `node:crypto` and builds every config at module load.
Any runtime import from `@evisa/countries` in a client component (for example `HAND_STEP_KINDS`,
`canGoLive`, `KNOWN_RULES` or `publicProjection`) either breaks the client build on `node:crypto` or
ships every config, with portal steps, official mappings and notes, inside the browser bundle. The
projection cannot protect against that. Today only type imports and one test fixture
(`packages/core/src/fixtures.ts:5`) use the root, so nothing leaks yet.

`"./*": "./src/*"` also lets any package import `@evisa/countries/configs/lk.ts`, which is unparsed,
unfrozen and unprojected.

Fix: three explicit exports. `.` holds schema, types, `publicProjection` and rule names, with no
registry and no crypto. `./server` holds the registry and hash, guarded by `server-only`. `./public`
holds the projection. Drop the wildcard.

### 3. Vietnam's pages cannot be put in portal order
`src/configs/vn.ts:20-26, 207-235`; schema `OfficialMapping` has no page order

`official.order` is the order inside a page. Nothing says which page comes first. Taking pages in
first-appearance order gives Personal, Passport, Contact, Occupation, Requested information, Trip, Trip
expenses. `targets/live.js:17-27` lists Personal, Requested information, Passport, Contact, Occupation,
Trip, Trip expenses. The assist sheet would show "Grant e-Visa valid from" after the occupation block.
Sri Lanka and Morocco come out right only because of the order their fields happen to be declared in.

Fix: ask the commander for an additive `official.pageOrder` (or a `portal.pages` list). Until then,
prefix page names with their number ("2. Requested information") and have the filler sort on it.

### 4. `parseCountry` hides the reason for most schema errors
`src/registry.ts:30-38`

The README says the error "names each broken rule". That holds only for the `superRefine` rules. Any
ordinary schema error fails the union and prints one line.

Failing example: set `fees.government[0].amount` to `1.5`, or misspell `availability`. The message is
`Country config LK is invalid: (root): Invalid input`.

Fix: choose the schema from `input.availability` (`OfferedCountry` or `ComingSoonCountry`) and parse
with that one, so issues keep their paths.

### 5. Only the latest version of a config exists, so "the version it was paid under" cannot be honoured
`src/registry.ts:19, 61`; `src/published.json`

The plan says an order stores its config version "so a later change never alters an application in
flight". The registry holds one object per country. `getCountry('LK')` after a bump returns v2 for an
order paid under v1. `published.json` keeps the old hash but not the old content, and the database
stores only an integer (`orders.config_version`).

Failing example: v2 adds a required field. Every in-flight v1 application fails its next check run and
its assist sheet changes under the agent.

Fix: decide with the commander before the first paid order. Either keep old versions in the registry
(`getCountry(code, version)`, files such as `configs/lk.v1.ts`, with the hash guard checking every
retained version) or have `@evisa/db` snapshot the parsed config at payment.

### 6. Sri Lanka: the agent ticks a statement the traveler never saw
`src/configs/lk.ts:296, 318`

The step `confirmDetails` tells the agent to tick "I confirm", but the config carries no
`source: 'government'` declaration, and a test asserts there are none (`countries.test.ts:277`). The
plan's rule is that an agent never ticks a statement the traveler did not make. The assumptions file
records this as known, because the wording was never captured.

Two smaller cases of the same kind:
- Vietnam's live trip section has a "commitment to declare temporary residence" (`live.js:25`). It is in
  neither the declarations nor the "not asked yet" list in `vn.ts:380`.
- Both mocks show a declaration box on the review page (Morocco `#declaration`, Vietnam `#declaration`).
  The live pages are unseen.

Fix: add these to each country's `verification.notes` as conditions for `fieldsVerified`. Change the
Sri Lanka step label to "only after checking the traveler accepted the declarations on our site", as
Morocco and Vietnam already say. Change the test at line 277 so it does not lock in zero.

### 7. Morocco's passport rule refuses travelers the government accepts
`src/configs/ma.ts:111-112, 327`

Official rule (filler `validate()`, terms read 2026-11-27): valid 90 days from the application day and
past departure. Config: 90 days from arrival. The assumptions file calls this "stricter and safe", but
`ma.ts:327` lists the passport rule among the values that are not illustrative.

Failing example: apply 2026-12-01, arrive 2027-02-01, leave 2027-02-10, passport expires 2027-04-15. The
official rule passes (135 days from application, after departure). The config demands 2027-05-02 and
refuses the order.

Fix: ask the commander for an additive `passportValidFrom: 'application'`, then use 90 days from
application plus "valid on exit". Until then, correct the note to say the stored rule is stricter than
the official one.

### 8. Illustrative numbers reach the traveler site with nothing marking them
`lk.ts:69-76`, `ma.ts:108-115, 250-251`, `vn.ts:144-151`, `src/public.ts:51`, `src/common-content.ts:24-27`

The only "illustrative" flags are in `verification.notes`, which the projection removes. The site
receives these as plain facts:

| Value | Where | Status |
|---|---|---|
| `latestDaysBeforeArrival: 7` | all three | Illustrative |
| `typicalDecisionDays: 2` | LK | Illustrative |
| `typicalDecisionDays: 3` on the express product | MA | The notes record 1 business day for express |
| `earliestDaysBeforeArrival: 150` | MA | Illustrative; the mock says 180 |
| `filingPromiseHours: 16` | all three | Not decided by Tal |
| `maxTravelers: 6` | MA | From the mock's limit of 5 companions; the live limit is unknown, yet a family of 7 could not order |
| "delete documents after your trip", "download or delete your data at any time" | common FAQ | Retention is pending decision 5; the second sentence promises a feature |

Fix: remove `maxGroup` from Morocco until the limit is known (the schema requires it only for `group`).
Ask the commander for an additive `timing.illustrative: string[]`, or have the site show no decision
time or apply-by date while `fieldsVerified` is false. Move the retention sentences to
`@evisa/legal` or word them from `POLICY.retention`.

### 9. Vietnam's stay limit is one day longer than the filler allows
`src/configs/vn.ts:230-233`

The filler counts inclusively (`daysBetween + 1 > 90` is an error), so the last allowed `validTo` is
`validFrom` plus 89. The config allows plus 90, following the mock.

Failing example: `validFrom` 2027-03-01, `validTo` 2027-05-30. The config accepts it; the filler says
"e-visa would be 91 days; the maximum is 90".

Fix: use `days: 89` until a watched filing settles it, and reword the hint at `vn.ts:225`.

### 10. The Tanzania placeholder link can be published
`src/configs/tz.ts:11, 25`; `src/registry.ts:19`

`listCountries()` and `publicProjection()` return Tanzania with
`officialUrl: https://placeholder.invalid/...`. The flag that marks it,
`TZ_OFFICIAL_URL_IS_PLACEHOLDER`, is a constant in `configs/tz.ts`. It is not in the config, the
projection or the package index, so the site cannot see it. A coming-soon page built from the registry
would send travelers to a dead link labelled "the official government site".

Fix: take Tanzania out of `SOURCES` until the link is recorded, or make `officialUrl` optional for
coming-soon countries (additive) so the page shows no link.

### 11. Sri Lanka's title list has no option for a boy
`src/configs/lk.ts:109-129`

`live.js:24` lists MASTER (05) and REV (06). The config leaves both out as "live only", although the
live form is the real one. A family with a young son must choose "Mr".

The map is also the identity (`MR: 'MR'`), while the only recorded portal values are the codes 01 to 07.
The schema says the map gives "the portal's option text or code".

Fix: add MASTER. Map to the recorded codes, or say in `official.name` that the visible text is unknown.

### 12. Third-party and health answers are not marked sensitive
`lk.ts:245-283`, `vn.ts:175-190`

`sensitive` defaults to false, which allows these values in logs, emails and activity-log diffs
(ground rule 5):
- `covidVaccinated` (health).
- The three `visaQuestions.*` (immigration status).
- `emergencyContact.fullName`, `.address`, `.phone`, `.relationship` (a person who is not a customer).
- `company.*` and `trip.addressIn*`.

`religion` is correctly marked.

Fix: set `sensitive: true` on the first three groups at least, and add a test that lists the keys allowed
to be non-sensitive.

### 13. Morocco: two mappings give the agent the wrong thing to type
`src/configs/ma.ts:138-143, 276`

- `passport.issuingAuthority` is free text ("Ministry of Interior") mapped to `refPaysDelivrance`, which
  is a country list on the live form (`live.js:53, 57`). The assist sheet would show an authority name
  beside a country dropdown. Fix: add a country-only `passport.issuingCountry` field (type `country`,
  map `ISR: 'ISRAEL'`) and keep the authority unmapped for live.
- The step `confirmEligibility` says "Check the pre-filled Eligibility step". That step also holds
  `dateNaissance` (`live.js:48-50`), and the emailed link carries no date of birth, so the agent types it
  there first. Fix: say so in the step label, or map date of birth to the Eligibility page.

### 14. The mailbox flag and the steps disagree, and nothing tells the traveler
`lk.ts:313, 347`, `vn.ts:349, 372`, `src/service-declarations.ts`

The Sri Lanka and Vietnam steps tell the agent to type "this order's agency mailbox address", but
`needsMailbox` is false for both. If the back office provisions a mailbox only where the flag is true,
those agents have no address to type. Decision 3's default also says the mailbox is "disclosed to the
traveler"; no declaration or FAQ in the package discloses it.

Fix: split the flag (additive: `usesAgencyMailbox` beside `needsMailbox`), or define `needsMailbox` as
"the agent types the agency mailbox". Add the disclosure to the service declarations once Tal confirms
(question 1).

### 15. Tests that restate the config instead of checking it
`src/countries.test.ts:63-80, 225-253, 277`

- "maps every value the fillers fill" (225-253) compares the config with a hand-typed list of its own
  keys. It would not notice a filler field missing from both, such as `RequestedVisaDays` or Vietnam's
  unasked questions.
- The fee test (63-80) repeats the constants.
- Nothing tests step order against the fillers beyond three Morocco comparisons, nothing tests page
  order (item 3), and nothing tests that the projection is a closed list (item 1).

Fix: check in one small fixture per country listing the ids and keys from `targets/live.js` and
`targets/mock.js`, and assert that each is mapped, named in a step label, or on an explicit "not asked
yet" list. Add the projection key-list test from item 1.

## Nits

| Where | What | Suggested fix |
|---|---|---|
| `ma.ts:33-51`, `vn.ts:65-87` | Comments and notes say the statements are "worded as the filler recorded them", but they were edited: "I have **a** hotel reservation", "I have **a** return ticket", "means refusal" for "= refusal", "staff or visitors" for "staff/visitors". Consent records hash this text | Copy verbatim or say "lightly edited" |
| `ma.ts:136, 151-156` | Personal page: email is given a free slot (6) but `nationaliteActuel` is not, so profession is 7 where the live order makes it 8 | Renumber profession 8, sex 9 |
| `lk.ts:79-80`, `vn.ts:175` | `upper` on names and on the emergency contact's name is not in any source; the fillers send values as typed | Note it as our choice or use `none` |
| `ma.ts:130-135` | `e164` gives `+972...`, but the live widget wants the country picked and the national number typed. Only the name explains this | Unverified item for the watched filing |
| `vn.ts:289-298` | `trip.intendedExpensesUsd` is `level: 'trip'` but the hint says "per traveler" | Pick one |
| `ma.ts:205` | Hint shown to travelers: "The government form is not known to ask for it" | Reword: "Optional. Helps us if the government asks" |
| `vn.ts:214` | `notPast` allows today; the filler requires a future date. Covered in practice by the 7-day window | Leave, or note it |
| `shared-fields.ts` and VN | Vietnam's filler key is `residentialAddress`, Morocco's is `residence`; the config uses `homeAddress` and `home.country` | Note the two renames for the filler squad |
| `registry.ts:84-93` | `tripDateKeys` hard-codes candidate keys; a new country with other names throws | Additive `role: 'arrival' | 'exit'` on the field |
| `scripts/publish-hashes.ts:21-25, 36-38` | A missing or corrupt `published.json` is silently replaced by a fresh history; `--force` has no check that the country is still Draft | Throw on a parse error; print a warning on `--force` |
| `in.ts` | Root of the host only; landing page unchecked (already flagged) | Question 7 |

## Notes for the commander (schema, not this squad's file)

Each of these parses today (tried on a copy):
- A config with no `captcha`, `review` or `payment` step. Only `finalSubmit` is required, although the
  plan says "rejected unless CAPTCHA and final submit are by-hand steps".
- A CAPTCHA step labelled `kind: 'fill'` with `byHand: false`. The hand rule depends on honest labels.
- `fieldsVerified: true` with no `verifiedAt`.
- A rule whose `params.field` names a field that does not exist (`when.field` is checked, rule params
  are not).
- Two government fee rows for the same product and nationality.

## Questions only Tal can answer

1. **Agency mailbox (decision 3).** The configs assume the agency mailbox is typed on all three
   government forms, not only Morocco's. Is that right, and how is the traveler told?
2. **Filing promise.** The configs say 16 working hours for every country. What is the promise?
3. **Service fee per country (decision 4).** ILS 99 is a stand-in, not a conversion of the design's US$29.
4. **Watched filings.** Each country needs one real filing watched end to end before it can go Live.
   Who files, with whose passport, and when? The Sri Lanka "I confirm" wording, Vietnam's dozen unasked
   questions and Morocco's family-member page all wait on this.
5. **Morocco passport rule.** Until the schema can express the official rule, we refuse some travelers
   the government would accept (item 7). Is that acceptable, or should the looser rule apply with an
   agent check?
6. **Sensitive questions (for the lawyer).** Vietnam's form asks religion; Sri Lanka's asks COVID
   vaccination status. May we collect and store these, and under what notice?
7. **Official links.** Tanzania has none recorded. India has only the host `indianvisaonline.gov.in`.
   Someone must read both sites in a normal browser.
8. **Retention wording (decision 5, lawyer).** The FAQ says documents are deleted "after your trip" and
   that data can be downloaded or deleted "at any time". Are both promises ones we will keep?
