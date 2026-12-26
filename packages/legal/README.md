# @evisa/legal

Drafts of the legal pages (English and Hebrew), the data collection notice and two internal procedures, with
placeholders filled from parameters. No dependencies, no file reads, safe to import in server components.

**Every text is a draft that a lawyer has not reviewed. Nothing here is legal or tax advice.** Each page
starts with the banner "Draft, not reviewed by a lawyer" and returns `draft: true`.

```
pnpm --filter @evisa/legal typecheck
pnpm --filter @evisa/legal test
```

## API

```ts
listLegalPages(audience?: 'public' | 'internal', locale?): { slug, title, audience }[]
getLegalPage(slug, params, { audience?, locale? }): { slug, title, audience, markdown, draft: true, banner, pending, contentHash }
COLLECTION_NOTICE(params, locale?): { title, draft: true, banner, items, privacyPolicyUrl, markdown, pending, contentHash }
SPECIAL_CATEGORY_NOTICE(params, { countryName, categories, locale? }): { version, title, draft: true, marker, items, checkboxLabel, markdown, contentHash, pending }
SPECIAL_CATEGORY_NOTICE_VERSION, LEGAL_REVIEW_MARKER
isPublicLegalSlug(value): value is LegalSlug   // guard for the traveler site's /legal/[slug] route
isLegalSlug(value): value is LegalSlug         // any page, internal ones included
APPROVAL_ITEMS                                 // the wording that needs sign-off, by key
notGovernmentLine(brandName, locale?): string
findUnresolved(markdown): string[]        // bracketed tokens still in a text
contentHash(text): string                 // SHA-256, hex
LEGAL_SLUGS, DRAFT_BANNER, DRAFT_BANNER_DETAIL
```

| Slug | Page | Audience |
|---|---|---|
| `terms` | Terms of service | public |
| `privacy` | Privacy policy | public |
| `refunds` | Refund and cancellation policy | public |
| `pricing` | How our pricing works (two fees, official do-it-yourself links) | public |
| `sub-processors` | Sub-processors | public |
| `accessibility` | Accessibility statement | public |
| `not-government` | We are not a government website | public |
| `collection-notice` | Before you enter traveler details | public |
| `breach-runbook` | Security incident and data breach runbook | internal |
| `data-requests` | Data request procedure | internal |

`getLegalPage(slug, params)` serves public pages only. For an internal document it throws unless the
caller passes `{ audience: 'internal' }`, which belongs behind the back office's admin check. The traveler
site should guard its route with `isPublicLegalSlug` and list `listLegalPages('public')`.

Every public page ends with "<brand> is a private service, not a government website. We do not issue
visas: the destination government decides."

Render the markdown with raw HTML disabled.

`COLLECTION_NOTICE(params).items` has `draftNotice`, `purpose`, `recipients`, `required`, `saving`,
`accessAndCorrection`, `controller`, `specialCategories` as separate strings for the Travelers step. `draftNotice` must be shown
with the others while `draft` is true. Store `COLLECTION_NOTICE(params).contentHash` with the consent
record: it is the SHA-256 of the notice markdown and equals
`getLegalPage('collection-notice', params).contentHash`.

## Hebrew

`locale` is `'en'` (default) or `'he'`. Every public page, the notices and the wording in `src/engine.ts` exist in
both; internal documents are English only. The Hebrew pages are in `src/pages/public.he.ts`, and a test compares them
with the English line by line (headings, lists, tokens, numbers), so change both together. Pending tokens keep their
English `[PENDING OWNER: ...]` form. A text has its own `contentHash` per language: store the locale with the consent.
Values passed in (`approved` strings, `hostingRegion`, country names ...) are printed as given, so pass Hebrew ones
for a Hebrew page. `approved: true` accepts the draft in both languages: set it only when the lawyer approved both.

## Parameters

Required groups have the shape of `POLICY` in `@evisa/core`; this package does not import it.

```ts
getLegalPage('privacy', {
  brand: POLICY.brand, retention: POLICY.retention, refunds: POLICY.refunds, vat: POLICY.vat,
  chargeCurrency: POLICY.chargeCurrency,
  lastUpdated: '2026-12-01',
  countries: [{ name: 'Sri Lanka', officialUrl, governmentFeeText?, serviceFeeText? }],   // pricing page
  // open decisions, all optional: null or left out means pending
  passportsServed, notDirectedAtEu, hostingRegion, applicationEmail, refilingGovernmentFee, cancellation,
  privacyOfficer, dataRequestResponseDays, governingLawAndCourts, liabilityClause,
  subProcessors, accessibility, incident, privacyPolicyUrl,
  confirmed: { retention, refunds, vat, marketsServed },   // default: nothing is confirmed
  approved: { legallyRequired, minimumAge, ... },           // lawyer-approved wording, see APPROVAL_ITEMS
})
```

### Plan defaults are not decisions (`confirmed`)

The values in `POLICY` are plan defaults. Until a group is confirmed, its values are still printed but each
is followed by a visible marker and listed in `pending`:

```
deleted 30 days [PENDING TAL: confirm the retention periods: plan default, not yet decided (decision 5)] after the trip ends
```

| Flag | Covers | Who confirms |
|---|---|---|
| `confirmed.retention` | the four retention periods | Tal (decision 5) |
| `confirmed.refunds` | refund on refusal, refund on our error, fee-change percentage | Tal (decision 4) |
| `confirmed.vat` | VAT rate, VAT-inclusive prices, VAT on each fee | accountant (decision 1) |
| `confirmed.marketsServed` | passports served, the EU sentence | Tal (decision 6) |

Set a flag to `true` only when that person has said so. `notDirectedAtEu` is `true` (the sentence is
printed), `false` (nothing is said) or unset (pending).

### Wording that needs sign-off (`approved`)

Nine statements are legal positions or commitments nobody has agreed. Each is a pending item until its
approved sentence is passed in `approved` (a string; `true` accepts the draft sentence for
`privacyLawFraming`, the only one with a draft): `legallyRequired`, `minimumAge`,
`governmentFeeAfterRefusal`, `duplicatePayment`, `limitedRecordDeletion`, `termsVersion`,
`privacyLawFraming`, `refundMethod`, `subProcessorUpdates`.

See `src/params.ts` for every field and which decision it belongs to.

## Pending items

A value that is `null`, missing, or itself a bracketed placeholder (as `POLICY.brand.legalName` is today)
stays visible in the text and is listed in `pending`:

```ts
{ token: '[PENDING LAWYER: governing law and courts]', owner: 'lawyer', what: 'governing law and courts' }
{ token: '[COMPANY LEGAL NAME]', owner: 'tal', what: 'registered company name (decisions 1 and 7)' }
```

`owner` is `tal`, `lawyer`, `accountant` or `app` (the app did not pass something it has, such as the
country list). With every parameter given, every group confirmed and every wording approved, nothing is
pending except four fixed lawyer questions inside the two internal documents. **`pending` is the publish
gate: a page with pending items must not be published as final.**

Retention periods, the fee-change percentage, the VAT rate and the refund rules in the text all come from
the parameters. No number is hard-coded. Periods must be whole numbers, the currency must be ILS, and
country names and links are escaped and checked (http or https) before they go into the pricing table;
anything else becomes a pending item instead of text.

## Adding or changing a page

Templates are in `src/pages/`. Tokens look like `[BRAND_NAME]` and are resolved in `src/engine.ts`
(`RESOLVERS`). An unknown token makes rendering throw. Keep the wording to what we do; do not state what
the law requires beyond `docs/plan.md`.

## Religion and health notice (Tal, 2026-11-30)

`SPECIAL_CATEGORY_NOTICE(params, { countryName, categories: ['religion' | 'health'] })` is the notice shown
before the first religion or health question of a traveler, with one unticked box (`checkboxLabel`). It
starts with the `[LEGAL REVIEW]` marker and lists one lawyer item in `pending`. Store `version` and
`contentHash` with the consent (`recordSpecialCategoryConsent` in `@evisa/db`); bump
`SPECIAL_CATEGORY_NOTICE_VERSION` when the template changes. The privacy policy carries the approval item
`specialCategoryData` (lawyer) and says documents are encrypted and may be cropped or converted by a person.
