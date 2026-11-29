# Backend review: `@evisa/core` and `@evisa/db`

Reviewer: independent review of the Backend squad's core and database work. Date: 2026-11-29.
Scope: `packages/core`, `packages/db` (source, migrations, READMEs), `docs/squads/backend/DESIGN.md` and
`ASSUMPTIONS.md`, against `docs/CONTRACTS.md` and the plan. Nothing in those packages was changed.

## Verdict: approve with fixes

The design is sound and most of what was attacked held. Four findings are blockers for production, and two of
them (B2, B3) change behaviour or a signature the app coders depend on, so they are worth doing now.

| | Count | Items |
|---|---|---|
| Blocker | 4 | B1 app database role, B2 stale checks and edits after "ready", B3 config version not pinned, B4 personal data in thrown errors |
| Should-fix | 11 | S1 to S11 |
| Nit | 12 | N1 to N12 |

## How this was tested

- Read every migration and source file in both packages.
- Ran the four required commands (results in "Test runs and test quality").
- Ran five throwaway attack scripts against scratch databases made with `createTestDatabase()`. Each script
  dropped its database; no `evisa_test_*` database and no temp file directory is left. `evisa_dev` was never
  touched. The scripts are not in the repo.

Reproductions below use the helpers of `packages/db/src/services.test.ts` (`draft`, `pay`, `paidOrder`,
`submitted`, `tickAll`, `agent`, `admin`, `system`, `q`, `t`, `svc`, `FIXTURE_FX`, `PDF`, `JPEG`). Paste one
into a temporary `it(...)` in that file to re-run it.

## What held under attack

| Area | Result |
|---|---|
| Traveler ownership | 28 traveler calls tried against another user's order, application, document, info request and decision: all `not_found`. Staff reads by a traveler or system actor: refused. |
| Staff gates | No `mfaVerifiedAt`, `mfaVerifiedAt` as a string, unknown staff id, inactive staff: refused. An agent claiming `role: 'admin'` in the actor is refused on every admin call (the staff row decides). |
| Status through the service layer | `submitted` is refused with any step unticked or no reference; `approved`/`rejected` are refused without reference, date and file; by-hand steps are refused for traveler and system actors. |
| Status by plain SQL | A plain `UPDATE applications SET status` is refused, also for the superuser. `approved` without a decision row is refused even with a forged token. |
| Transactions | With the outbox insert forced to fail, `markReady` left status, `activity_log` and `outbox` unchanged. |
| Concurrency | 6 parallel copies of one payment event: one payment, one set of filings, one outbox row. 5 parallel `saveAnswer` with one version: one wins. 5 rounds of 6 staff racing `assignToMe`: one winner and one log row each time. Parallel `markSubmitted`, parallel conflicting `recordDecision`, 4 parallel full refunds of one line: one wins. |
| Payment matching | One agora short, money moved between the two fee lines, both fees merged into one line, missing line, extra line, float or string amounts, wrong currency: all refused. Fee lines are never merged in storage. |
| Money maths | `convertToIls` is exact integer maths, rounds half up, refuses malformed rates. Per-filing fee sits on the filing's lead with zero lines for the rest. |
| Encryption | 20,000 encryptions gave 20,000 distinct nonces. Swapping ciphertext between travelers of one order, between orders, between the trip and traveler columns, moving another order's wrapped key, and flipping one bit of ciphertext or tag all fail to decrypt. |
| Plaintext at rest | After a full flow, a scan of every table for the passport number, date of birth and phone found none. Names appear only in `applications.surname` / `given_names`, as CONTRACTS allows. `activity_log` and `outbox` hold ids, counts and field names only. |
| Signed links | Changing the key, the expiry or the signature fails; valid at 59.999 s, expired at 60 s; storage keys with `..`, absolute paths, backslashes or NUL are refused. |
| SQL injection | 17 hostile search terms and 12 hostile filter values in `queryQueue`, plus the order-number and country lookups: everything is bound as a parameter; LIKE wildcards are escaped. |
| Deadlines | Thursday 16:59 and 17:00, Friday, Saturday night, exact 09:00 start, both 2026 daylight-saving changes, year end, pause and resume: all correct. |
| MRZ | ICAO specimen passes; a swapped digit, transposed date, letter O for zero and wrong composite digit all fail. |

---

## Blockers

### B1. The application database role is never used, and the service layer does not run under it

Files: `packages/db/migrations/0003_grants.sql:1-17`, `packages/db/src/client.ts:56`,
`packages/db/src/testing.ts:19`, `packages/db/src/services/orders.ts:330`.

CONTRACTS says the insert-only tables are protected by "grants plus a trigger". In practice only the trigger
exists:

- `evisa_app` is `NOLOGIN` and has no member. `createDbFromEnv` defaults to `postgres://evisa:evisa@…`, and
  `evisa` is a superuser. Dev, seed and every test run as superuser.
- A superuser can switch the triggers off. Both of these succeed on a scratch database:

```sql
BEGIN; ALTER TABLE activity_log DISABLE TRIGGER activity_log_insert_only;
DELETE FROM activity_log WHERE action = 'order.created'; ROLLBACK;
BEGIN; SET LOCAL session_replication_role = replica;
UPDATE applications SET status = 'rejected' WHERE id = '<any application>'; ROLLBACK;
```

- The service layer has never run under `evisa_app`, and it breaks there. `0003` revokes `DELETE` on
  `order_lines`; `removeTraveler` deletes from it:

```ts
const url = new URL(t.connectionString); url.searchParams.set('options', '-c role=evisa_app');
const appDb = svc.createDb({ connectionString: url.toString(), ...t.db.deps });
const d = await draft('MA', 2);
await svc.freezePriceSnapshot(appDb, d.user, { orderId: d.orderId, fx: FIXTURE_FX });
await svc.removeTraveler(appDb, d.user, { applicationId: d.appIds[1] });
// DrizzleQueryError … cause: permission denied for table order_lines
```

  Everything else I ran under that role worked (draft, answers, documents, payment, ready, steps, submit,
  decision, refund, queue, outbox, purge).

- No `ALTER DEFAULT PRIVILEGES`: a table added by a later migration gets no grants for `evisa_app`.
- `evisa_app` keeps `UPDATE` on `staff`, so SQL access as the app role can make any agent an admin.

Suggested fix:
1. Create a login role in the dev setup script (member of `evisa_app`), point `DATABASE_URL` at it, keep the
   owner URL for `migrate` only.
2. Run the service tests through a pool with `options=-c role=evisa_app` (one line in `createTestDatabase`).
3. In `removeTraveler`, supersede the price and leave its lines, or grant `DELETE` on `order_lines` for lines
   of superseded snapshots only.
4. Add `ALTER DEFAULT PRIVILEGES … GRANT … TO evisa_app` to `0003`.

### B2. Data can change after the agent's check, and `markReady` accepts a stale check run

Files: `packages/db/src/services/orders.ts:427` and `:462`, `packages/db/src/services/traveler.ts:167`,
`packages/db/src/services/transition.ts:32-35`, `packages/core/src/status.ts:91-96`.

Two paths let the answers differ from what the checks and the agent saw.

(a) Trip answers stay editable while one traveler of the order is still `draft`, and the re-check skips
travelers already `ready_to_submit`:

```ts
const A = await paidOrder('MA', 2);
await svc.markReady(t.db, agent, { applicationId: A.appIds[0] });
await svc.saveTripAnswers(t.db, A.user, { orderId: A.orderId, expectedVersion: 1,
  answers: { 'contact.phone': 'not-a-phone' } });           // saved, issue "not_phone"
// Traveler 1: still ready_to_submit, no new check run.
(await svc.getFiling(t.db, agent, { filingId: A.paid.filingIds[0] })).tripAnswers['contact.phone']; // 'not-a-phone'
```

With the real configs the trip answers include the arrival and exit dates, so the traveler can move the trip
after the agent marked a family member ready.

(b) `recordPassportScan` changes the answers after payment without re-running the checks, and `markReady`
only looks at the latest run, whatever answers version it was made for:

```ts
const P = await paidOrder('VN', 1);
// l1, l2: a valid MRZ of a different person (built with mrzCheckDigit)
await svc.recordPassportScan(t.db, P.user, { applicationId: P.appIds[0], mrz: [l1, l2], expectedVersion: 1 });
await svc.markReady(t.db, agent, { applicationId: P.appIds[0] });   // succeeds; latest run is for answers v1
(await svc.runChecks(t.db, agent, { applicationId: P.appIds[0] })).failuresWithoutOverride;  // 4
```

Suggested fix:
1. `markReady`: refuse (`checks_stale`) unless the latest run's `answers_version` equals the application's,
   and store the trip answers version on the run and compare it too.
2. `saveTripAnswers`: refuse when any traveler of the order is `ready_to_submit` or later, or send those
   travelers back to `draft` through `transition()`.
3. `recordPassportScan`: call `runChecksIn` when the order is paid, as `saveAnswers` does.

### B3. The stored config version is not used; a config change alters paid orders

Files: `packages/db/src/services/internal.ts:79-83` (`configFor`), `packages/db/src/client.ts:14`
(`CountryResolver = (code) => …`), `docs/squads/backend/ASSUMPTIONS.md` ("Orders, travelers, filings").

The plan says "An order stores the config version it was paid under, so a later change never alters an
application in flight." The coder's note says the stored version is not used because no archive existed.
`@evisa/countries` now has `getCountryVersion(code, version)`, but the resolver type takes only a code, so it
cannot be wired in.

```ts
let override: any = null;
const t2 = await createTestDatabase({ countries: (c) => (override && c === 'VN' ? override : FIXTURE_COUNTRIES[c]) });
// … pay a VN order under version 1; runChecks → 0 failures …
const v2 = structuredClone(FIXTURE_COUNTRIES.VN); v2.version = 2;
v2.fields.push({ key: 'employer', label: { en: 'Employer' }, scope: 'country', level: 'traveler', type: 'text', required: true });
v2.timing.latestDaysBeforeArrival = 60;
override = OfferedCountry.parse(v2);
await svc.runChecks(t2.db, agent, { applicationId });      // 2 failures: employer required; apply window too_late
await svc.markReady(t2.db, agent, { applicationId });      // check_failures
```

The paid order's validation rules, apply window, info-request labels, document rules, retention stay length
and hard deadline all follow the newest file. Steps and prices are safe (copied at payment).

Suggested fix: make the resolver `(code, version?) => CountryConfig | undefined`; in `configFor` pass
`order.configVersion` once `order.paidAt` is set, and wire `getCountryVersion` in the apps. Unpaid drafts keep
using the newest version (they are re-pinned in `resumeOrder` already). Doing this now avoids a second change
to the apps' wiring.

### B4. Thrown database errors carry names and the passport number typed into search

Files: `packages/db/src/services/internal.ts:24-26` (`inTx`), `packages/db/src/services/backoffice.ts:112-123`,
`packages/db/src/services/orders.ts:391-401`.

Ground rule 5 forbids passport-grade data in error messages. Any database failure is thrown as Drizzle's
`DrizzleQueryError`, whose `message` holds the SQL text and every bound parameter. Two of those parameters are
personal: the surname and given names in `saveAnswers`, and the search term in `queryQueue`, which is bound
into three `ILIKE` patterns even when it is a full passport number.

```ts
// A NUL byte is the easy way to force a database error; a timeout or dropped connection does the same.
const o = await paidOrder('VN', 1, { over: { 'passport.number': 'ZZ7654321', surname: 'QWERTYSURNAME' } });
await svc.queryQueue(t.db, agent, { term: 'ZZ7654321\u0000' }).catch((e) => e.message);
// "Failed query: SELECT … params: …,ZZ7654321\u0000%,ZZ7654321\u0000%,<hmac>,50,0"
await svc.saveAnswers(t.db, o.user, { applicationId: o.appIds[0], expectedVersion: 1, answers: { surname: 'QWERTYSURNAME\u0000' } }).catch((e) => e.message);
// "Failed query: update "applications" … params: <bytes>,2,…,QWERTYSURNAME\u0000,FAKE B,<hmac>,…"
```

The README tells the apps that error messages "never contain personal data, so they are safe to log". That is
true for `ServiceError` only. Separately, Postgres logs bound parameters of slow statements by default, so a
passport number typed into search can reach the server log.

Suggested fix:
1. In `inTx`, catch anything that is not a `ServiceError` and rethrow a plain error holding the Postgres code
   and constraint name only (keep the original as a non-enumerable `cause` for local debugging if wanted).
2. In `queryQueue`, when the term is passport-shaped, do not bind the raw term into the reference `ILIKE`;
   match the reference only on an exact normalised value, or require a prefix that is not passport-shaped.
3. Strip control characters from answer strings in `saveAnswers`.

---

## Should-fix

### S1. A frozen price survives edits that change the price

File: `packages/db/src/services/orders.ts:371-409` (`saveAnswers` never calls `dropPrice`);
`markPaidFromPaymentEvent` (`payments.ts:61-72`) does not re-quote.

ASSUMPTIONS says the frozen price "is dropped when anything that affects the price changes". Date of birth
(child price) and nationality are read from the answers by `buildQuote`, but editing them keeps the snapshot:

```ts
const d = await draft('VN', 1, { over: { dateOfBirth: '2020-01-01' } });          // child
const p = await svc.freezePriceSnapshot(t.db, d.user, { orderId: d.orderId, fx: FIXTURE_FX });   // total 16600
await svc.saveAnswer(t.db, d.user, { applicationId: d.appIds[0], key: 'dateOfBirth', value: '1990-01-01', expectedVersion: 1 });
(await svc.quoteOrder(t.db, d.user, { orderId: d.orderId, fx: FIXTURE_FX })).totals.totalMinor;  // 22150
await svc.markPaidFromPaymentEvent(t.db, system, { id: 'e1', providerRef: 'p1', orderPublicNo: d.publicNo, currency: 'ILS',
  lines: p.lines.map((l) => ({ kind: l.kind, travelerRef: l.travelerRef, amountMinor: l.amountMinor })) });  // paid at 16600
```

The same edit is also allowed after payment while the application is `draft`. No real config has a child
price today, so nothing is lost yet.

Suggested fix: in `saveAnswers` on an unpaid order, call `dropPrice` when `dateOfBirth` or `nationality` is
among the keys. After payment, refuse a change of those two keys that changes the quoted lines, or flag the
order for the agent.

### S2. A second charge for a paid order is refused and leaves no record

File: `packages/db/src/services/payments.ts:57-58` and `:72`.

When the gateway reports a successful charge that the service refuses (`already_paid` with a different
reference, `payment_mismatch`, `order_purged`), nothing is written. The customer has been charged and the
database does not know.

```ts
const d = await draft('VN', 1); const p = await svc.freezePriceSnapshot(t.db, d.user, { orderId: d.orderId, fx: FIXTURE_FX });
const mk = () => ({ id: `evt_${randomUUID()}`, providerRef: `stub_${randomUUID()}`, orderPublicNo: d.publicNo, currency: 'ILS' as const,
  lines: p.lines.map((l) => ({ kind: l.kind, travelerRef: l.travelerRef, amountMinor: l.amountMinor })) });
await Promise.allSettled([mk(), mk(), mk()].map((e) => svc.markPaidFromPaymentEvent(t.db, system, e)));
// ok | already_paid | already_paid ; SELECT count(*) FROM payments WHERE order_id = … → 1
```

Suggested fix: record every verified `payment.succeeded` event (a `payments` row with a status such as
`unmatched`, in its own transaction) before refusing, and enqueue an event so an admin refunds it.

### S3. `freezePriceSnapshot` lets a traveler skip the pay gate

File: `packages/db/src/services/orders.ts:534-555`.

`startPayment` checks completeness, consents and the Live switch. `freezePriceSnapshot` is exported, accepts a
traveler actor and checks none of them, and `markPaidFromPaymentEvent` does not look at consents.

```ts
const u = await traveler();
const o = await svc.createDraftOrder(t.db, u, { countryCode: 'MA', productCode: 'tourist-30', email: 'x@example.test', travelerCount: 1, arrivalDate: '2027-01-20' });
const p = await svc.freezePriceSnapshot(t.db, u, { orderId: o.orderId, fx: FIXTURE_FX });   // no answers, documents or consents
// markPaidFromPaymentEvent with p.lines → paid; SELECT count(*) FROM consents WHERE order_id = … → 0
```

A paid order with no consent record has no declaration evidence for a dispute. Suggested fix: make
`freezePriceSnapshot` system-only (or remove it from the index) so `startPayment` is the only traveler path.

### S4. Ticked by-hand steps survive a round trip through `needs_info`

File: `packages/db/src/services/backoffice.ts:511-531` (`requestInfo`).

```ts
const o = await paidOrder('VN', 1); const f = o.paid.filingIds[0];
await svc.markReady(t.db, agent, { applicationId: o.appIds[0] }); await tickAll(f);
await svc.setGovernmentReference(t.db, agent, { filingId: f, reference: 'R-1' });
await svc.requestInfo(t.db, agent, { applicationId: o.appIds[0], items: [{ type: 'field', key: 'surname' }], message: 'please fix surname' });
await svc.saveAnswer(t.db, o.user, { applicationId: o.appIds[0], key: 'surname', value: 'CHANGED', expectedVersion: 1 });
await svc.resolveInfo(t.db, o.user, { applicationId: o.appIds[0] });
await svc.markReady(t.db, agent, { applicationId: o.appIds[0] });
await svc.markSubmitted(t.db, agent, { filingId: f });   // succeeds; captcha, declaration, final submit were ticked for the old surname
```

Suggested fix: when an application of a filing leaves `ready_to_submit`, clear that filing's ticks (and log
`filing.steps_reset`), or refuse `requestInfo` once a by-hand step is ticked and require an explicit undo.

### S5. `recordDecision` accepts the wrong kind of file

File: `packages/db/src/services/backoffice.ts:770-785`.

- With `documentId`, any `government` document of the order is accepted, and staff uploads default to
  `government` with a free `kind` and `mime`. A fee receipt uploaded as `text/html` was recorded as the
  decision file and the traveler downloaded it with `mime: 'text/html'`.
- A decision date one day in the future is accepted (`2026-11-30` when the clock says `2026-11-29`); a date of
  `1999-01-01` is accepted.

```ts
const o = await paidOrder('VN', 1); await submitted(o);
const r = await svc.registerDocument(t.db, agent, { orderId: o.orderId, kind: 'govFeeReceipt', mime: 'text/html', content: Buffer.from('<script>alert(1)</script>') });
await svc.recordDecision(t.db, agent, { applicationId: o.appIds[0], outcome: 'approved', govReference: 'G', decisionDate: '1999-01-01', documentId: r.documentId });  // approved
```

Suggested fix: require `kind = 'decision'` for a reused document; allow only PDF and image types for staff
uploads and decision files; compare the date with today in Asia/Jerusalem and with the filing's
`submitted_at`.

### S6. `issueDocumentLink` gives the owner staff-side files and skips the decision hash check

File: `packages/db/src/services/documents.ts:134-146` and `:201-208`.

```ts
const A = await paidOrder('MA', 1);
const receipt = await svc.registerDocument(t.db, agent, { orderId: A.orderId, kind: 'govFeeReceipt', mime: 'application/pdf', content: PDF });
await svc.listOrderDocuments(t.db, A.user, { orderId: A.orderId });           // lists govFeeReceipt/government
await svc.issueDocumentLink(t.db, A.user, { documentId: receipt.documentId }); // a working link to the company-card receipt
```

Derived documents, which `listOrderDocuments` hides from the traveler, are also linkable by id. The decision
file opened through this call (by traveler or staff) is served after the stored bytes were changed, while
`getDecisionFileForTraveler` correctly refuses with `file_integrity_failed`.

Suggested fix: for a traveler, allow only `source = 'traveler'` documents here and send decision files
through `issueDecisionLink`; for any document with `source = 'government'`, re-hash before issuing a link.

### S7. The passport-data filter is easy to pass, and several free-text fields are not filtered

Files: `packages/core/src/redaction.ts:38-60` and `:62`, `packages/db/src/services/payments.ts:174`,
`backoffice.ts:645-661`, `:697`, `:876`, `documents.ts:93`, `admin.ts:109`.

With the traveler's own passport `ZZ7654321` and date of birth `1985-07-23` supplied as known values,
`findSensitiveInText(text, known, { referenceYear: 2026 })` returns nothing for:

| Input | Why it matters |
|---|---|
| `ZZ７６５４３２１`, `ZZ٧٦٥٤٣٢١` | full-width and Arabic-Indic digits |
| `23 ביולי 1985` | Hebrew month name: the agents write Hebrew |
| `23-Jul-85`, `23jul1985`, `850723` | short year with a month name; MRZ date form |
| `23–07–1985`, `23\07\1985`, `23,07,1985`, `1985 - 07 - 23` | en dash, backslash, comma, spaced ISO |
| `born July 1985` | month and year |
| `passport ending 654321` | partial number |

Unknown values (another person's data) pass as `AB-1234567`, `ABC123456`, `1234567890`, `12 345 678`.

Fields that are stored without the filter: `refunds.provider_ref` (verified: `'ZZ1234570 born 1990-03-15'`
was stored), `gov_fee_payments.reference` and `card_label`, `form_reports.resolution_note`,
`outbox.last_error` (verified), a government reference that contains a passport number rather than equals it
(verified: `'REF ZZ5550001/1990-03-15'` stored), and the staff document `kind`, which is copied into
`activity_log.fields` (verified: `["document.ZZ5550001 1990-03-15"]`).

Suggested fix: normalise with NFKC and map all Unicode digits and dashes before matching; add Hebrew month
names and the `d-Mon-yy` form; match the known date of birth as `yymmdd`; widen the unknown shapes; run
`refuseSensitiveText` on every staff free-text input; make staff document kinds a fixed list.

### S8. Retention: stale purge date, late decisions, and names that survive

Files: `packages/db/src/services/orders.ts:448-458`, `packages/db/src/services/admin.ts:64-85`,
`packages/db/src/services/internal.ts:177-184`.

- `purge_after` is not recomputed when the trip dates change after payment. With the real LK config: paid
  with exit `2026-12-15` → `purge_after 2027-01-15`; the traveler then moves the trip to June 2027 with
  `saveTripAnswers`; `purge_after` stays `2027-01-15`, so the approved visa file is deleted five months before
  the trip.
- A decision recorded after `purge_after` is deleted by the next nightly run (verified: the traveler gets
  `file_deleted` the day after an approval). Give at least 30 days after the decision.
- Orders in `draft`, `needs_info` or `ready_to_submit` are purged without notice once the date passes.
- Staff free text that names the traveler survives the purge: `refunds.note`, `gov_fee_payments.note`,
  `form_reports.description`, `check_results.override_reason` (verified for the first and third:
  `"refund for QWERTYSURNAME ZXCVGIVEN"` is still there after the purge). Null them in `purgeExpired`.

What the purge does remove, verified: all files on disk (including superseded uploads), encrypted answers,
trip answers, the wrapped key, names, the blind index and info-request messages. Both logs, money rows,
consents, decisions, the order's email and trip dates stay.

### S9. The status token can be forged by anyone with SQL access as the app role

File: `packages/db/migrations/0002_guards.sql:7-51`.

DESIGN says the token "cannot be reused for another row or status". True, but any session can set it:

```sql
SET ROLE evisa_app; BEGIN;
SELECT set_config('evisa.transition', '<app id>:ready_to_submit', true);
UPDATE applications SET status = 'ready_to_submit' WHERE id = '<app id>';              -- no check run needed
SELECT set_config('evisa.transition', '<app id>:submitted', true);
UPDATE applications SET status = 'submitted', gov_reference = 'INVENTED' WHERE id = '<app id>';  -- 0 steps ticked
COMMIT;
```

By-hand steps can also be ticked by SQL naming any staff id, and a decision row plus a document row with no
file behind it gets `approved` through. The contract's two database refusals hold, so this is not a contract
breach, but the "second line of defence" is thinner than the docs say.

Suggested fix: in the trigger, for `submitted` require that the application's filing has every by-hand step
ticked with `done_by_kind = 'staff'` and that `filings.gov_reference = NEW.gov_reference`; for
`ready_to_submit` require a check run. Longer term, take `UPDATE (status, decision_id, gov_reference)` away
from `evisa_app` and move the write into a `SECURITY DEFINER` function owned by the migration role.

### S10. Second-factor check accepts any `Date`

File: `packages/db/src/services/internal.ts:39`.

`mfaVerifiedAt: new Date('x')` (Invalid Date) and a value ten years old both pass `markReady`. The age is
documented as the app's job, but an invalid date should not pass. Suggested fix: require a valid date not in
the future, and take a maximum age from `POLICY` so the rule lives in one place.

### S11. Bad ids and paging values surface as raw database errors

Files: `packages/db/src/services/backoffice.ts:89-90`, `:196`, `:441`, `:876`; `documents.ts:136`.

`assignToMe({ orderId: 'x' })`, `listActivity({ applicationId: 'x' })`, `issueDocumentLink({ documentId: 'x' })`
and `queryQueue({ pageSize: NaN })` throw `DrizzleQueryError` with the SQL text instead of `invalid_input`.
Also, the same provider reference arriving for two orders in parallel gives a raw unique-violation error for
the loser instead of `payment_mismatch`. Suggested fix: `needUuid` on every id input; coerce paging to
integers; map unique violations on `payments` to the typed refusal.

---

## Nits

| # | Where | Finding |
|---|---|---|
| N1 | `core/src/crypto.ts:30`, `db/src/services/internal.ts:94-103` | An older ciphertext of the same row decrypts fine (verified). Put the answers version in the AAD so a rolled-back blob is detected. |
| N2 | `core/src/fees.ts:93` | `Number(bigint)` is not range-checked: `convertToIls(Number.MAX_SAFE_INTEGER, 'USD', rate '99999999')` returns `9.007e+23`. Throw above `MAX_SAFE_INTEGER`. |
| N3 | `db/src/services/payments.ts:65-69` | Two event lines for the same traveler and fee type are summed before comparing, so a split line is accepted. Refuse duplicate keys. |
| N4 | `db/src/services/checks.ts:76` | A traveler can pass `trigger: 'staff'` to `runChecks`. Derive the trigger from the actor. |
| N5 | `db/src/services/documents.ts:41-43`, `:80` | `derivedFrom` and `filingId` are not checked to belong to the order (a traveler stored a `derived_from` pointing at another order's document). The mime type is the caller's claim; bytes are not sniffed. |
| N6 | `db/src/services/backoffice.ts:654-656` | Government-reference uniqueness is read-then-write across orders: two filings got the same reference in parallel. Both are then stuck at `markSubmitted` until one is changed. |
| N7 | `db/src/services/orders.ts:335` | `removeTraveler` deletes files before the transaction commits; a rollback leaves rows pointing at missing files. Delete after commit. |
| N8 | `db/src/services/payments.ts:87` | An order can be paid when its hard deadline has already passed (arrival `2026-12-01`, paid `2026-11-29`: hard deadline `2026-11-24`). `startPayment` blocks this; the webhook path should at least flag it. |
| N9 | `core/src/deadline.ts:30` | `filingPromiseHours` counts working hours, so 24 means three working days. Documented, but confirm with Tal that this is the promise shown to travelers. No holiday calendar. |
| N10 | `db/src/localFileStore.ts:27` | `orders//x` and `orders/./x` are accepted as keys. Harmless (they stay inside the directory) but two keys can name one file. |
| N11 | `db/src/services/backoffice.ts:155` | A passport search is logged with no order or application id, so the access log cannot say whose record was found. Log the matched application ids. |
| N12 | `docs/squads/backend/DESIGN.md` "Tables (columns)" | Still lists `access_log.what` and the pre-build function list; the "As built" section corrects it, but the top half should be updated. |

---

## Test runs and test quality

| Command | Result |
|---|---|
| `pnpm --filter @evisa/core typecheck` | pass |
| `pnpm --filter @evisa/core test` | 8 files, 123 tests, all pass |
| `pnpm --filter @evisa/db typecheck` | pass |
| `pnpm --filter @evisa/db test` | 3 files, 64 tests, all pass |

The tests are real: they run against Postgres, cover every status and command pair, check ciphertext at rest,
and test refusals by code. Their main weakness is that they run as a superuser and mostly one call at a time,
which is exactly where B1 and the concurrency questions sit.

Most important missing tests, in order:

1. The whole service suite under the `evisa_app` role (would have caught the `removeTraveler` failure).
2. `markReady` after an answers change with no new check run, and `saveTripAnswers` while a traveler is
   `ready_to_submit` (B2).
3. A paid order keeps its rules after the config version changes (B3).
4. No thrown error contains a bound parameter (B4): force a database failure and scan `message`.
5. Two parallel identical payment events, and two different charges for one order (S2). Today only the
   sequential repeat is tested.
6. Price snapshot dropped when date of birth or nationality changes (S1).
7. Step ticks after a `needs_info` round trip (S4).
8. Owner cannot link to a staff-side document; a tampered decision file is refused on every path (S6).
9. Redaction table with Hebrew, full-width digits and short-year forms (S7).
10. Purge date after a post-payment date change, and a decision recorded after the purge date (S8).
11. Deadline cases across the two daylight-saving changes (they pass today, but nothing pins them).
