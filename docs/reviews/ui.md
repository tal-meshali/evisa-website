# Review: `packages/ui` (`@evisa/ui`)

Reviewer pass over `packages/ui/src`, the gallery, the README and `docs/squads/traveler-frontend/UI-DESIGN.md`,
against `docs/CONTRACTS.md` and `docs/design-source/`. No code in `packages/ui` was changed.

## Verdict: approve with fixes

The package is a faithful, well-organised port of the design: the bundle is carried byte for byte, the markup of
Stepper, FeeSummary, UploadTile, the queue table, StatusBadge, Dialog and the site chrome matches the design
screens, both themes render cleanly at 1440 and 390, and axe finds no colour-contrast failure in any component.
Two things must be fixed before the app squads build on it (B1, B2); both are small. The should-fix list is
mostly accessibility and API tightening.

## What was run

| Check | Result |
|---|---|
| `pnpm --filter @evisa/ui typecheck` | passes |
| `pnpm --filter @evisa/ui test` | 4 files, 142 tests, all pass |
| `pnpm --filter @evisa/ui gallery` | writes `gallery/index.html` (183 KB), identical to the committed file |
| Playwright screenshots, 1440 and 390, light and dark, per gallery section and per screen | looked at; defects below |
| axe (`@axe-core/playwright` from `apps/site`), WCAG 2.0 to 2.2 A/AA plus best practice, both widths | component findings: `definition-list` (S3), `scrollable-region-focusable` (S8). Every other violation comes from the gallery itself (its own grey chrome, repeated landmarks because each component is shown twice) |
| Measured in the browser | hover colours, tap-target sizes at 390, focus ring on 9 control types, `color-scheme`, reduced motion, back-office shell at 1024 / 768 / 390 |
| Client behaviour (a throwaway esbuild bundle of `ModalDialog`, `CopyField`, `SiteHeader`) | results in S5, S6, S9, N3 |
| Scratch typecheck of every `linkAs` component with `next/link` 16, plus misuse probes | results in B2, S1, S2 |

Scripts and screenshots are in the reviewer scratch directory
`/tmp/claude-0/-home-claude/49e1708e-5998-5918-9364-62742d09a733/scratchpad/` (`shoot.cjs`, `axe.cjs`,
`measure.cjs`, `client/`, `tc/probe.tsx`, `shots/`). Each finding below has a reproduction that does not need them.

## What is good (no action)

- **Fidelity.** Tokens are unchanged; the stepper, fee rows, upload tiles (empty, done, error, compact), badges
  (six statuses, each with icon and text), queue table, dialogs, header and footer match the design markup
  class for class. No overflow or clipped text in any traveler component at 390 or 1440, in either theme.
- **Focus ring.** `2px solid var(--focus)` with a 2px gap (1px on inputs, as designed) on buttons, links, chips,
  inputs, `summary`, the table scroll region, person picks, stepper links, checkboxes, and on `FileButton`
  through `.dv-btn:has(:focus-visible)`.
- **Reduced motion.** Movement is removed (press scale, stepper line, screen shift); only colour fades and the
  spinner pulse remain.
- **FeeSummary.** Two required props with distinct `kind`s, separate rows marked `data-fee`, no combined prop,
  floats / `NaN` / numeric strings / lower-case currencies throw, total must equal the sum, mixed currencies throw.
- **Server safety.** Hooks and browser APIs appear only in `Dialog.client.tsx` and `CopyField.client.tsx`, both
  starting with `'use client'`. No network URL and no `url()` in the CSS. No inline style in the package's own output.
- **`linkAs`.** Typechecks with `next/link` on `LinkButton`, `Stepper`, `SiteHeader`, `SiteFooter`, `Tabs`,
  `Chip`, `Th`, `PersonPick`, `BackofficeNav`, `DialogHeader`.
- **Ground rule 1.** `SiteFooter` requires `notGovernmentNotice`; nothing carries government branding.

---

## Blockers

### B1. The current tab / current link chip becomes unreadable on hover

- **Where:** `packages/ui/src/styles/components.css:358` (bundle rule
  `.dv-chip:not([aria-pressed="true"]):hover`) against `components.css:515` (addition
  `.dv-chip[aria-current="page"], .dv-chip[aria-current="true"]`). Used by `Tabs` (`Tabs.tsx:34`) and by `Chip`
  with `href` + `current` (`Table.tsx:143`).
- **What is wrong:** a link chip has no `aria-pressed`, so the hover rule matches it and, with three
  class-level selectors against two, wins the background. The current chip keeps `color: var(--bg)` and gets
  `background: var(--surface-hover)`. Measured: light `rgb(250,250,248)` on `rgb(244,244,240)` (about 1.05:1);
  dark `rgb(10,12,10)` on `rgb(26,30,26)`. The label of the active tab disappears while the pointer is on it.
  The button form (`aria-pressed="true"`) is not affected.
- **Reproduce:** open `packages/ui/gallery/index.html`, section "Back office: Tabs, KeyValueList, DocPreview",
  move the mouse over the active tab; or "Back office: Table, Chip…" over "Ready (current link)".
- **Fix:** in the additions, exclude current chips from the hover fill, for example
  `@media (hover: hover) and (pointer: fine) { .dv-chip[aria-current]:hover { background: var(--ink); } }`
  placed after line 515 with matching specificity (`.dv-chip[aria-current]:not([aria-pressed="true"]):hover`).
  Add a gallery/browser check, since the string tests cannot see this.

### B2. Inline `style` is accepted by the types and forwarded to the DOM by almost every component

- **Where:** every component that spreads `...rest`: `Button.tsx:46-58` and `:73-88`, `Form.tsx:14-16, 33-35,
  51-53, 62-70, 77-79, 88-95, 112-126, 135-142, 150-157`, `Badge.tsx:13-20`, `Notice.tsx:40-55`,
  `Table.tsx:13-21, 23-28, 33-35, 47-70, 72-74, 77-79, 109-117, 132-152`, `Dialog.tsx:46-52, 68-74`,
  `Dialog.client.tsx:21-33`, `Icon.tsx:104-109`, `Data.tsx:8-10`, `Misc.tsx:15-21`, `Checklist.tsx:7-9`, and
  through the index signatures in `Layout.tsx:10`, `Card.tsx:17`, `Dialog.tsx:43`.
- **What is wrong:** CONTRACTS.md forbids inline `style=` in shipped components because a strict content
  security policy is a goal. The props extend `HTMLAttributes`, so `style` is typed and passed through:
  `<Button style={{ color: 'red' }}>` compiles and renders `style="color:red"`; so does `<Stack style=…>`.
  The README only asks apps not to do it. `no-inline-styles.test.ts` scans this package's source text, so it
  cannot catch an app passing the prop, and one such call breaks the policy for the whole page.
- **Reproduce:** `renderToStaticMarkup(<Button style={{ color: 'red' }}>x</Button>)` gives
  `<button type="button" class="dv-btn dv-btn--primary" style="color:red">x</button>`; the same line typechecks.
- **Fix:** one shared helper type, e.g. `type NoStyle<T> = Omit<T, 'style'> & { style?: never }`, applied to
  every props interface, so passing `style` is a compile error in both apps; and drop `style` from `rest`
  before spreading in the three index-signature components (or remove the index signatures, see S1), so plain
  JavaScript callers cannot get it through either. Add a test that renders each exported component with a
  `style` prop (cast) and asserts the output has no `style=`.

---

## Should fix

### S1. Index signatures switch off prop checking on the layout primitives, `Card` and `DialogBody`

- **Where:** `Layout.tsx:10` (`BoxProps`, inherited by `PageShell`, `Main`, `Backdrop`, `Split*`, `Narrow`,
  `Stack`, `Cluster`, `RowBetween`, `Actions`, `Tiles`, `GridAuto`, `Text`), `Card.tsx:17`, `Dialog.tsx:43`.
- **What is wrong:** `[prop: string]: unknown` makes any misspelt prop valid. `<Stack gapp={3} />` and
  `<Text sise="sm">` compile and silently do nothing (and React warns about the unknown DOM attribute). These
  are the components both squads will use most.
- **Reproduce:** add either line to any `.tsx` that imports `@evisa/ui` and run `tsc`; no error.
- **Fix:** make the wrappers generic over the element (`as`), or, simpler, type `rest` as
  `HTMLAttributes<HTMLElement>` and add the few extra attributes that are really needed (`href`, `action`,
  `method`, `id`, `data-*`) by name.

### S2. `Chip` rendered as a link drops every extra prop

- **Where:** `Table.tsx:119-153`. `ChipProps` extends `ButtonHTMLAttributes`, but the `href` branch
  (`:140-147`) does not spread `rest`.
- **What is wrong:** `<Chip href="/x" id="c1" data-testid="…" aria-label="…">` typechecks and renders
  `<a class="dv-chip" href="/x">`: `id`, `data-*`, `aria-*`, `title` vanish without a warning. Link-only
  attributes (`target`, `rel`, Next's `prefetch`) are a type error. `LinkButton` has the related gap:
  `prefetch`, `replace`, `scroll` cannot be passed to the `linkAs` component (`Button.tsx:63-70`).
- **Fix:** make `Chip` a discriminated union (button props without `href`; anchor props with `href`) and
  spread `rest` in both branches. For `LinkButton` and the other `linkAs` components, add a `linkProps?:
  Record<string, unknown>` (or make the component generic over the link's props).

### S3. `KeyValueList` puts a `<span>` next to `dt`/`dd` inside a `<dl>` group (axe: `definition-list`, serious)

- **Where:** `DefinitionList.tsx:53-62`, the `InlineStatus` at line 60.
- **What is wrong:** a `div` in a `dl` may hold only `dt` and `dd`. Screen readers can drop or misplace the
  check result ("Matches scan", "Does not match"), which is the information the agent needs most on that row.
  The design has the same markup; UI-DESIGN.md gap 11 records it as low risk, but it is the one serious axe
  finding in a component.
- **Reproduce:** run axe on the gallery; rule `definition-list` on `.dv-kv`.
- **Fix:** render the check as a second `<dd className="dv-kv__check">` holding the `InlineStatus`. The
  three-column grid still works because the `dd` is a direct child of the row; scope `.dv-kv dd { min-width: 0 }`
  as needed.

### S4. Negative fee lines are accepted by `FeeSummary`

- **Where:** `FeeSummary.tsx:51-67` (`check`).
- **What is wrong:** `governmentFee 56000` + `serviceFee -100` + `total 55900` renders without complaint. A
  negative line is how a discount or a net-off would be folded into one of the two fees, which is the merge
  the component exists to prevent. (Zero is legitimately allowed and tested.) Minor: float amounts throw
  `RangeError` from `money.ts` while the other refusals throw `FeeSummaryError`; callers catching the latter
  miss the former.
- **Reproduce:** render the props above with `renderToStaticMarkup`.
- **Fix:** in `check`, require `Number.isSafeInteger(amountMinor) && amountMinor >= 0` for both lines, the
  total and `original`, and throw `FeeSummaryError` for all of them. Add the three test cases.

### S5. The mobile menu never closes by itself

- **Where:** `SiteHeader.tsx:48-59`, CSS `components.css:579-584`.
- **What is wrong:** the `<details>` menu stays open after Escape, after a click outside, and after a link in
  it is followed. With `linkAs={Link}` and the header in the root layout, client-side navigation keeps the
  panel open on top of the new page. UI-DESIGN.md gap 4 mentions focus leaving; the navigation case is the one
  travelers will hit on every phone visit.
- **Reproduce:** render `SiteHeader` at 390 wide, open the menu, press Escape or follow a link whose handler
  prevents a full page load; `details.open` stays `true`.
- **Fix:** smallest change that keeps the no-JavaScript fallback: a tiny client wrapper
  (`SiteHeaderMenu.client.tsx`) that closes the `details` on Escape, on outside pointer-down and on a click
  inside the panel. Alternatively give the panel the `popover` attribute with a `popovertarget` button, which
  gives light dismiss without script.

### S6. `CopyField` fails silently, and its accessible name stops matching what it shows

- **Where:** `CopyField.client.tsx:32-41` (the empty `catch`), `:42` and `:49-52`.
- **What is wrong:** when `navigator.clipboard.writeText` rejects (permission denied, non-secure origin,
  document not focused) nothing is shown or announced; the agent pastes whatever was on the clipboard before
  into the official form. Also, after a copy the button shows "Copied" while `aria-label` is still "Copy
  Passport number", so the visible label is no longer part of the name (WCAG 2.5.3), and when `label` is not
  a string every button in the panel is named just "Copy".
- **Reproduce:** replace `navigator.clipboard.writeText` with a rejecting function and click: button text and
  the status region stay unchanged.
- **Fix:** add a `failedLabel` (default "Copy failed, select the text") shown in the button and the status
  region with `data-copied="error"`; drop `aria-label` and name the button with visible text plus a
  visually hidden label (`Copy <span class="dv-visually-hidden">Passport number</span>`); make `buttonLabel`
  required when `label` is not a string.

### S7. Traveler tap targets under 44px

- **Where and measured at 390 wide:**
  - done steps of the compact `Stepper`: the link is 28 x 28 (`components.css:273`, the label is clipped
    under 480px so only the dot is left);
  - `Faq` summary: 32px high (`components.css:567`);
  - header brand link: 26px high (`components.css:573`).
- **What is wrong:** the token notes set a 44px minimum (`--tap-min`) for traveler controls. The 32px and the
  28px come from the design itself, so this is also a note for design, but the stepper dot is the main way
  back in the apply flow on a phone.
- **Reproduce:** gallery at 390, sections "Stepper", "Avatar, PersonPick, Faq…", "SiteHeader / SiteFooter";
  read `getBoundingClientRect()` of the elements.
- **Fix:** `.dv-step a { min-width: var(--tap-min); min-height: var(--tap-min); align-content: center; }`
  (the dot stays 28px; adjust the connector line's `top` if the row grows), `.dv-faq > summary { min-height:
  var(--tap-min); display: flex; align-items: center; }`, `.dv-site-header__brand { display: inline-flex;
  align-items: center; min-height: var(--tap-min); }`.

### S8. `CopyField` value is a scroll area that the keyboard cannot reach (axe: `scrollable-region-focusable`, serious)

- **Where:** `components.css:613` (`.dv-copy__value { overflow-x: auto; white-space: nowrap; }`),
  `CopyField.client.tsx:46-48`.
- **What is wrong:** a long value (an address, an MRZ line) scrolls sideways but the element is not focusable,
  so a keyboard user cannot read the end of what is about to be pasted.
- **Reproduce:** axe on the gallery at 390 wide; or shrink the window on the CopyField section.
- **Fix:** let the value wrap (`overflow-wrap: anywhere; white-space: normal`) instead of scrolling; the copy
  still takes the exact string.

### S9. A light subtree on a dark device keeps `color-scheme: dark`

- **Where:** `theme.css:4-30` (the light block sets no `color-scheme`), `theme.css:59-88`, `components.css:17`.
- **What is wrong:** when the device prefers dark and `<html>` has no `data-theme`, the root gets
  `color-scheme: dark`. A `[data-theme="light"]` subtree (`PageShell theme="light"`,
  `BackofficeShell theme="light"`, both documented in the README) gets light tokens but inherits the dark
  scheme, so native parts (checkbox boxes, select popups, date pickers, scrollbars, autofill) render dark on
  a light surface.
- **Reproduce:** emulate `prefers-color-scheme: dark`, remove `data-theme` from `<html>` in the gallery, read
  `getComputedStyle(lightPane).colorScheme`: it is `dark`.
- **Fix:** add `color-scheme: light;` to the `:root, [data-theme="light"]` block (theme.css is already a
  documented deviation from the design file).

### S10. `BackofficeShell` claims to switch screen transitions off, but it does not

- **Where:** `Backoffice.tsx:52-55`; rule at `components.css:422-424` (`:root[data-product="backoffice"]…`);
  `@view-transition { navigation: auto; }` at `components.css:408`.
- **What is wrong:** the selector needs `data-product` on `<html>`; the component sets it on a `div`. Unless
  the back-office app also sets the attribute on `<html>`, every navigation in the back office cross-fades,
  which the design rules out ("used all day, so screens change instantly"). The design file has the same
  mismatch, so nobody will notice from the screens.
- **Fix:** correct the doc comment and add to the README, under "Use it in an app", that the back office's
  root layout must render `<html data-product="backoffice">`. Optionally add
  `:root:has(.dv-app[data-product="backoffice"])` variants of the three selectors to the additions.

### S11. Tests cannot see anything that needs a browser, and nothing exercises the two client components

- **Where:** `components.test.tsx`, `no-inline-styles.test.ts`.
- **Judgement:** the 142 tests are meaningful for what they cover: classes against the design, ARIA wiring
  (`aria-describedby`, `aria-current`, `aria-sort`, label/`for`), unique ids in the gallery, every `dv-` class
  having a rule, the bundle being unchanged, and the FeeSummary and money cases (these are the strongest). But
  they are all `react-dom/server` string checks. B1, S5, S6, S7, S8 and S9 are invisible to them, and
  `ModalDialog` / `CopyField` are only checked for their static markup (`components.test.tsx:369`, `:419`):
  `showModal`, focus return, the copy and its failure path are untested. The logical-property test checks
  names with a regular expression, which is fine. The inline-style test checks source text only (see B2).
- **Fix:** add one Playwright spec over `gallery/index.html` (Playwright and `@axe-core/playwright` are
  already installed for `apps/site`): axe with the gallery's own chrome excluded, hover on current chips,
  a 44px assertion on traveler controls at 390, and a small page for `ModalDialog` (opens modal, Escape and
  the close button fire `onClose`, focus returns to the opener) and `CopyField`. Remove `--passWithNoTests`
  from the `test` script (`package.json`) so an empty run fails.

---

## Nits

- **N1. Back-office shell under about 700px** (`components.css:336-339`): the 220px side navigation does not
  collapse, so at 390 the main column is about 110px wide and chips and the title are cut off. Fine at 1024
  and 768 (the table scrolls inside its region). The design covers 1440 only; record it as a known limit in
  the README or add a narrow fallback.
- **N2. `TextField` defaults `autoComplete="off"`** (`Form.tsx:198`). Right for passport fields (the design
  does it), wrong as a default for email, phone and name, where WCAG 1.3.5 expects a purpose. It is
  overridable; say so in the JSDoc, or default it only when `latin` is set.
- **N3. `ModalDialog`** (`Dialog.client.tsx:21-33`): verified in Chromium that it opens modal, keeps Tab
  inside, closes on Escape and on the header button, fires `onClose` and returns focus to the opener. Small
  points: first focus lands on the Close button, so document `autoFocus` on the first field for form dialogs;
  the page behind still scrolls (add `:root:has(dialog.dv-dialog:modal) { overflow: hidden; }`); with the
  default `open` and no `onClose` (a dialog route rendered from a server component) Escape closes it and
  leaves an empty route, so the JSDoc should say a route dialog needs a client wrapper that navigates back;
  the server render has no `open`, so without JavaScript the route shows nothing (use `Dialog open` +
  `closeHref` as the documented fallback).
- **N4. List keys from `String(label)`** (`SiteHeader.tsx:37, 54`, `SiteFooter.tsx:46`, `Backoffice.tsx:34`):
  a `ReactNode` label becomes `[object Object]`; two links with the same `href` and element labels collide.
  Use the index or add an optional `key` to `NavLink`.
- **N5. Block content inside `<p>`**: `Faq` (`Misc.tsx:90`), `EmptyState` (`EmptyState.tsx:25`) and `Notice`
  (`Notice.tsx:45, 48`) wrap `children` in a paragraph. A list or two paragraphs in an FAQ answer produces
  invalid nesting and a hydration warning. Render a `div` when the children are not plain text, or document
  "inline content only" on `Faq` and `EmptyState` as `Notice` already does.
- **N6. `Tr selected` sets `aria-selected` on a row of a plain table** (`Table.tsx:33-35`). The attribute is
  only meaningful in a grid; it comes from the design's CSS hook. Harmless today; consider `data-selected` plus
  a CSS alias if the table never becomes a grid.
- **N7. No uploading state for `UploadTile`** (UI-DESIGN.md gap 9). The apply flow will need one; agree the
  approach (`<progress>`) with the traveler squad before they improvise it.
- **N8. `formatMoney` builds two `Intl.NumberFormat` objects per call** (`money.ts:29, 50`). Cache by
  `locale|currency` if the queue ever formats hundreds of amounts.
- **N9. The bundle test reads `docs/design-source/` by relative path** (`no-inline-styles.test.ts:77`), so the
  package's tests fail if the docs move. Acceptable; note it in the README.
- **N10. Gallery at phone width**: the two theme panes stay side by side, so the page is 515px wide in a
  390px viewport and each pane is about 165px. A single column under 900px would make the gallery usable for
  phone checks. Gallery only, not shipped.
- **N11. Both `nav` elements in `SiteHeader` share the name "Main"** (`SiteHeader.tsx:35, 52`). Only one is
  displayed at a time, so assistive technology sees one; no change needed unless the layout changes.

## Not verified

- Rendering with the real fonts (Rubik, Frank Ruhl Libre): the gallery uses system fonts, so line breaks in
  the screenshots are approximate.
- Right-to-left: the CSS was read for physical properties (none that matter outside the deliberate
  `.dv-input--latin` and the rotated select arrow), but no `dir="rtl"` render was screenshotted.
- Browsers other than Chromium, in particular `::backdrop` token inheritance and container queries on older Safari.
- `linkAs` inside a running Next.js app: checked by typecheck against `next/link` only, because neither app
  exists yet.
