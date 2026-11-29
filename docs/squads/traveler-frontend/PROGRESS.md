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

## Notes
- Dev server: `cd apps/site && NODE_ENV=development NEXT_DIST_DIR=.next-dev pnpm dev` (port 3000).
- Commands: `pnpm --filter @evisa/site typecheck`, `test`, `build`, `test:e2e` (stop anything on port 3000 first).
- e2e runs `next dev --webpack` with `NEXT_DIST_DIR=.next-e2e`; Turbopack watched the whole monorepo and reloaded pages mid-test.
- Root layout reads `headers()` so every page is rendered per request and carries the CSP nonce (no static pages).
