# apps/site build progress

Handover log so another agent can continue. Updated as stages complete.

## State at takeover (second coder)
Previous coder's last words: "Now the trips page." Typecheck had 1 error (`app/trips/page.tsx`, Button `icon` prop).
Stages 1 to 4 and the My trips page were already written; build passed after the one fix.

## Stages
- [x] 1. App shell (next.config, proxy.ts CSP with nonce, Chrome, messages, lib/data.ts)
- [x] 2. Static pages (home, visa/[slug], pricing, help, legal, sitemap/robots). Sitemap now excludes unverified countries (`indexable()` in lib/data.ts)
- [x] 3. Email-code sign-in (better-auth emailOTP, schema `site_auth`, migration 0100)
- [x] 4. Apply flow + stub gateway routes (stub routes now also require NODE_ENV development/test)
- [x] 5. My trips (typecheck fixed), fix flow (`app/trips/[orderNo]/fix/[requestId]/{page,send,upload}`), decision download (`app/trips/[orderNo]/decisions/[decisionId]/download`)
- [x] 6. Tests: Vitest (renderer, messages; 18 tests), Playwright e2e (`e2e/`, runner `e2e/run.ts`; apply.spec 5 tests, trips.spec 4 tests)
- [x] README.md, ASSUMPTIONS.md, final re-read of packages/db README "Changes after review"

## Review fixes (docs/reviews/site.md), fixer pass
Status legend: [x] done, [~] in progress, [ ] next.
- [x] B1 order only after the code is verified: lib/pendingStart.ts (sealed cookie), lib/startOrder.ts, actions/start.ts, app/sign-in/verify/route.ts, apply/new `?e=start` notice
- [x] S1 lib/ratelimit.ts (TRUSTED_PROXY_HOPS, global ceiling, pruned store); S2 lib/signin.ts (10 failures/24h per address, locked code stays locked = N6)
- [x] S3 lib/fixAnswers.ts + fix page + loadFixAnswersAction
- [x] S8 (part) env.ts/env.check.ts + instrumentation.ts start-up checks, auth.ts no owner fallback, Fees note always
- [x] S4 (lib/order.ts guard pass-through + review notices); S5 app/apply/[orderId]/error.tsx; S6 lib/upload.ts readUploadForm
- [x] S7 copy (en.ts, DocumentTile checked flag); S9 DocumentTile drop + camera; S10 richHints + fieldLabel strip; S11 + N13 next.config.ts
- [x] S12 unit tests: ratelimit, pendingStart, fixAnswers, env.check (vitest alias for server-only)
- [~] S12 e2e: e2e/security.spec.ts (B1, limits, lockout, replay), trips.spec hash; run.ts env (TRUSTED_PROXY_HOPS=1, RATE_LIMIT_EMAIL=5, IP=20, E2E_DATABASE_URL)
- [x] nits N1 N2 N4 N5 N6 N10 N11(download name) N12 N13
- [x] typecheck, test (41), build pass
- [x] DESIGN section 11, ASSUMPTIONS part C (Q1-Q8), README env table
- [x] e2e 13 passed (instrumentation split into instrumentation-node.ts: webpack edge bundle could not resolve pg)
- Left: N3 (home landmark-unique), N7, N8, N9, N11 storage extension (db package), N14, N15 (db migration); stub-404-without-stub e2e (needs a second server) DESIGN/ASSUMPTIONS/README updated; typecheck/test/build/e2e green

## Notes
- Dev server: `cd apps/site && NODE_ENV=development NEXT_DIST_DIR=.next-dev pnpm dev` (port 3000).
- Commands: `pnpm --filter @evisa/site typecheck`, `test`, `build`, `test:e2e` (stop anything on port 3000 first).
- e2e runs `next dev --webpack` with `NEXT_DIST_DIR=.next-e2e`; Turbopack watched the whole monorepo and reloaded pages mid-test.
- Root layout reads `headers()` so every page is rendered per request and carries the CSP nonce (no static pages).
