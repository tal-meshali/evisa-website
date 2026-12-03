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

---
## Round 3 (2026-12-01): government stated processing time, researched child fees, no-refund line
Brief (Tal): drop URGENT_TRACK_FILING_PROMISE_HOURS; products carry the government's stated processing time
(MA standard 72 / express 24, with sourceUrl+checkedAt); show it as the government's statement, never our promise;
file_by keeps the country promise on both tracks (urgent still sorts first); back office shows it by the badge.
LK/VN: no urgent track (Tal-confirmed). Research real child fees (public pages only). No refund if the government
is slower than its urgent track (ASSUMPTIONS + one line where a refund placeholder exists).

Research results (2026-12-01, WebFetch/WebSearch; curl to portals is 403 from this container):
- MA: acces-maroc.ma home page is JS-only (no text). Official "Conditions utilisation eVisa - An.pdf" on
  acces-maroc.ma/assets/docs: express 24 h / standard 72 h "(working days in Morocco)"; minors under 18 enter only
  with a parent; no age-based fee or exemption stated. Fees 770/1100 MAD: seen on the portal 2026-11-27 (memory
  note), not readable from here; Fragomen (not official) agrees. Child: not stated anywhere official -> no band.
- LK: immigration.gov.lk/pages_e.php?id=45 "Visa Fees": "Children of any nationality under the age of 12 years":
  Free. ISR adult free since 25.05.2026 (immigration.gov.lk PDF "Free Tourist Visas ... 40 Selected Countries",
  Israel no. 16; eta.gov.lk Alert 01). Processing time: not stated on any official page reached.
- VN: Circular 28/2026/TT-BTC (effective 2026-04-01; en.baochinhphu.vn + luatvietnam): single 25 USD; multiple
  <=90 days 50 USD; item 2g "under-14 persons (regardless of validity)" 25 USD. MPS e-services (matt=26277):
  e-visa "within 03 working days", 25/50. evisa.gov.vn: JS-only, no text.

Steps:
- [x] countries: schema Product.governmentProcessing + GovernmentFee.childPricing; projection; MA v3, LK v4, VN v3;
      history (ma.v2, lk.v3, vn.v2); published.json (publish-hashes, no --force, hashes recorded: do NOT edit
      these configs again without a new version); sources.fixture feesSourceHost; tests 95 pass
- [x] core: removed URGENT_TRACK_FILING_PROMISE_HOURS / filingPromiseHoursFor; fixture urgent product got a fake
      governmentProcessing (24 working hours); 159 pass
- [x] db: payments.ts uses country promise on both tracks; queue sort = done, urgent DESC, deadline; QueueRow and
      OrderOverview .governmentProcessing (pinned version, else latest config); pricing + realConfigs tests
- [x] site: lib/governmentTime.ts (+test), country page (gov-time), adjustments table (gov-stated per row + note),
      UrgentChoice (standard-stated/urgent-stated), confirmation (no urgent promise; stated urgent time);
      zz-pricing e2e 3/3 pass alone
- [x] legal: one line in REFUNDS template ("If the government refuses" section, which holds the refund-rule
      placeholders) + legal test (88 pass). packages/legal is Payments' package: reported as a cross-squad edit
- [x] back office: UrgentTrackBadge({stated}) on queue + header; QueueGroupView.governmentProcessing; 02c e2e
      updated (01+02b+02c 8/8 pass)
- [x] docs: DESIGN 5.6, ASSUMPTIONS round 3 (22-30, Q7a, Q7b, Q1d), READMEs (countries, core, db)
- [x] full checks: pnpm -r typecheck ok; pnpm -r test ok (legal 88, emails 56, payments 56, countries 95, ui 234,
      core 159, filler 269, db 142, back office 38, site 54; one earlier run reported a back office failure that
      did not reproduce in two reruns); check-boundaries ok; site test:e2e 24/24; back office test:e2e 19/19

## Status round 3: DONE. Next: Tal's answers (ASSUMPTIONS Q7a Morocco child fee, Q7b Vietnam portal under-14 charge,
Q1d queue order).
