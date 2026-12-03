# @evisa/ui: design notes

Scope: `packages/ui` (the shared CSS and React components). Source of truth for the look: `docs/design-source/`.

## 1. What was taken from the design, and how

| Design file | Where it went | Changed? |
|---|---|---|
| `dv-theme.css`, colour and size tokens | `src/styles/theme.css` | Values unchanged. Added: dark tokens also apply under `prefers-color-scheme: dark` when `<html>` has no `data-theme` (plan: follow the phone setting, no toggle). Font variables moved into `:where(:root)` so `next/font` can override them. |
| `dv-theme.css`, helper classes (`dv-page`, `dv-wrap`, `dv-section`, `dv-display`, narrow helpers) | top of `src/styles/layout.css` | Unchanged. |
| `ds/discoveryvisas/components/bundle.css` | first part of `src/styles/components.css` | Byte for byte (a test compares it with the design file). |
| 18 screen files (`*.dc.html`) | React components and the classes below | Markup kept: same elements, classes, roles and ARIA attributes, except the items in section 4. |
| Google Fonts `<link>` in every screen | not used | Apps load Rubik and Frank Ruhl Libre with `next/font` (README). |
| `/_blob/...` images | not shipped | Decorative. Hooks: `.dv-backdrop` (`--dv-backdrop-image`), `.dv-gallery__media`. |

## 2. Inline style inventory

The 18 screens carry **507** `style=` attributes with **166** distinct values (counted with a script over
`docs/design-source/*.dc.html`). Per screen: Main 86, ApplyReview 64, BODetail 59, BODetailReady 58, Country 43,
ApplyTravelers 38, BOQueue 34, ApplyDocuments 26, MyTrips 23, ApplyTrip 19, Confirmation 14, SiteFooter 12,
SiteHeader 11, BORecordDecision 10, BORequestInfo 7, and 1 each in the three wrapper files.

They fall into a few families: the same card written out 30 times, flex columns and rows that differ only in
the gap, five heading looks, three text sizes with or without the muted colour, definition rows, and one-off
tweaks on design-system components (a 44px tap height on a small button, a 16px icon).

Every one of them is now a class. No component writes a `style` attribute, and
`src/no-inline-styles.test.ts` fails the build if one appears in `src/`.

## 3. Mapping: inline style to class

### 3.1 Layout and utility classes (`layout.css`)

28 class families (the brief asked for about 15 to 25; the gap scale and the four headings are counted as one
family each in that reading). Modifiers are listed with their base class.

| # | Class | Replaces this inline style (uses in the design) | Component |
|---|---|---|---|
| 1 | `dv-shell` | `min-height: 100%` on the page root (10). Also makes the footer sit at the bottom. | `PageShell` |
| 2 | `dv-main`, `--top-lg` | `display:flex; flex-direction:column; gap:var(--space-8); padding-block:var(--space-8) var(--space-16)` (5); top padding `--space-10` on Confirmation (1) | `Main` |
| 3 | `dv-backdrop` | wrapper `position:relative; isolation:isolate; overflow:hidden` (4) and the `<img>` with `position:absolute; inset:0; opacity:.3; mask-image:...` (4). Now a `::before` that reads `--dv-backdrop-image`; no `<img>`. | `Backdrop` |
| 4 | `dv-band` | `background:var(--surface); border-block:1px solid var(--border)` (1) | none (class) |
| 5 | `dv-split`, `__main`, `__aside`, `__aside--first`, `--hero`, `--dense` | `display:flex; flex-wrap:wrap; gap:var(--space-8); align-items:flex-start` (5); main `flex:999 1 520px; min-width:0; ...gap:var(--space-6)` (5); aside `flex:1 1 320px; ...gap:var(--space-4)` (5); `order:-1; flex:1 1 280px` (1); home hero `gap:var(--space-10); align-items:center`, 480px / 360px (2 + 4); back office `gap:var(--space-5)`, 560px / 340px (6) | `Split`, `SplitMain`, `SplitAside` |
| 6 | `dv-narrow`, `--md`, `--lg` | `width:100%; max-width:var(--container-form); margin-inline:auto` (1); 720px (stepper, via `dv-stepper--page`); 880px on My trips (1) | `Narrow` |
| 7 | `dv-stack` | every `display:flex; flex-direction:column; gap:...` (about 45, gaps 1 to 8) | `Stack`, `Card` |
| 8 | `dv-cluster`, `--start` | `display:flex; flex-wrap:wrap; [align-items:center;] gap:...` (about 14) | `Cluster` |
| 9 | `dv-row-between`, `--baseline`, `--end`, `--wrap` | `display:flex; justify-content:space-between; align-items:center / baseline / flex-end; gap:...` (about 14) | `RowBetween` |
| 10 | `dv-actions` | `display:flex; justify-content:space-between; gap:var(--space-3); padding-top:var(--space-2)` (4) | `Actions` |
| 11 | `dv-tiles`, `--md` | wrapping rows of equal children: `flex:1 1 150px` stats (6), `1 1 240px` how-it-works (3), `1 1 260px` traveler cards (4), `1 1 220px` documents (4) | `Tiles` |
| 12 | `dv-grid-auto` | `display:grid; grid-template-columns:repeat(auto-fit, minmax(min(100%, 300px), 1fr)); gap:var(--space-4); align-items:start` (2) | `GridAuto` |
| 13 | `dv-gap-1` ... `dv-gap-10` | the `gap` value of 7 to 12 | `gap` prop |
| 14 | `dv-grow`, `dv-spacer`, `dv-basis-full` | `flex:1 1 160px` / `flex-grow:1; min-width:0` (5); empty `flex-grow:1` spacers (3); `flex-basis:100%` (1) | none (classes) |
| 15 | `dv-h1` | `margin:0; font-family:var(--font-serif); font-size:32px; line-height:38px; font-weight:500; letter-spacing:-0.01em` (7) | `Heading` |
| 16 | `dv-h2` | `margin:0; font-family:var(--font-serif); font-size:24px; line-height:30px; font-weight:500` (8) | `Heading` |
| 17 | `dv-h3` | `margin:0; font-size:18px; line-height:26px; font-weight:600` (25, with padding variants) | `Heading` |
| 18 | `dv-h4` | `margin:0; font-size:16px; line-height:24px; font-weight:600` (8, back office) | `Heading` |
| 19 | `dv-lead` | `margin:0; font-size:18px; line-height:28px; color:var(--ink-muted)` (3) | `Text size="lead"` |
| 20 | `dv-text` | `margin:0` on body paragraphs (about 8) | `Text` |
| 21 | `dv-text-sm` | `[margin:0;] font-size:14px; line-height:20px` (about 35, with or without muted) | `Text size="sm"` |
| 22 | `dv-text-xs` | `font-size:12px; line-height:16px` (16) | `Text size="xs"` |
| 23 | `dv-muted`, `dv-strong` | `color:var(--ink-muted)` (about 45 alone or combined); `color:var(--ink); font-weight:500` (1) | `Text muted` |
| 24 | `dv-measure` | `max-width:60ch` (5); the design also uses 44, 52, 56 and 64ch once or twice each, all folded into 60ch | `Text measure` |
| 25 | `dv-inline`, `--brand` | `display:flex / inline-flex; gap:var(--space-2); align-items:center` (4 "Saved" lines); with `color:var(--brand); font-weight:500` (5 "See requirements") | none (class) |
| 26 | `dv-list-plain`, `--stack`, `dv-list-rows`, `dv-list-bullets` | `margin:0; padding:0; list-style:none` (3); list rows `display:flex; flex-wrap:wrap; ...; border-top:1px solid var(--border)` (3); `padding-inline-start:var(--space-5); ...` (1) | none (classes) |
| 27 | `dv-deflist`, `__row` | `<dl style="margin:0; font-size:14px; line-height:20px">` (3), row `display:flex; justify-content:space-between; gap:var(--space-4); padding-block:var(--space-2); border-top:...` (9), `dt` muted (9), `dd` `margin:0; text-align:end` (9) | `DefinitionList` |
| 28 | `dv-facts`, `__item` | country facts: `display:flex; flex-wrap:wrap; gap:var(--space-4) var(--space-6)` (1), item `flex:1 1 140px; ...` (4), `dt` (4), `dd` (4) | `DefinitionList variant="facts"` |

Six more site classes, asked for by the traveler site designer (DESIGN.md §7.1). They replace no inline
style of the design source; they cover layouts the site screens need.

| Class | What it does | Component |
|---|---|---|
| `dv-prose` | Long text pages (refund policy, privacy): form-width measure, spacing between paragraphs, lists and headings, underlined links. | none (class) |
| `dv-dateparts` | Day / month / year in one row: 4.5em, flexible, 6em. Sits in the control row of `dv-fields`. | `FieldGroup` + class |
| `dv-country` | Country page grid: main column and a 320px aside. The aside is second in the DOM and spans both rows when wide; one column in DOM order at 700px of the page container or less. | none (class) |
| `dv-sticky` | Sticks 24px below the top while the page scrolls (the fee aside); static under the 700px threshold. | none (class) |
| `dv-only-wide`, `dv-only-narrow` | Shows an element only above or only at and below the 700px container threshold. | none (classes) |
| `dv-actions--stack` | Under the threshold the action row becomes full-width buttons with the last one (Continue) on top. | `Actions stack` |

### 3.2 Additions to the component stylesheet (`components.css`, "Additions" part)

Inline styles that adjusted a design-system component became modifiers of that component; repeated one-off
blocks became small components.

| Class | Replaces (uses) | Component |
|---|---|---|
| `dv-card--raised` | `background:var(--surface); border:1px solid var(--border); border-radius:var(--radius-lg); padding:var(--space-6); box-shadow:var(--shadow-sm)` (20, the traveler card). The back-office card (`padding:var(--space-5)`, no shadow, 8 uses) is the bundle's own `dv-card`. | `Card` |
| `dv-card--floating`, `--compact`, `--narrow`, `dv-card__title--inset` | `box-shadow:var(--shadow-md)` (1), `padding:var(--space-4)` (1), `max-width:760px` (2), `padding:var(--space-1) var(--space-3)` (1) | `Card` |
| `dv-icon--sm` | `width:16px; height:16px` (13) | `Icon size="sm"` |
| `dv-btn--tap` | `min-height:var(--tap-min)` (9) | `Button tap` |
| `dv-btn--tight` | `min-height:28px; padding-inline:var(--space-2)` (2) | `Button tight` |
| `dv-btn--ink`, `dv-btn--start` | `color:var(--ink)` (3), `justify-content:flex-start` (1) | `Button ink`, `alignStart` |
| `dv-fields--flush` | `margin-block-end:calc(var(--space-3) * -1)` (5, every `dv-fields`) | `FieldsGrid` (default) |
| `dv-fieldset`, `dv-legend` | `margin:0; padding:0; border:0` (2); legend `padding:0; margin-bottom:var(--space-4); font-size:18px; ...` (1) | `Fieldset` |
| `dv-check--sm` | `font-size:14px; line-height:20px; min-height:36px; padding-block:var(--space-1)` (2) | `Checkbox size="sm"` |
| `dv-hint--xs`, `dv-msg--xs`, `dv-msg--muted` | `font-size:12px; line-height:16px` on hints and messages (4); `color:var(--ink-muted)` on a message (6) | `FieldMessage`, `InlineStatus` |
| `dv-input-icon` | wrapper `position:relative; display:block` (2), icon `position:absolute; inset-inline-start:...; transform:translateY(-50%)` (2), input `padding-inline-start:var(--space-10 / 8)` (2) | `SearchInput` |
| `dv-notice--wrap`, `dv-notice__body` | `flex-wrap:wrap; align-items:center` (1), `flex:1 1 200px; min-width:0` / `flex-grow:1` (2) | `Notice` |
| `dv-notice--info` | new: the brief lists an info tone; the bundle has the `--info` tokens but no notice for them | `Notice tone="info"` |
| `dv-fees--sm` | `font-size:14px; line-height:20px` on the list (5) and `padding-block:var(--space-2)` on rows (10) | `FeeSummary size="sm"` |
| `dv-fees__amount`, `dd .dv-fees__sub` | new: amounts stay left to right in Hebrew; the original-currency sub-line under the ILS amount | `FeeSummary` |
| `dv-upload--compact` | `padding:var(--space-4)` (1), thumb `width:48px; height:60px` (1) | `UploadTile compact` |
| `dv-stepper--page` | `max-width:720px; width:100%; margin-inline:auto; --ink-muted:var(--ink)` (4) | `Stepper` (default) |
| `dv-timeline--dense` | `line-height:20px` on titles (10), `font-size:12px; line-height:16px` on meta (10) | `Timeline dense` |
| `dv-kv--plain`, `dv-kv__sub`, `dv-kv__check` | `grid-template-columns:96px 1fr` (8); `__sub` is new (second line under a value, asked for by the back office); `__check` is the third column, now a `dd` so the row is valid `dl` content | `KeyValueList` |
| `dv-fees-block`, `dv-fees__footnote` | new: wrapper and small muted line under the fee list (rate date, VAT), asked for by the traveler site | `FeeSummary footnote` |
| `dv-upload--busy`, `dv-upload__status`, `dv-upload--requested`, `dv-msg--action`, `progress.dv-progress` | new: the in-between and failed upload states; the progress bar is a native `<progress>` (determinate, or an indeterminate sweep that stops under reduced motion) | `UploadTile` |
| `dv-checklist__byhand` | `justify-self:start` on the "By hand" badge (2), link `font-size:12px; line-height:16px` (1) | `ChecklistItem byHand` |
| `dv-avatar`, `--brand`, `--success`, `--lg` | `display:grid; place-items:center; width:32px; height:32px; border-radius:var(--radius-full); background:...` (2 person, 3 numbers, 1 success mark at 48px) | `Avatar` |
| `dv-pick`, `--boxed` and parts | traveler link `display:flex; align-items:center; gap:var(--space-3); min-height:56px; ...` (2, current one with `background:var(--brand-soft)`); back-office card `flex:1 1 260px; ...; border:1px / 2px solid ...` (4); name and meta spans (10) | `PersonPick` |
| `dv-stat` and parts | tile `...padding:var(--space-3) var(--space-4); flex:1 1 150px` (6), label (6), value with `color:var(--danger / --warning / --ink)` (6) | `StatTile` |
| `dv-doc` and parts | document block `flex:1 1 220px; display:flex; ...` (4), thumb `width:96px; height:120px; ...` (4), body (4), title (4), actions (4) | `DocPreview` |
| `dv-faq` | `border-top:1px solid var(--border); padding-block:var(--space-3)` (3), summary (3), answer (3) | `Faq` |
| `dv-site-header` and parts | all 11 inline styles of `SiteHeader.dc.html` | `SiteHeader` |
| `dv-site-footer` and parts | all 12 inline styles of `SiteFooter.dc.html` | `SiteFooter` |
| `dv-app__header`, `--between`, `dv-app__meta`, `dv-app__search`, `dv-filter` | title rows `display:flex; flex-wrap:wrap; align-items:center; ...` (3), `flex:0 1 380px` (1), `flex:0 1 164px` (3) | `BackofficeHeader` |
| `.dv-app { min-height:100dvh }`, `dv-sidenav__end` | `min-height:900px` (3, a canvas size), `margin-bottom:0` (3) | `BackofficeShell`, `BackofficeNav` |
| `a.dv-chip`, `dv-chip[aria-current]`, `dv-tabs` | `text-decoration:none` on chip links (4); current-page chip style (asked for by the back office) | `Chip`, `Tabs` |
| `dialog.dv-dialog`, `::backdrop`, `dv-dialog--wide`, `dv-dialog__close` | replaces the design's `.dv-scrim` wrapper for a real modal; `--wide` is 880px (asked for by the back office) | `Dialog`, `ModalDialog` |
| `dv-copy`, `dv-empty` | new components, not on any screen. `dv-copy[data-copied="error"]` is the failed-copy look. | `CopyField`, `EmptyState` |

Not carried over, on purpose: `width:1440px` (3) and `position:relative; font-family:...` (2) on the wrapper
files, which only frame the design canvas; `--x: 0` (2), which has no effect.

## 4. Design gaps and decisions

Each line says what the design has, what was built, and whether someone needs to decide.

1. **Fees are in US dollars in every design screen; the contract charges in ILS.** `FeeSummary` shows ILS first
   and the government's own-currency amount as a muted sub-line under the ILS amount of the government row.
   That sub-line is not designed. In a 320px aside the label column gets narrow; keep `note` short. Needs a
   look from design.
2. **Tabs.** The design marks the Details / Activity chips with `role="tab"` and `aria-pressed`, which is not a
   valid combination and has no tab panels. Each tab is a page, so `Tabs` is a `<nav>` of links with
   `aria-current="page"`, styled like the pressed chip.
3. **Dialogs.** The design draws a `div role="dialog"` inside an absolutely positioned `.dv-scrim`. Built as a
   native `<dialog>`; `ModalDialog` opens it with `showModal()`, which gives focus containment, Esc and the
   `::backdrop`. The close control is a link (dialog as a route, as designed) or a `<form method="dialog">`
   button that works without JavaScript. `.dv-scrim` stays in the CSS, unused.
4. **Mobile menu.** The header has an "Open menu" button on narrow screens but no menu is designed. Built as a
   `<details>` with a small panel of the same links, which works without JavaScript. With JavaScript a small
   client part (`SiteHeaderMenu`) closes it on Escape (focus goes back to the button), on a press outside and
   after a link is followed. The panel's look still needs a design.
5. **Assist panel and `CopyField`.** No screen shows the assist panel. `CopyField` (label, value in mono,
   Copy button, "Copied" announced through a status region; when the clipboard refuses, a visible and announced
   failure text, with the value left selectable for a manual copy) is our own layout, following the `dv-kv` row. The
   `copy` icon is new, drawn to the same grid.
6. **Empty state.** The only designed empty state is the table's. `EmptyState` is our own (centred icon, title,
   text, action).
7. **Notice "info".** The bundle has neutral, action (warning), success and error. An info variant was added
   from the existing `--info` tokens.
8. **Back office header.** The design has a side navigation and no top header. `BackofficeNav` is that side
   navigation; `BackofficeHeader` is the page's title row (breadcrumb, `h1`, status, meta, actions).
9. **Upload states.** The design draws empty, done and error. Built as well, at the traveler site's request:
   checking, uploading, processing (a spinner or progress bar with announced text and `aria-busy`), failed
   (the upload itself failed: "Try again") and requested (the agent asked for a new file). None of these is
   designed. Progress is a native `<progress>` styled like the design's `.dv-progress`, so nothing reads an
   inline `--value`. The stagger index `--i` of `.dv-reveal` is still set by the app, from a stylesheet or
   the CSSOM. Needs a look from design.
10. **Destination gallery.** The home page gallery (`dv-gallery`) is styled by the bundle and needs scroll and
    search behaviour; it is a page-level client component for `apps/site`, not built here.
11. **Check column inside a `<dl>`.** In `dv-kv` rows the design puts a `<span>` next to `dt` and `dd`. It is
    now a second `dd` (`dv-kv__check`) with the same look, so the row is valid `dl` content.
12. **Line lengths.** The design uses 44, 52, 56, 60 and 64ch for different paragraphs. One `dv-measure` (60ch)
    replaces them, except the FAQ answer which keeps 64ch.
13. **Dark theme.** Follows the device unless `data-theme` is set on `<html>` (plan default). If dark is not
    wanted at launch, set `data-theme="light"` on `<html>` in the app; no CSS change needed.
14. **Numbers in right-to-left text.** Amounts are wrapped in `dv-fees__amount` (left to right, isolated) and
    `Data` forces left to right. The mask gradient of `.dv-backdrop` is physical (`to top right`) as designed
    and will not mirror in Hebrew.
15. **Stepper with one traveler-facing difference.** Finished steps are links only when an `href` is passed;
    the design always links them.
16. **Tap targets.** Three controls in the design are smaller than 44px: the done-step link of the compact
   stepper (32px), the FAQ question row (28px) and the header brand link. Their hit area is now at least 44px;
   the drawn size is unchanged (the stepper link grows with a negative margin, the others with padding), so
   FAQ rows are slightly taller than drawn.
17. **Traveler-facing status wording.** `StatusBadge` defaults to the back-office names. The traveler site
   passes its own words through `labels`; the words themselves live in the site's messages module.
