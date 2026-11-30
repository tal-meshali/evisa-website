# Back office polish pass: progress

Impeccable `polish apps/backoffice`, Operate mode. Owner of this file: the back-office polish agent.
Baseline: `git status` was clean on `claude/release-1-build` when the pass started, so `git diff apps/backoffice` is the full change set.

## Status
- [x] Impeccable launcher (`impeccable context --target apps/backoffice`) worked: no PRODUCT.md, incumbent visual system is the authority.
- [x] Read sources (CONTRACTS, design-source, back-office DESIGN.md, app code)
- [x] Before screenshots
- [x] Fixes (triage order 1-5)
- [x] After screenshots: /mnt/project-files/evisa-service/polish/backoffice/after/ (86 files)
- [x] typecheck, test (38), build, test:e2e (16/16, axe included) all pass
- [x] Temporary tooling removed (e2e/.polish-dev.ts, e2e/zz-polish-shots.spec.ts, .next-polish); next-env.d.ts restored; my test databases dropped
- [x] Impeccable detector on the changed files: no findings

DONE. Out of scope (not built): single-key shortcuts of DESIGN.md 10.2 (deliberately not built, review S10).

## Notes for a replacement agent
- Screenshot tooling (TEMPORARY, delete at the end): `apps/backoffice/e2e/.polish-dev.ts` (persistent copy of e2e/run.ts: fresh test DB, seed, invites, dev server on 3001 in `.next-polish`; SIGTERM drops the DB) and `apps/backoffice/e2e/zz-polish-shots.spec.ts` (screens at 1440/1024/768, pop-out at 520/1024). Driver script in the scratchpad (`shots.sh <outdir> [regex]`).
- Before shots: /mnt/project-files/evisa-service/polish/backoffice/before/ (86 files).
- Fixes applied so far (all in apps/backoffice; packages/ui untouched):
  - CSS (app/backoffice.css): stat tiles (label/value were inline "Overdue0"; zero-muted and active-tile selectors never matched), table row headers styled as header cells, table empty-state padding lost to `.dv-table td`, documents list bullets/tile, assist values hidden behind Copy and page overflow at <=1279 (container query), check text running over values, kv multi-line rows, field rows (pricing), shell min-height, accent-color/selection, removed unused `.bo-app-narrow`.
  - Refund selects wrapped in `.dv-select`; `dv-radio` (no styles) -> `dv-check dv-check--sm`; account legend visually hidden; Clear filters as ghost button.
  - Activity: empty filter no longer shows the error notice; consent entry in words. General checks: rule names in words. Product name no longer repeats "double entry". Countries: "No open reports.", fields table wraps.
  - Pop-out opener is a real link (href + target) with the popup as enhancement.
  - Submission tab stacks below 1024 px; agent actions in the Filing card tight and optically aligned; search field grows; pricing amounts end-aligned, base fee controls small like the rest of the form.
