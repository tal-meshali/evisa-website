# @evisa/countries

One config file per destination country, checked against a Zod schema, plus the registry that serves
them and the browser-safe projection. Everything country-specific in the product (what we ask the
traveler, what it costs, when to apply, what the agent types on the government form and in which order)
comes from here.

No I/O, no network. Nothing in this package contacts a website, government or otherwise. Every value was
taken from local project files; see `docs/squads/backend/COUNTRIES-ASSUMPTIONS.md` for where each one came from.

## Run

```bash
pnpm --filter @evisa/countries typecheck
pnpm --filter @evisa/countries test
pnpm --filter @evisa/countries publish-hashes     # after a version bump; see "Changing a config"
```

## Public API

```ts
import {
  listCountries, getCountry, getCountryBySlug, getOffered, tripDateKeys,   // registry
  publicProjection,                                          // browser-safe view
  configHash, canGoLive,                                     // version guard, Live/Draft guard
  type CountryConfig, type OfferedCountry, type PublicCountry,
} from '@evisa/countries';
```

| Function | Returns |
|---|---|
| `listCountries()` | Every country in launch order: LK, MA, VN (offered), TZ, IN (coming soon) |
| `getCountry(code)` | The config for `LK`, `MA` ... (case-insensitive) or `undefined` |
| `getCountryBySlug(slug)` | The config for `/visa/<slug>` (`sri-lanka`, `morocco`, `vietnam`, `tanzania`, `india`) or `undefined` |
| `getOffered(code)` | The offered config; **throws** for an unknown or coming-soon country. Use it wherever an order is involved |
| `tripDateKeys(offered)` | `{ arrival, exit }`: the keys of the trip-level date fields that mean arrival and exit. They differ by country (`trip.arrivalDate` / `trip.departureDate`; Vietnam `trip.validFrom` / `trip.validTo`) because keys reuse the fillers' names |
| `publicProjection(config)` | A copy with the portal, every `official` mapping, verification notes and request-info templates removed |
| `configHash(config)` | sha256 of the config's canonical JSON (keys sorted), hex |
| `parseCountry(input)` | Parses and freezes one config; throws an error that names each broken rule |
| `canGoLive(config)` | From `schema.ts`: refuses Live while `verification.fieldsVerified` is false |

Configs are parsed once when the module loads and are deep-frozen: writing to one throws. A config that
breaks the schema makes the import itself throw, so it cannot reach a running app.

**Server and browser.** The package root imports `node:crypto` (for the hash), so import it from server
code. Client components should receive the output of `publicProjection()` as props and import types
only (`import type { PublicCountry } from '@evisa/countries'`). `src/public.ts` itself has no runtime
imports and can be imported directly (`@evisa/countries/public.ts`).

## Files

| File | What it is |
|---|---|
| `src/schema.ts` | The contract (commander-owned; additive changes only) |
| `src/configs/<code>.ts` | One country each: `lk`, `ma`, `vn` offered; `tz`, `in` coming soon |
| `src/shared-fields.ts` | The fields asked for every country, defined once |
| `src/service-declarations.ts` | Our own five declarations, worded once |
| `src/common-content.ts` | Questions and request-info templates every country reuses |
| `src/rules.ts` | The rule names configs may use (implemented in `@evisa/core`) |
| `src/registry.ts`, `src/hash.ts` | Lookup functions, parse and freeze, the config hash |
| `src/public.ts` | `publicProjection` and its types |
| `src/published.json` | `{code, version, hash}` for every version ever published |
| `scripts/publish-hashes.ts` | Updates `published.json` |

## What each part of a config means

| Part | Meaning |
|---|---|
| `code`, `version` | ISO alpha-2 destination. `version` is stored on every paid order, so bump it on any change |
| `content` | Name, URL slug, page summary, questions, request-info templates for agents |
| `products` | What can be bought: entries, validity, longest stay, nationalities served (launch: `ISR`). Where the government sells two speeds or entry types (Morocco standard and express, Vietnam single and multiple), each is its own product with its own government fee |
| `fees.service` | Our fee, in ILS minor units. `placeholder: true` until Tal sets prices (plan decision 4) |
| `fees.government` | The government's fee in its own currency, per product and nationality. Can be zero. Never merged with the service fee. `sourceUrl` and `checkedAt` are set only when the project notes record where and when the fee was read |
| `timing` | Apply window, passport validity rule, typical decision time, our filing promise |
| `fields` | What we ask. `scope: 'shared'` fields come first and are the same in every country; `scope: 'country'` fields are "only for this country". `level` says once per traveler or once per order |
| `fields[].official` | Where the value goes on the government form: page, the form's name for the field, order on the page, and the transform to the portal's format. Absent = we collect it but the portal does not ask. Never sent to a browser |
| `documents` | Files we collect. `sentToGovernment` says whether the portal takes the upload; `convertTo`, `maxOutputBytes` and `photo` say what the portal accepts |
| `declarations` | `source: 'service'` = our five statements. `source: 'government'` = statements the portal makes the applicant swear; they are shown to the traveler so an agent never ticks one the traveler did not make |
| `portal` | Official link, filing unit (`family`, `group`, `person`), the checklist steps in the portal's real order, the date its terms were read, whether it emails a link or code (needs the agency mailbox) |
| `verification` | `fieldsVerified` is false until one real filing was watched. `notes` say what is unverified |

### Official mappings

- `name` is what the agent looks for. Where the live form's field id or model name is known it follows
  in square brackets (`Surname [surname]`); a note in round brackets tells the agent something about the
  field (`(dd/MM/yyyy)`, `(from the mock; not seen on the live form)`).
- Transforms: `upper`, `lower`, `e164`, `digitsOnly`, `none`; dates `dateMDY` = `MM-DD-YYYY` (Sri Lanka),
  `dateDMY` = `DD-MM-YYYY`, `dateDMYSlash` = `DD/MM/YYYY` (Morocco, Vietnam), `dateYMD` = `YYYY-MM-DD`;
  `map` with a `map` from our value to the portal's option text. For a boolean field the map keys are
  `"true"` and `"false"`. A select's map must cover every option (tested).
- One field has one mapping. Where a portal asks for the same value twice (Sri Lanka's date of birth and
  passport number, Morocco's nationality), the name says so.
- **The traveler's `email` has no official mapping in any country.** The address typed on a government
  form is the order's agency mailbox (plan decision 3, pending); the portal step that needs it says so.
- Values that come from the product or are the same for every order (Sri Lanka "Requested visa days: 30",
  Morocco "event: No", "other visa: NONE", Vietnam single or multiple entry) are written in the label of
  the portal step where the agent sets them. They are not fields because nobody is asked for them.

### Portal steps

`kind` is one of `navigate`, `fill`, `upload` (a program may do these in a later release) or a hand kind:
`captcha`, `terms`, `declaration`, `emailLink`, `otp`, `review`, `finalSubmit`, `payment`. The schema
rejects a hand kind with `byHand: false` and rejects a config with no `finalSubmit`. A `navigate` step
may still be `byHand: true` when it is part of the agent's own record keeping ("copy the reference number
into the filing").

### Rules

Fields name their checks (`{ name: 'maxLength', params: { max: 50 } }`); `@evisa/core` implements them.
`src/rules.ts` lists every name and its parameters, and a test fails if a config uses a name that is not
listed there. The apply window, the passport validity rule and "is this nationality served" are not field
rules: core checks them from `timing`, `products` and the order's dates. `maxDaysAfter` with `on: 'arrival'`
counts from the order's arrival date, which is the field `tripDateKeys()` names.

## The verification rule

A config drafted from a mock or from notes is a draft. `verification.fieldsVerified` becomes `true` only
after one real filing for that country was watched from first page to reference number and every field,
option text, order and step in the config was compared with what the portal showed. Until then
`canGoLive()` refuses, the country stays in Draft, and `verification.notes` must say what is unverified.
Today all three offered countries are unverified. Setting the flag is a config change like any other:
bump the version, set `verifiedAt`, update the notes and the assumptions file.

## Changing a config

1. Edit the config.
2. Bump its `version`. Orders keep the version they were paid under, so an old version is never edited.
3. `pnpm --filter @evisa/countries publish-hashes` adds the new `{code, version, hash}` to
   `src/published.json`. Commit both.

The test "guard: a published version keeps its hash" fails when a config changes while its version stays
the same, and when a version is missing from `published.json`. The script refuses to replace the hash of
a version that is already there; `--force` overrides that and is only for a draft that no order was ever
paid under (true of every config today).

## Adding a country

1. Collect the facts from the official site by normal browsing and write down where and when each was
   read. Do not use a script, and do not copy from other agencies' sites.
2. Create `src/configs/<code>.ts` exporting an `OfferedCountryInput` (or a `ComingSoonCountryInput` for a
   page with only the official link).
3. Fields: start with `...sharedFields({ ... })`, passing only this portal's `official` mapping per shared
   key. Never redefine a shared field. Add country-only fields after it, reusing the fillers' key names
   (`trip.arrivalDate`, `placeOfBirth`, `emergencyContact.phone`). Give an `official` mapping to every
   value the agent types on the portal.
4. Declarations: `serviceDeclarations('the government of <name>')`, then any statements the portal makes
   the applicant accept, with `source: 'government'` and their exact wording.
5. Portal steps in the order the portal shows them, with the right kinds.
6. Government fees with `sourceUrl` and `checkedAt`; if you cannot name the source, leave both out and say
   "illustrative" in `verification.notes`.
7. `verification: { fieldsVerified: false, notes: '...' }` listing what is unverified.
8. Add the config to `SOURCES` in `src/registry.ts`, run `publish-hashes`, add the country to
   `docs/squads/backend/COUNTRIES-ASSUMPTIONS.md`, run the tests.
