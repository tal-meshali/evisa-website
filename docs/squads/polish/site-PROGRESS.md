# apps/site polish pass (Impeccable polish)

Handover log. Scope: apps/site traveler path. Do not commit. packages/ui only for shared defects.

## State
- [x] Impeccable launcher ran (`impeccable context --target apps/site`): works; no PRODUCT.md (scoped refinement allowed), no DESIGN.md at root; design doc = docs/squads/traveler-frontend/DESIGN.md
- [x] Before screenshots (1440/1024/390) -> /mnt/project-files/evisa-service/polish/site/before/ (temporary spec apps/site/e2e/zzz-shots.spec.ts, now deleted)
- [x] Triage + fixes
- [x] After screenshots -> /mnt/project-files/evisa-service/polish/site/after/ (no page wider than its viewport)
- [x] site typecheck, test (53), build, test:e2e (22 passed); ui test (234); impeccable detect on changed files: []

## Findings / changes
1. Broken/inaccessible
- Country page: three FAQ questions shown twice (config commonFaqs + site's own). Filter config faqs whose question the site answers itself.
- Travelers + fix: `Card as="fieldset"` lost its padding to dv-fieldset and drew the legend outside the card. Now Card > fieldset.
- 390 My trips: download button overflowed the page (408px). Label wraps (`site-btn-text`).
- 390 Review: long address in dv-data (nowrap) pushed out of the card. Only space-free codes render as data.
- Date control in a 3-column fields grid: month select showed 2 letters. packages/ui dv-dateparts: container query tightens day/year/arrow at <=300px; site uses short month names.
- Fix page error summary items were plain text; now link to their control.
2. States
- Required-field messages "Enter the where you will stay" / "Choose the is this ...?" -> question/clause variants.
- Urgent "Update price", home "Check requirements", trips "Sign out" -> SubmitButton (pending state); urgent button gets tap height.
3. Hierarchy / layout
- Trip: destination change link sat between label and value -> under the value (site-readonly__note).
- Consent gate: spacing; button and "Stop here" on one row.
- Urgent choice: each hint grouped and aligned under its radio.
- dv-only-narrow (display: revert) broke flex on review fee section and the camera button -> wrappers.
- Help / pricing rules: dv-prose + dv-stack doubled spacing (32px under headings) -> prose only.
- Coming-soon page: breadcrumb aligned with the narrow column.
- Apply aside: Sign out on its own row, label aligned with text.
4. Consistency
- Document hint missing full stop ("10 MB For our check").
- Review: unlabeled order number -> "Order number DV-…".
- Country H1: no line starting with "·" (nbsp).
- ::selection and caret themed.

