# @evisa/countries

One config file per destination country, checked against a Zod schema, plus the registry that serves
them and the browser-safe projection. Everything country-specific in the product (what we ask the
traveler, what it costs, when to apply, what the agent types on the government form and in which order)
comes from here.

No I/O, no network. Nothing in this package contacts a website, government or otherwise. Every value was
taken from local project files (see `docs/squads/backend/COUNTRIES-ASSUMPTIONS.md`), except the government fees,
child prices and stated processing times of LK v4, MA v3 and VN v3, which were read by hand on public official pages
on 2026-12-01 (each value carries its `sourceUrl` and `checkedAt`; see `docs/squads/pricing/ASSUMPTIONS.md`).

## Run

```bash
pnpm --filter @evisa/countries typecheck
pnpm --filter @evisa/countries test
pnpm --filter @evisa/countries publish-hashes     # after a version bump; see "Changing a config"
```

## Entry points

`package.json` `exports` is a closed list. Config files and other internals cannot be imported from outside.

| Import | For | Contains |
|---|---|---|
| `@evisa/countries` | Server code only | Schema, registry, `publicProjection`, hash. Loads every config and uses `node:crypto` |
| `@evisa/countries/public` | Browser code | Types only (`PublicCountry`, `PublicField`, the schema's types). Importing it runs no code |
| `@evisa/countries/schema` | Either side | The Zod schema and its constants (`HAND_STEP_KINDS`, `canGoLive`). Depends on zod alone |

A client component never imports `@evisa/countries`: that would put every config, with portal steps and
official mappings, in the browser bundle. Server code calls `publicProjection()` and passes the result
down as props.

## Public API (`@evisa/countries`)

| Function | Returns |
|---|---|
| `listCountries()` | The latest version of every country in launch order: LK, MA, VN (offered), TZ, IN (coming soon) |
| `getCountry(code)` | The latest config for `LK`, `MA` ... (case-insensitive) or `undefined` |
| `getCountryBySlug(slug)` | The latest config for `/visa/<slug>` (`sri-lanka`, `morocco`, `vietnam`, `tanzania`, `india`) or `undefined` |
| `getOffered(code)` | The latest offered config; **throws** for an unknown or coming-soon country. For new orders |
| `getCountryVersion(code, version)` | One exact version, or `undefined`. **Use this for an existing paid order** (`orders.config_version`), never `getCountry` |
| `listCountryVersions()` | Every version the registry holds, current and superseded |
| `tripDateKeys(offered)` | `{ arrival, exit }`: the keys of the trip-level date fields that mean arrival and exit. They differ by country (`trip.arrivalDate` / `trip.departureDate`; Vietnam `trip.validFrom` / `trip.validTo`) because keys reuse the fillers' names |
| `publicProjection(config)` | The browser-safe copy (see below) |
| `configHash(config)` | sha256 of the config's canonical JSON (keys sorted), hex |
| `parseCountry(input)` | Parses and freezes one config; throws an error that names the country and lists every issue with its path |
| `canGoLive(config)` | From `schema.ts`: refuses Live while `verification.fieldsVerified` is false |

Configs are parsed once when the module loads and are deep-frozen: writing to one throws. A config that
breaks the schema makes the import itself throw, so it cannot reach a running app.

### The public projection

`publicProjection()` is an allow-list. It builds the public object key by key from `PUBLIC_KEYS` in
`src/projection.ts`, at every level (country, content, product, fee, timing, field, option, rule,
document, declaration, verification). A key that is not listed does not come out, so a field added to
the schema later is private until someone lists it. A test compares the schema's keys with
`PUBLIC_KEYS` plus `PRIVATE_KEYS` and fails on a key that is in neither.

Private: the whole `portal` (steps, pages, filing unit, mailbox flag, terms date), every `official`
mapping, verification notes, request-info templates. Derived and public: `officialUrl` and
`maxPerFiling` (from `portal.maxGroup`: the most travelers in one request to the portal, not in one of our
orders, which core's `MAX_ORDER_TRAVELERS` limits; absent when no limit is known).

What the site must do with two public flags:
- `timing.illustrative` lists the timing values that are not confirmed. Show them as "typical,
  unconfirmed", or not at all.
- `officialUrlPlaceholder: true` on a coming-soon country (Tanzania today) means the link is a stand-in.
  Show no link.

## Files

| File | What it is |
|---|---|
| `src/schema.ts` | The contract (commander-owned; additive changes only) |
| `src/configs/<code>.ts` | The current version of each country: `lk`, `ma`, `vn` offered; `tz`, `in` coming soon |
| `src/configs/history/` | Superseded versions, kept for orders paid under them |
| `src/shared-fields.ts` | The fields asked for every country, defined once |
| `src/service-declarations.ts` | Our own six declarations, worded once |
| `src/common-content.ts` | Questions and request-info templates every country reuses |
| `src/rules.ts` | The rule names configs may use (implemented in `@evisa/core`) |
| `src/registry.ts`, `src/hash.ts` | Lookup functions, parse and freeze, the config hash |
| `src/projection.ts` | `publicProjection`, its key lists and types |
| `src/public.ts` | The types-only browser entry |
| `src/published.json` | `{code, version, hash}` for every version ever published |
| `src/sources.fixture.ts` | Test fixture: what the fillers and notes say, typed independently of the configs |
| `scripts/publish-hashes.ts` | Updates `published.json` |

## What each part of a config means

| Part | Meaning |
|---|---|
| `code`, `version` | ISO alpha-2 destination. `version` is stored on every paid order |
| `content` | Name, URL slug, page summary, questions, request-info templates for agents. No retention promises here: page text points to the privacy page |
| `products` | What can be bought: entries, validity, longest stay, nationalities served (launch: `ISR`). Where the government sells two speeds or entry types (Morocco standard and express, Vietnam single and multiple), each is its own product with its own government fee. A government urgent/express track is `track: 'urgent'` on its product and `urgentProduct` on the standard one (Morocco's Express); travelers pick only standard products (`selectableProducts`) and choose urgent on Review. `governmentProcessing` (optional): the processing time the government itself states for the product (`amount`, `unit` hours/workingHours/days/workingDays, `sourceUrl`, `checkedAt`, `note`); shown only as the government's statement, never as our promise. Absent = no official source states one |
| `fees.service` | Our fee, in ILS minor units. `placeholder: true` until Tal sets prices (plan decision 4) |
| `fees.government` | The government's fee in its own currency, per product and nationality. Can be zero. Never merged with the service fee. `sourceUrl` and `checkedAt` are set only when the project notes record where and when the fee was read. `ageBands` (optional): government child prices by age on arrival, youngest fitting band wins (`governmentAgeBands`, `governmentAgeBandFor`); the old single `child` is still read. `childPricing` (optional): what an official source says about child prices, with its own `sourceUrl`/`checkedAt`: `bands` (the `ageBands` come from it), `none` (no child discount), `notStated` (no official source states one; needs confirming). The schema refuses a `finding` that disagrees with the bands |
| `timing` | Apply window, passport validity rule, typical decision time, our filing promise. `illustrative` names the values that are not confirmed |
| `fields` | What we ask. `scope: 'shared'` fields come first and are the same in every country, except those a country leaves out (`omit`); `scope: 'country'` fields are "only for this country". `level` says once per traveler or once per order. `sensitive: true` keeps an answer out of logs, emails and activity diffs: passport-grade data, health, immigration status, religion, and details of people who are not customers |
| `fields[].official` | Where the value goes on the government form. Absent = we collect it but the portal does not ask. Never sent to a browser |
| `documents` | Files we collect. `sentToGovernment` says whether the portal takes the upload; `convertTo`, `maxOutputBytes` and `photo` say what the portal accepts |
| `declarations` | `source: 'service'` = our six statements. `source: 'government'` = statements the agent ticks on the portal; they are shown to the traveler so an agent never ticks one the traveler did not make. Where the portal's wording was never recorded (Sri Lanka "I confirm", Vietnam's residence commitment) the text says so and states the substance |
| `portal` | Official link, filing unit (`family`, `group`, `person`), the checklist steps in the portal's real order, `pages` in the portal's order, the date its terms were read, `needsMailbox` |
| `verification` | `fieldsVerified` is false until one real filing was watched. `notes` say what is unverified and what must be recorded before it can become true |

### Official mappings

- `page` is one of `portal.pages`, which lists the portal's pages in the portal's order. The schema
  rejects a mapping to a page that is not listed. `order` is the position inside the page.
- `name` is what the agent looks for. Where the live form's field id or model name is known it follows
  in square brackets (`Surname [surname]`); a note in round brackets tells the agent something about the
  field (`(dd/MM/yyyy)`, `(from the mock; not seen on the live form)`).
- `also` lists other places that ask for the same value: a re-enter box (Sri Lanka's date of birth and
  passport number) or an earlier page (Morocco's Eligibility step). Each has its own page, name and
  order and uses the main mapping's transform. An `also` entry on the same page with the same order as
  the main mapping comes right after it.
- Transforms: `upper`, `lower`, `e164`, `digitsOnly`, `none`; dates `dateMDY` = `MM-DD-YYYY` (Sri Lanka),
  `dateDMY` = `DD-MM-YYYY`, `dateDMYSlash` = `DD/MM/YYYY` (Morocco, Vietnam), `dateYMD` = `YYYY-MM-DD`;
  `map` with a `map` from our value to the portal's option text. For a boolean field the map keys are
  `"true"` and `"false"`. A select's map must cover every option (tested).
- **The traveler's `email` has no official mapping in any country.** The address typed on a government
  form is the order's agency mailbox (plan decision 3). `portal.needsMailbox` is therefore true for all
  three countries, the step that needs the address says so, and the `agencyMailbox` service declaration
  tells the traveler.
- Values that come from the product or are the same for every order (Sri Lanka "Requested visa days: 30",
  Morocco "event: No", "other visa: NONE", Vietnam single or multiple entry) are written in the label of
  the portal step where the agent sets them. They are not fields because nobody is asked for them.

### Portal steps

`kind` is one of `navigate`, `fill`, `upload` (a program may do these in a later release) or a hand kind:
`captcha`, `terms`, `declaration`, `emailLink`, `otp`, `review`, `finalSubmit`, `payment`. The schema
rejects a hand kind with `byHand: false` and rejects a config with no `finalSubmit`. This package's tests
also require a `review` step before the final submit in every config. A `navigate` step may still be
`byHand: true` when it is part of the agent's own record keeping ("copy the reference number into the
filing").

### Rules

Fields name their checks (`{ name: 'maxLength', params: { max: 50 } }`); `@evisa/core` implements them.
`src/rules.ts` lists every name and its parameters, and a test fails if a config uses a name that is not
listed there. The apply window, the passport validity rule and "is this nationality served" are not field
rules: core checks them from `timing`, `products` and the order's dates. `maxDaysAfter` with `on: 'arrival'`
counts from the order's arrival date, which is the field `tripDateKeys()` names.

## The verification rule

A config drafted from a mock or from notes is a draft. `verification.fieldsVerified` becomes `true` only
after one real filing for that country was watched from first page to reference number and every field,
option text, order, page, step and declaration wording in the config was compared with what the portal
showed. Until then `canGoLive()` refuses, the country stays in Draft, and `verification.notes` must say
what is unverified. Today all three offered countries are unverified. Setting the flag is a config change
like any other: bump the version, set `verifiedAt`, update the notes and the assumptions file.

## Changing a config

Orders keep the version they were paid under, so a published version is never edited or deleted.

1. Copy `src/configs/<code>.ts` to `src/configs/history/<code>.v<N>.ts`, rename its export, fix its
   relative imports and add it to `HISTORY` in `src/configs/history/index.ts`.
2. Edit `src/configs/<code>.ts` and set `version` to N+1.
3. `pnpm --filter @evisa/countries publish-hashes` adds the new `{code, version, hash}` to
   `src/published.json`. Commit everything.

The test "guard: every version the registry holds keeps its published hash" fails when any version,
current or historical, changes while its version number stays the same; when a version is missing from
`published.json`; and when a published version is no longer in the registry. If a change to a shared
module (shared fields, service declarations, common content) would alter a history file, the guard
fails: write the old value out in full inside that history file.

The script refuses to replace the hash of a version that is already published. `--force` overrides that
with a warning and is only for a version no order was ever paid under (true of every config today; the
script cannot check it). A missing or unreadable `published.json` is an error; `--init` starts a new one.

## Hebrew

Configs are written in English only. `src/translations/he.ts` maps each English text to Hebrew, and the registry fills
`he` when it loads (current and old versions; portal steps stay English). `hebrewFor(en)` looks up one text. A test fails
when a text a traveler reads in a current config has no Hebrew, so a new or changed English text needs a catalog entry.

`configHash` leaves `he` out: correcting a translation needs no new config version. Declarations are the exception, because consent records store
a hash of the text the traveler saw: `translations/he.test.ts` pins their Hebrew, and changing it means bumping the
declaration's version.

## Adding a country

1. Collect the facts from the official site by normal browsing and write down where and when each was
   read. Do not use a script, and do not copy from other agencies' sites.
2. Create `src/configs/<code>.ts` exporting an `OfferedCountryInput` (or a `ComingSoonCountryInput` for a
   page with only the official link; set `officialUrlPlaceholder: true` if the link is not known yet).
3. Fields: start with `...sharedFields({ ... })`, passing only this portal's `official` mapping per shared
   key. Leave a shared field out with `omit` only when the portal has no use for it. Never redefine a shared field. Add country-only fields after it, reusing the fillers' key names
   (`trip.arrivalDate`, `placeOfBirth`, `emergencyContact.phone`). Give an `official` mapping to every
   value the agent types on the portal, and list the portal's pages in order in `portal.pages`. Mark
   health, immigration, religion and third-party answers `sensitive`.
4. Declarations: `serviceDeclarations('the government of <name>')`, then every statement the agent will
   tick on the portal, with `source: 'government'` and its exact wording.
5. Portal steps in the order the portal shows them, with the right kinds, including a review.
6. Government fees with `sourceUrl` and `checkedAt`. Timing values you cannot source go in
   `timing.illustrative`.
7. `verification: { fieldsVerified: false, notes: '...' }` listing what is unverified.
8. Add the config to `SOURCES` in `src/registry.ts`, add its source lists to `src/sources.fixture.ts`,
   run `publish-hashes`, add the country to `docs/squads/backend/COUNTRIES-ASSUMPTIONS.md`, run the tests.
