# Auth follow-ups: progress

Two decisions by Tal: (1) drop the agent's per-step signed statement in the back office and have the traveler
confirm their details before paying; (6) "Continue with Google / Apple" on the traveler site.

## Plan
- [x] db: migration 0008 (orders.details_revision + triggers), `confirmDetails` / `getDetailsConfirmation`,
      `startPayment(..., requireDetailsConfirmed)`, BO detail carries the confirmation; tests
- [x] back office: remove the statement checkbox on by-hand ticks (and the "I paid myself" box); action;
      e2e (S4 test rewritten); BO application view shows "traveler confirmed details on <date>"
- [x] site: Review checkbox + messages + pay route + version check; e2e
- [x] site SSO: ssoConfig (pure, gated by env), auth.ts providers + validateUserInfo + account linking,
      /sign-in/sso, /api/auth/callback/[provider], /sign-in/sso/done (pending start), buttons, CSP, lockout
      message; unit tests; mock OIDC + e2e
- [x] .env.example, site README, DESIGN.md, ASSUMPTIONS.md
- [x] pnpm -r typecheck, pnpm -r test, both test:e2e

## Log
- db: migration 0008_details_confirmation.sql, src/services/details.ts (confirmDetails, getDetailsConfirmation,
  DETAILS_ACCURACY_KEY), startPayment `requireDetailsConfirmed`, ApplicationDetail.detailsConfirmation, refusal
  codes details_changed / details_not_confirmed, seed confirms before paying, src/details.test.ts (not yet run:
  the file-encryption agent's LocalDiskFileStore change was mid-way).
- back office: statement checkbox removed (SubmissionTab, PaymentForm keeps only "portal asked for no payment"),
  action no longer reads `statement`, `stepIsByHand` removed, FilingCard shows the confirmation, e2e S4 rewritten.
- site: DetailsConfirm on Review, pay route records + requires it; SSO: lib/sso.config.ts (+test), appleSecret.ts,
  auth.ts providers, /sign-in/sso, /api/auth/callback/[provider], /sign-in/sso/done, SsoButtons on both sign-in
  pages, locked message offers providers, CSP form-action. NEXT: e2e mock OIDC (e2e/mock-oidc.ts) + sso.spec.ts.
- Mock OIDC (e2e/mock-oidc.ts) + e2e/sso.spec.ts (6 tests) pass; db suite 139/139; BO e2e 16/16; site e2e 21/22
  (the failing one is the pricing squad's in-progress zz-pricing spec: a `covidVaccinated` field of the other
  agents' config change; I added the details tick to it). Docs: DESIGN.md, ASSUMPTIONS.md, READMEs, .env.example.
- REMAINING: final full runs of pnpm -r typecheck / test / both e2e once the other agents' edits settle.
- DONE (21:4x): pnpm -r typecheck OK; pnpm -r test OK (db 139, site 53, BO 38, …); BO test:e2e 16/16; site test:e2e 22/22.
