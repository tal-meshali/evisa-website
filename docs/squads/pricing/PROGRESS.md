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
