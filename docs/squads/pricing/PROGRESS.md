# Pricing squad: progress

Brief: service-fee pricing platform (Tal: "a platform to decide for each country and for each modification").
Model and decisions: `DESIGN.md`. Assumptions and questions for Tal: `ASSUMPTIONS.md`.

## Done
- core: `packages/core/src/pricing.ts` (+ `pricing.test.ts`, 22 tests), quote integration in `fees.ts`, export in index.
- db: `migrations/0006_pricing.sql`, schema.ts (2 tables, columns on price_snapshots/order_lines), `services/pricing.ts`,
  wiring in `services/orders.ts` (buildQuote, freezeIn, activePrice), index exports, `pricing.test.ts` (11 tests pass),
  schema.test.ts table list updated.
- site: `lib/fees.ts` sub-lines + placeholder from quote, `lib/quotes.ts` async with active rule, `components/Fees.tsx`,
  `components/UrgentChoice.tsx`, route `app/apply/[orderId]/urgent`, review page, pages awaiting marketingFees, messages.
- back office: nav item, `/pricing`, `/pricing/[code]`, `actions.ts`, `components/PricingForm.tsx`, `lib/pricing.ts`,
  services wrappers, messages.

- e2e: back office `e2e/02b-pricing.spec.ts` (3 tests), site `e2e/zz-pricing.spec.ts` (1 test; the compliance agent
  added `consentIfAsked` and the details confirmation to it). README sections (core, db), DESIGN.md, ASSUMPTIONS.md.
- evisa_dev migrated with the migrate script (applied 0006, 0007, 0008).

## Status: DONE
- `pnpm -r typecheck` pass. Unit: core 155, db 139 (8 files), site 53, back office 38, all pass.
- Back office `test:e2e` 16/16 pass; site `test:e2e` 21/22 on the full run, the one failure (my sample-note locator
  at 1440px) fixed and the spec re-run alone: pass.

## Next (if picked up again)
- Answers from Tal (ASSUMPTIONS Q1-Q6): urgent filing promise/queue priority; real prices.

---
## Round 2 (2026-12-01): Tal's answers on urgent, child prices, public adjustments
Brief: urgent = the government's urgent track (filing product + government fee switch; MA express), government
child prices as per-country/product age bands, adjustments shown on the public pricing and country pages.
Model: orders.product_code holds the FILED product (the urgent counterpart when urgent); the traveler picks a
standard product; "urgent" switches to `urgentProduct`. Details in DESIGN.md section 5.

- [x] countries: schema (Product.track/urgentProduct, GovernmentFee.ageBands + helpers), projection, MA v2 (express =
      urgent track), LK v3 (mock's illustrative under-12 band), history ma.v1/lk.v2, published.json, tests (90 pass)
- [x] core: quote resolves filed product (`resolveTrack`, `quote.government`), gov age bands (`QuoteLine.ageBand`),
      URGENT_TRACK_FILING_PROMISE_HOURS + filingPromiseHoursFor in pricing.ts; fixtures got urgent products; 159 pass
- [x] db: migration 0009 (price_snapshots.product_code, order_lines.age_band_under), setOrderUrgent switches product,
      getOrderPricingChoices new shape, updateTrip keeps urgent, freezeIn syncs product, markPaid urgent promise,
      queue urgentTrack + sort, overview urgentTrack; 141 pass; evisa_dev migrated
- [x] site: product selects (selectableProducts), UrgentChoice (government track copy), gov band lines in Fees,
      lib/adjustments.ts + components/PriceAdjustments.tsx on /pricing and /visa/[slug], confirmation urgent copy,
      e2e zz-pricing.spec.ts rewritten (3 tests pass alone). MA v2 product names lost the day counts (--force, unpaid).
- [x] back office: UrgentTrackBadge (queue, application header), submission notice, assist sheet notice, payment
      step "Urgent track fee", pricing preview (selectable products, urgent → Express fee, band labels), messages;
      e2e 02b updated + 02c-urgent-track.spec.ts (01+02b+02c pass alone, after a fix to the payment assertion).
      Seed: 8th order (MA, ready, urgent track) at the end.
- [x] docs DESIGN section 5, ASSUMPTIONS round 2 (13-21, Q1a-c, Q7), READMEs (countries, core, db), db index docs
- [x] pnpm -r typecheck, pnpm -r test (all pass), check-boundaries ok
- [x] full runs: site test:e2e 24/24, back office test:e2e 19/19

## Status round 2: DONE. Next: Tal's answers (ASSUMPTIONS Q1a-c, Q7, Q2).
