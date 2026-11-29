# @evisa/legal

English drafts of the legal pages, the data collection notice and two internal procedures, with
placeholders filled from parameters. No dependencies, no file reads, safe to import in server components.

**Every text is a draft that a lawyer has not reviewed. Nothing here is legal or tax advice.** Each page
starts with the banner "Draft, not reviewed by a lawyer" and returns `draft: true`.

```
pnpm --filter @evisa/legal typecheck
pnpm --filter @evisa/legal test
```

## API

```ts
listLegalPages(audience?: 'public' | 'internal'): { slug, title, audience }[]
getLegalPage(slug, params): { slug, title, audience, markdown, draft: true, banner, pending, contentHash }
COLLECTION_NOTICE(params): { title, draft: true, banner, items, privacyPolicyUrl, markdown, pending, contentHash }
isLegalSlug(value): value is LegalSlug
notGovernmentLine(brandName): string
findUnresolved(markdown): string[]        // bracketed tokens still in a text
contentHash(text): string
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

The traveler site must list `listLegalPages('public')` only. Internal pages belong in the back office,
admin only.

`COLLECTION_NOTICE(params).items` has `purpose`, `recipients`, `required`, `saving`,
`accessAndCorrection`, `controller` as separate strings for the Travelers step. Store its `contentHash`
with the consent record.

## Parameters

Required groups have the shape of `POLICY` in `@evisa/core`; this package does not import it.

```ts
getLegalPage('privacy', {
  brand: POLICY.brand, retention: POLICY.retention, refunds: POLICY.refunds, vat: POLICY.vat,
  chargeCurrency: POLICY.chargeCurrency,
  lastUpdated: '2026-12-01',
  countries: [{ name: 'Sri Lanka', officialUrl, governmentFeeText?, serviceFeeText? }],   // pricing page
  // open decisions, all optional: null or left out means pending
  passportsServed, hostingRegion, applicationEmail, refilingGovernmentFee, cancellation,
  privacyOfficer, dataRequestResponseDays, governingLawAndCourts, liabilityClause,
  subProcessors, accessibility, incident, privacyPolicyUrl,
})
```

See `src/params.ts` for every field and which decision it belongs to.

## Pending items

A value that is `null`, missing, or itself a bracketed placeholder (as `POLICY.brand.legalName` is today)
stays visible in the text and is listed in `pending`:

```ts
{ token: '[PENDING LAWYER: governing law and courts]', owner: 'lawyer', what: 'governing law and courts' }
{ token: '[COMPANY LEGAL NAME]', owner: 'tal', what: 'registered company name (decisions 1 and 7)' }
```

`owner` is `tal`, `lawyer`, `accountant` or `app` (the app did not pass something it has, such as the
country list). With every parameter given, nothing is pending except three fixed lawyer questions inside
the two internal documents. A page with pending items must not be published as final.

Retention periods, the fee-change percentage, the VAT rate and the refund rules in the text all come from
the parameters. No number is hard-coded.

## Adding or changing a page

Templates are in `src/pages/`. Tokens look like `[BRAND_NAME]` and are resolved in `src/engine.ts`
(`RESOLVERS`). An unknown token makes rendering throw. Keep the wording to what we do; do not state what
the law requires beyond `docs/plan.md`.
