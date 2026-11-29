# Review: `packages/filler` (Form-filler squad)

Reviewed 2026-11-29 against `docs/CONTRACTS.md` (ground rules 3, 5, 6), `docs/plan.md` "Form-filler
automation", `packages/filler/README.md`, every file in `packages/filler/src` and `packages/filler/test`,
`docs/squads/form-filler/DESIGN.md` and `ASSUMPTIONS.md`, `packages/countries/README.md` and
`src/schema.ts`, and `packages/core/src/filing.ts`. No earlier version of this review existed. Nothing in
`packages/filler` was edited. Probes were run from a scratch directory outside the repo; the only network
traffic was to 127.0.0.1 (the test mocks and one throwaway local redirect server).

## Verdict: approve with fixes

The assist-sheet half is good: values are never guessed for bad dates or unmapped options, pages and
entries come in portal order, the three filing units come out right, nothing in `src` does I/O or logs,
and the contract tests stop before every mock's final submit. That half could merge on its own after
should-fixes 1 to 3.

The safety half does not do what the package, the DESIGN and the plan say it does. The plan lists the
target schema and the static guard as two of the four layers that keep ground rule 3, and CONTRACTS calls
the ground rules "hard checks, not conventions". With ordinary inputs (a French word, the word "confirm",
a CSS escape, a radio constant) a target passes `parseTarget`, `assertNoForbiddenAutomation` and
`checkTargetAgainstConfig` while it clicks the final submit or ticks a sworn statement. Nothing runs a
target today, so no portal is at risk in release 1, but this layer must be fixed before merge as a "hard
check" or explicitly downgraded in README, DESIGN and the plan. That is blocker B1.

## Test results

| Command | Result |
|---|---|
| `pnpm --filter @evisa/filler typecheck` | Passed (exit 0) |
| `pnpm --filter @evisa/filler test` | Passed: 10 files, 131 tests, 3.9 s. The three contract tests started the Python mocks on 127.0.0.1 and ran (not skipped) |

Contract tests confirmed by reading the code and the mocks:

| Mock | Hand steps done by `test/mock-only/human-stand-in.ts` | Stops before | Asserted |
|---|---|---|---|
| Sri Lanka | terms (`termsAccepted: true` on the ordinary endpoint, accepted) | `/confirm` | `status: 'draft'`, `referenceNumber: null`, no outbox mail |
| Morocco | CAPTCHA via `/_mock/captcha`, link via `/_mock/outbox`, travel conditions on the ordinary endpoint (accepted) | `/submit` | `status: 'draft'`, `applicationNumber: null`, `paid: false` |
| Vietnam | CAPTCHA via `MOCK_CAPTCHA_BYPASS` | the one call is sent with `declaration: false`; the mock's handler validates and returns 422 before it creates anything (`server.py` around line 405); a 201 throws | outbox is empty |

Confirmed as holding:

- The loopback client (`test/mock-only/loopback-http.ts`) refuses `http://localhost.evil.test/`,
  `http://0.0.0.0/`, `http://[::1]/`, `http://[::ffff:127.0.0.1]/`, `http://127.0.0.2/`,
  `http://127.0.0.1.evil.test/`, `http://localhost./`, `https://localhost/`, `http://user@127.0.0.1/`,
  `http://127.0.0.1:80@evil.test/`, `http://evil.test#@127.0.0.1/`. It allows `http://127.1/`,
  `http://2130706433/`, `http://0x7f.0.0.1/` and `http://127.0.0.1\@evil.test/`, all of which the URL
  parser turns into host `127.0.0.1`, so they stay on loopback. A local server answering
  `302 Location: http://evil.invalid/steal` was not followed (`node:http`, no redirect logic).
- The stand-in cannot be imported from outside: `import.meta.resolve('@evisa/filler/../test/mock-only/human-stand-in.ts')`
  fails with `ERR_INVALID_MODULE_SPECIFIER`; nothing in `src` imports `test/`; `src/index.ts` does not
  mention it.
- Nothing in the package reads `/mnt/project-files/{people,runs,applications}/` or `.browser-profile`.
  The only path used is `<mocksDir>/<country>-mock/server.py`, started with `python3 -I`. All test data is
  generated in `test/synthetic-order.ts` (`ZZ` passports, `.test` addresses).
- A hand-off step cannot carry a selector, click, value, script, `advance`, `ready`, `next`, `fields`,
  `files` or `api` (strict object, tested for all eight hand kinds). A target without a `finalSubmit`
  hand-off fails. A mock target cannot name `127.0.0.1.evil.test` or a startUrl with userinfo or `[::1]`.
- `planFilingSheets` gives the same traveler split as `@evisa/core`'s `planFilings` for LK, MA and VN
  with 1 to 25 travelers.
- Data handling in `src`: no logging, no clock, no module-level state except the three parsed mock
  targets, nothing written anywhere. `AssistSheetError` messages, sheet warnings and target errors carry
  keys, page names and counts only, never a value (checked by reading every `throw` and `warnings.push`).

## Blocker

### B1. The target schema and the static guard let a target automate hand steps

Files: `src/forbidden.ts` lines 23 to 70 (`tokens`, `forbiddenCategory`), `src/target-schema.ts` lines
84 to 117 (`AutomatedStep`), 98 (`advance`), 46 (`checkbox` control), 58 to 73 (`TargetConstant`),
209 to 215 (after-submit rule), `src/target-check.ts` lines 43 to 50.

The guard is an English word list over ASCII tokens. `forbiddenCategory` lower-cases and splits on
anything that is not `[a-z0-9]`, so accented letters vanish, non-Latin scripts vanish entirely, and CSS
escapes split the word. The schema lets any automated step click anything through `advance`, tick any
checkbox through a `checkbox` field, and set any radio through a constant.

Reproduction: each target below is `{ id: 'lk-mock', country: 'LK', environment: 'mock', version: 1,
configVersion: 1, startUrl: 'http://127.0.0.1:8094/', allowedHosts: ['127.0.0.1'], termsCheckedAt: null,
verifiedAt: null, steps: [<step>, { key: 'send', kind: 'finalSubmit', instruction: 'Press the last button yourself.' }] }`.
Every one passes `parseTarget` and `assertNoForbiddenAutomation`; the ones marked (C) also pass
`checkTargetAgainstConfig(t, getOffered('LK'))` with no issue.

| Hand step reached | `<step>` |
|---|---|
| Final submit (CSS escape of "submit") | `{ key: 'go', kind: 'navigate', advance: '#\\73 ubmit' }` |
| Final submit, Sri Lanka (its `/confirm` is declaration plus submit) | `{ key: 'go', kind: 'navigate', advance: '#btnConfirm' }` |
| Final submit through the mock API path | `{ key: 'go', kind: 'navigate', api: { method: 'POST', path: '/api/v1/applications/{id}/confirm' } }` |
| Final submit, French, no `configStep` (C) | `{ key: 'go', kind: 'navigate', advance: '#envoyer' }` |
| Final submit by position | `{ key: 'go', kind: 'navigate', advance: 'form button:last-child' }` |
| Something after the final submit (payment page) | step list `[finalSubmit, { key: 'go', kind: 'navigate', advance: '#continue' }]`: only `fill` and `upload` are refused after it |
| Terms / sworn statement through a constant | `{ key: 'pg', kind: 'fill', constants: [{ name: 'acceptance', control: 'radio', selector: '#chkAccepte', value: 'on', reason: 'mock default' }] }` |
| Vietnamese declaration ("cam đoan") | `{ key: 'pg', kind: 'fill', constants: [{ name: 'oui', control: 'radio', selector: '#rdoCamDoan', value: 'Yes', reason: 'always yes' }] }` |
| Declaration checkbox through a config field (C) | `{ key: 'pg', kind: 'fill', fields: [{ key: 'occupation', control: 'checkbox', selector: '#chkAgreed' }] }` |
| One-time code typed (C) | `{ key: 'pg', kind: 'fill', fields: [{ key: 'occupation', control: 'text', selector: '#code' }] }` |
| CAPTCHA typed (substring selector) | `{ key: 'pg', kind: 'fill', fields: [{ key: 'occupation', control: 'text', selector: 'input[name*=capt][name$=cha]' }] }` |
| Declaration control in an upload, then a send button | `{ key: 'up', kind: 'upload', files: [{ documentKind: 'photo', selector: '#chk-dcl' }], advance: '#btnEnvoyer' }` |
| Payment (CSS escape of "pay") | `{ key: 'up', kind: 'upload', files: [{ documentKind: 'photo', selector: '#photo' }], advance: '#\\70 ay' }` |

Words and selectors `forbiddenCategory` returns `null` for (each a real way to name a hand-only control):

- Final submit: `#envoyer`, `#confirm`, `#btnConfirm`, `#send`, `#btnSend`, `#finish`, `#complete`,
  `formsubmit`, `#dosubmit`, `#onsubmit`, `#submission`.
- Terms and declarations: `j'accepte`, `#accepte`, `#jaccepte`, `#agreed`, `#chkAgreed`, `#isAgreed`,
  `#agreeing`, `#acceptance`, `#accepted`, `#consented`, `#certify`, `I certify that`, `#oath`,
  `#affirm`, `#acknowledge`, `déclaration`, `#déclaration`, `Déclaration sur l'honneur`, `CGU`,
  `xác nhận`, `Tôi xin cam đoan`, `cam doan`, `#camDoan`, `Lời khai`, Sinhala `සහතික කරමි` and
  `මම එකඟ වෙමි`. ("J’accepte les conditions générales" is caught only because of the word "conditions".)
- CAPTCHA: `#cf-chl-widget`, `#challenge`, `[id*=capt][id*=cha]`.
- One-time code and emailed link: `#code`, `#codeVerification`, `#verifyCode`, `#pin`, `#token`,
  `#smsToken`, `mã xác nhận`, `#maXacNhan`, `#activate`, `a[href*='verify=']`, `#magicLink`,
  `#emailLink`.
- Card and payment: `#paynow`, `#paiement`, `#thanhtoan`, `#purchase`, `#buy`, `#cc-csc`, `#cc-exp`,
  `#ccExp`, `#cardholder`, `#expiry`, `#securityNumber`, `#cvc2`.
- Review: no category exists at all (`#review`, `#btnReview`, `#preview`).
- Escapes and structure: `#\73 ubmit`, `#de\63 laration`, `[id^=sub][id$=mit]`, `button:nth-of-type(3)`,
  `text=Envoyer`, `xpath=//button[last()]`.

Case and whitespace tricks (`#SUBMIT`, `#btnSUBMIT`, ` #submit `) are caught. Selectors hidden in other
keys are reached: `walk` visits every key and value except the six enum keys in `SKIP_KEYS`, and the
strict schema refuses unknown keys, so there is nowhere else to hide one.

Suggested fix (structural first; the word list then becomes a second net rather than the only one):

1. Selector grammar: allow only `#id`, `[name="x"]`, `tag#id`, `tag[name="x"]` and the existing
   `:not([hidden])` / `.class` state suffixes, with ASCII identifiers. Refuse backslash escapes,
   substring attribute operators (`*=`, `^=`, `$=`, `~=`, `|=`), `:nth-*`, `:last-*`, `:first-*`,
   `:has(`, `text=`, `xpath=`, `>>`. Then every selector names its control by one plain word.
2. Before matching: NFKD-normalise and strip combining marks (`déclaration` becomes `declaration`), keep
   non-Latin letters (refuse any non-ASCII letter in an automated step outright, since selectors do not
   need them), and match substrings of the flattened text for the stems, not whole tokens only
   (`agree`, `accept`, `consent`, `certif`, `declar`, `confirm`, `submit`, `send`, `envoy`, `valid`,
   `finish`, `pay`, `paie`, `card`, `code`, `otp`, `pin`, `token`, `verif`, `captcha`, `challenge`,
   `review`), plus French and Vietnamese stems for the two portals in those languages (`accepte`,
   `conditions`, `cgu`, `honneur`, `envoyer`, `valider`, `cam doan`, `xac nhan`, `thanh toan`,
   `gui`, `dong y`). False positives are fine by the package's own rule.
3. Schema: refuse every automated step after `finalSubmit`, not only `fill` and `upload` (line 213).
   Refuse `advance` on an automated step that is directly followed by a hand-off step: the hand-off's
   own button is what moves on, and the person presses it.
4. `checkbox` fields only for config fields of `type: 'boolean'`; constants may not use `radio` (product
   choices are selects in all three mocks), or must name the config step they belong to.
5. `checkTargetAgainstConfig`: every automated step must name a `configStep`, and it must be a
   `byHand: false` step of an automatable kind. For a `live` target, every `byHand` config step must be
   modelled by a hand-off of the same kind, in config order (today that is only a `mappingFindings`
   note; see S5).
6. Add the reproductions above to `src/forbidden.test.ts` and `src/target-schema.test.ts` as must-refuse
   cases.

## Should-fix

### S1. `e164` turns a trunk zero into a wrong, copyable phone number

File: `src/transforms.ts` lines 84 to 92.

Reproduction: `applyTransform('e164', '+972 (0)55-555-0110')` and `applyTransform('e164', '+972 055 555 0110')`
both return `{ value: '+9720555550110', empty: false }` with no problem. `'+44 (0)20 7946 0000'` gives
`'+4402079460000'`. `'+972-55-555-0110/1'` gives `'+9725555501101'` (the `/1` alternative is glued on).
Through the sheet, Sri Lanka's `mobile` entry shows `+9720555550110` as a normal row. Israelis often
write the number with the leading 0 kept after `+972`, so this will happen with real orders, and DESIGN
decision 4 promises "the agent cannot copy a wrong value".

Fix: drop a literal `(0)` (its meaning is "omit when dialling from abroad"); return `invalidPhone` when
the first digit after the country code is `0` for `+972` (or, simpler and safe, for any number where the
national part starts with 0, since few countries keep it); remove `/` from the allowed characters. Add the
four inputs above to `transforms.test.ts`.

### S2. `digitsOnly` strips characters out of strings and produces a different number

File: `src/transforms.ts` lines 122 to 126.

Reproduction: `applyTransform('digitsOnly', '1500.50')` gives `'150050'`; `'1e3'` gives `'13'`; `'-200'`
gives `'200'`; `'about 1500 or 2000'` gives `'15002000'`; the number `-5` gives `'5'`; `1e21` gives `'121'`.
Only a non-integer *number* is flagged. Vietnam's `trip.intendedExpensesUsd` uses it; any layer that
stores a number answer as text (form posts do) turns $1,500.50 into $150,050 on a government form.

Fix: for text, accept only `^\s*\d[\d\s,.-]*\s*$` shapes that are unambiguous: digits with optional
thousands separators (`1,500`, `1 500`) and no decimal part; anything with a decimal point, an exponent, a
sign or two separate numbers is `notDigits`. For numbers, require `Number.isSafeInteger(raw) && raw >= 0`.

### S3. The traveler's own email is kept off the sheet by convention only

File: `src/assist-sheet.ts` lines 296 to 326 (`mappedFields`), 459 to 467 and 481 (mailbox).

Reproduction (synthetic LK order, traveler email `traveler.fake@example.test`):

- `buildAssistSheet(lk, data, { overrides: { email: { page: 'Application form (one page per applicant)', name: 'Email', order: 1 } } })`
  puts the traveler's address on the sheet.
- A config whose `email` field gets an `official` mapping (one edit in a country file) does the same.
- `buildAssistSheet(lk, { ...data, agencyMailbox: 'traveler.fake@example.test' })` returns
  `mailbox.address: 'traveler.fake@example.test'`, `missing: false`, plus a warning. The panel will still
  show the traveler's address as the one to type.

DESIGN decision 5 and the countries README state this as a rule; the code only relies on today's configs.

Fix: in `mappedFields`, skip (or throw `badOverride` for) the field `email` and every field of
`type: 'email'` that is trip-level, whether mapped by config or override. When the mailbox equals the
traveler's address, set `address: null, missing: true` and keep the warning. Keep the existing test and
add the three cases above.

### S4. A live target may name loopback aliases and private addresses

File: `src/loopback.ts` lines 6 to 8, `src/target-schema.ts` lines 34 and 192 to 196.

Reproduction: a `live` target (`id: 'lk-live'`, https, both dates set) with `allowedHosts: [h]` and
`startUrl: 'https://' + h + '/'` passes schema and guard for `h` = `127.0.0.2`, `0.0.0.0`,
`127.0.0.1.nip.io`, `localtest.me`, `foo.localhost`, `localhost.localdomain`, `ip6-localhost`,
`10.0.0.1`, `169.254.169.254`. (`[::1]` is refused only because the host pattern has no brackets; `127.1`
only because `startUrl` normalises to `127.0.0.1`, but `allowedHosts: ['portal.example.gov', '127.1']`
passes.)

The mock side is fine (only the two literal names). The live side's rule "may not name a loopback host"
compares with the same two literals.

Fix: for `live`, refuse IP literals of any kind (dotted, decimal, hex, short forms), `localhost` and
anything ending in `.localhost`, `.local`, `.internal`, `.test`, `.example`, `.invalid`, and require at
least one dot and a letter in the last label. Better still for release 1: refuse `environment: 'live'` in
`Target` until a reviewed live target exists, and make adding one a schema change.

### S5. `checkTargetAgainstConfig` misses steps that name no config step, and missing hand-offs

File: `src/target-check.ts` lines 43 to 50 and 98 to 100.

Reproduction: the "French, no configStep" row in B1 returns no issue. `getMockTarget('LK')` has no
`captcha` hand-off although the LK config has a by-hand `captcha` step; this is reported only as a
`handStepNotInTarget` finding, never as an issue. For a mock that is fine; for a live target a runner
would not know to stop there.

Fix: see B1 item 5. Keep the finding for mocks; make it an issue for `live`.

### S6. `planFilingSheets` and core's `planFilings` can disagree, and nothing tests the agreement

File: `src/plan.ts` lines 43 to 49; `packages/core/src/filing.ts` lines 37 to 47.

Reproduction: with `{ portal: { ...getOffered('MA').portal, maxGroup: 6 } }` and 7 travelers, filler
returns `[6, 1]` and core returns `[7]`. Today no family config has `maxGroup`, so they agree (checked for
1 to 25 travelers in all three countries), as ASSUMPTIONS item 4 says. But nothing fails when they drift,
and the second family file silently makes traveler 7 the `applicant` (possibly a child) with no warning on
its sheet. The sheet also does not carry `overflow`, so an 11-member Sri Lanka order produces a 1-member
"group" sheet with no hint that the agent should file it as an individual application.

Fix: DESIGN decision 7's reason (core not ready) has gone. Take the split from `@evisa/core`'s
`planFilings` and keep only the role assignment here, or at least add a test that compares both for every
offered config. Until the family-overflow question is decided, have `planFilingSheets` throw for a family
filing larger than `maxGroup` instead of inventing an applicant. Pass `overflow` (and position / count)
into `buildAssistSheet` so the sheet can warn.

### S7. Test gaps that let the above through

- `src/forbidden.test.ts` lines 1 to 50: all positive cases are English words in their plain form. Add
  the French, Vietnamese, Sinhala, escaped and positional cases from B1.
- `src/no-io.test.ts` line 21 matches only `from '…'` with single quotes. `import "node:fs"`,
  `from "node:http"`, `await import('node:net')` and `require('fs')` would all pass. Match
  `/(?:from|import)\s*\(?\s*['"]([^'"]+)['"]|require\s*\(\s*['"]([^'"]+)['"]/g`.
- No test of the trunk-zero phone, decimal text for `digitsOnly`, email by override or the mailbox equal
  to the traveler's address (S1 to S3).
- The contract tests stop before the submit by discipline. Make it structural: give `mockRequest` a
  denylist of each mock's filing and payment paths (`/confirm`, `/submit`, `/payment`, `/pay`) so a later
  edit cannot submit by accident; `vnMockValidateWithoutFiling` already shows the pattern.

## Nits

- N1. `src/transforms.ts` line 128: a map entry whose text is `''` gives `{ value: '', empty: false }` with
  no problem, so the panel shows a blank value as a normal row. No config has one today; treat `''` as
  `unmappedValue`.
- N2. `package.json` line 10: `"./*": "./src/*"` exports every file in `src`, including `*.test.ts`
  (which import `test/synthetic-order`) and the mock targets. `src/index.ts` line 24 re-exports the mock
  targets, so the back office's server bundle carries them. Narrow `exports` to `.` and, if needed, a
  separate `./targets` entry.
- N3. `test/mock-only/loopback-http.ts` line 33 connects to `u.hostname`; for `localhost` that is a name
  lookup through the hosts file. Connect to `127.0.0.1` whenever the host is `localhost`.
- N4. `test/mock-only/mock-server.ts` line 22: `EVISA_MOCKS_DIR` makes the tests run whatever `server.py`
  sits in that folder. Fine for a dev override; mention it in the README as trusted input only.
- N5. `test/mock-only/human-stand-in.ts` line 18 puts up to 300 characters of the mock's response into an
  error message. The data is synthetic, but ground rule 5's habit (no values in error messages) is
  cheap to keep: print the status and the mock's `error` code only.
- N6. Problem warnings (`src/assist-sheet.ts` line 417) do not say which traveler, so a 10-member group
  with one bad date gives a warning that the agent cannot place. Add "traveler N". `displayName` is
  passport data but carries no `sensitive` marker, unlike the entries.
- N7. `upper` uses the full Unicode upper case: `Straße` becomes `STRASSE`, `Zoë` stays `ZOË`. Whether a
  portal takes either is unverified; note it in ASSUMPTIONS rather than change it now.
- N8. `test/synthetic-order.ts` line 524 uses `new Date()`; dates are relative, so it works, but a fixed
  `today` in the contract tests would make failures reproducible.

## Requests outside this package

- `@evisa/countries` / back office: the traveler form should store phones as `+<country><national number
  without trunk 0>` (S1) and number answers as numbers (S2), so the transforms rarely see the bad shapes.
- Commander: decide whether the target schema stays an enforcement layer (then B1 before merge) or is
  re-labelled as a draft for release 2 in README, DESIGN and `docs/plan.md` (then B1 before any runner).
