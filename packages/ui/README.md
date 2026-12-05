# @evisa/ui

The shared design system of the eVisa service: the design's CSS (tokens, `dv-` components, layout classes) and
typed React components built on it. Both Next.js apps import it: the traveler site (`apps/site`) and the agent
back office (`apps/backoffice`).

- Plain CSS with the design's own `dv-` class names and CSS variables. No Tailwind, no CSS-in-JS.
- No inline `style` attributes anywhere (a test enforces it), so a strict content security policy can be
  switched on without `'unsafe-inline'` for styles.
- Server-component friendly: only two files are client components (`ModalDialog`, `CopyField`).
- Logical properties throughout, so a Hebrew right-to-left layout mirrors without overrides.
- No build step: the package exports TypeScript source and CSS files directly.

## Use it in an app

```ts
// next.config.ts
export default { transpilePackages: ['@evisa/ui'] };
```

```tsx
// app/layout.tsx (root layout, server component)
import '@evisa/ui/styles/index.css';
import { Rubik, Frank_Ruhl_Libre } from 'next/font/google';

const sans = Rubik({ subsets: ['latin', 'hebrew'], weight: ['400', '500', '600'], variable: '--font-sans' });
const serif = Frank_Ruhl_Libre({ subsets: ['latin', 'hebrew'], weight: ['400', '500', '700'], variable: '--font-serif' });

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" dir="ltr" className={`${sans.variable} ${serif.variable}`}>
      <body>{children}</body>
    </html>
  );
}
```

```tsx
import { PageShell, SiteHeader, SiteFooter, Main, FeeSummary } from '@evisa/ui';
import Link from 'next/link';
// Components that render links take linkAs={Link} for client-side navigation.
```

### Fonts

The package does not link Google Fonts and makes no network request. The apps load **Rubik** (sans, weights
400/500/600) and **Frank Ruhl Libre** (serif, weights 400/500/700) with `next/font`, which self-hosts the files,
and expose them as the CSS variables `--font-sans` and `--font-serif` on `<html>` (the `variable` option above).
`theme.css` declares both variables inside `:where(:root)`, at zero specificity, so the class from `next/font`
always wins regardless of stylesheet order. If an app sets nothing, the stack falls back to system fonts.
`--font-mono` is a system mono stack and needs no loading.

### Themes

Light is the default. Dark applies when the device prefers dark and `<html>` has no `data-theme`, or when any
ancestor has `data-theme="dark"`. To pin one theme, set `data-theme="light"` or `"dark"` on `<html>`
(`PageShell` and `BackofficeShell` also take a `theme` prop for a subtree).

### Decorative images

The design places a faint photo behind the apply flow and a photo on each destination card (`/_blob/...` in the
design files). They are decorative and not shipped. The hooks are:

- `.dv-backdrop` (component `Backdrop`): set `--dv-backdrop-image` on it from the app's stylesheet.
- `.dv-gallery__media` (destination card): put a `next/image` inside, with `alt=""`.
- `.dv-upload__thumb`, `.dv-doc__thumb`: placeholders with an icon; a real preview is an `<img>` or a background
  set by the app.

### Content security policy

Nothing here needs `style-src 'unsafe-inline'` or inline scripts, and the components cannot be made to need
it: `style` is excluded from every component's props (a type error) and is also removed at runtime before
props reach the element, including props passed through `linkProps`. `src/no-style-prop.test.tsx` renders every
exported component with a `style` prop and fails if a `style` attribute comes out. Upload progress is a native
`<progress>` element, so no inline custom property is needed. The design's `.dv-reveal` still reads a stagger
index `--i` that the design set inline; set it from a stylesheet or with the CSSOM
(`element.style.setProperty` is allowed by CSP).

### Props

Components take explicit props plus the standard HTML attributes of their element (`id`, `data-*`, `aria-*`,
event handlers on client boundaries), all typed; a misspelt prop is a type error. Components that render a link
take `linkAs` (for example `next/link`) and `linkProps` for that link's own props (`prefetch`, `replace`, ...).

### Back office shell

`BackofficeShell` is for desktop. It is fine at 1024px and 768px (the table scrolls inside its own region).
Under about 700px the 220px side navigation does not collapse and the content column becomes too narrow to
use; this is a known limit, because the design covers 1440px only. The shell sets
`data-product="backoffice"` on its root, and the stylesheet switches view transitions off for a page that
contains it. Browsers without `:has()` need the same attribute on `<html>` for that.

## Styles

| File | Content |
|---|---|
| `src/styles/theme.css` | Colour tokens for light and dark, spacing, radius, motion, sizes, fonts. From `docs/design-source/dv-theme.css`. |
| `src/styles/components.css` | The design's `bundle.css`, unchanged, then an "Additions" part: classes the screens needed that the bundle lacked. |
| `src/styles/layout.css` | Page helpers from `dv-theme.css` plus 28 layout and utility classes that replace the design's inline styles, plus six site classes: `dv-prose`, `dv-dateparts`, `dv-country`, `dv-sticky`, `dv-only-wide` / `dv-only-narrow`, `dv-actions--stack`. |
| `src/styles/index.css` | The single entry: imports the three files in that order. |

The mapping from the design's inline styles to classes is in `docs/squads/traveler-frontend/UI-DESIGN.md`.

## Components

All exported from `@evisa/ui`. Text that a traveler or agent reads comes in through props; where a component
has built-in words (for example "Step 2 of 4", "Close", "Copy", status names) they are English defaults with a
prop to replace them from the app's messages module.

| Component | What it is |
|---|---|
| `Button`, `LinkButton` | `dv-btn`: `variant` primary / secondary / ghost / danger, `size` md / sm, `block`, `busy`, plus `tap`, `tight`, `ink`, `alignStart`. `LinkButton` takes `linkAs`. |
| `Field`, `Label`, `Input`, `Select`, `Textarea`, `Checkbox`, `FieldMessage`, `FieldsGrid`, `Fieldset`, `SearchInput` | Form parts with the design's markup. `FieldMessage` tone ok / error / hint. `Input` has `latin` (passport style) and `invalid`. |
| `FieldGroup`, `GroupLabel` | One question answered by several controls (date of birth as day / month / year): `role="group"` named by `GroupLabel`, with `dv-dateparts` for the three parts. |
| `TextField`, `SelectField`, `TextareaField` | Label + hint + control + message with ids and `aria-describedby` wired. |
| `InlineStatus` | The check or error text used inline ("Complete", "Matches scan"). |
| `Notice` | tone neutral / info / warning / success / danger, optional title, icon and action. |
| `Badge`, `StatusBadge` | `StatusBadge` takes the eight statuses: draft, paid, needs_fixes, filing, submitted, in_process, approved, rejected. Each has its own icon and label. `label` replaces one label; `labels` takes a whole status-to-text map, which is how the traveler site passes its own wording ("With the government" and so on). |
| `Stepper` | The four apply steps; done steps link back; compact "Step n of 4" form under 480px of its own width. |
| `Card` | Surface. `variant` raised (site) or flat (back office), `compact`, `floating`, `gap`, any element through `as`. |
| `FeeSummary` | Government fee and service fee as two required, differently typed props, plus an optional total. See below. |
| `FeeSummary` `footnote` | A slot under the list for the rate date or VAT line. |
| `UploadTile`, `FileButton` | Document tile. `state`: empty, checking, uploading, processing, done, error (the check failed, retake), failed (the upload failed, try again), requested (the agent asked for a new one). `progress` 0 to 100 gives a determinate native `<progress>`; without it the bar is indeterminate. `progressLabel` names it; busy states set `aria-busy` and announce their text. `FileButton` is the labelled file input. |
| `DefinitionList`, `KeyValueList` | Review rows and country facts; back-office field / value / check rows (with an optional second line). |
| `Table`, `THead`, `TBody`, `Tr`, `Th`, `Td`, `TableMuted`, `TableEmpty`, `Due`, `Chip`, `StatTile` | Queue primitives: labelled scroll region, sortable headers (link or button), deadline, filter chips (button with `pressed` or link with `current`), stat tiles. |
| `Tabs` | Section tabs as a nav of links with `aria-current="page"`. |
| `Dialog`, `DialogHeader`, `DialogBody`, `DialogFooter`, `ModalDialog` (client) | Native `<dialog>`; `wide` is 880px. `ModalDialog` opens it with `showModal()` (focus kept inside, Esc, `::backdrop`). |
| `Timeline` | Order progress and the activity log (`dense`). States done, current, upcoming, action, approved, rejected. |
| `Checklist`, `ChecklistItem` | Submission panel steps; `byHand` shows the "By hand" marker for steps only a person may do. |
| `CopyField` (client) | A value and a copy button for the assist panel. Announces "Copied"; if the clipboard refuses, shows and announces `failedLabel` and leaves the value selectable. `buttonLabel` is required when `label` is not a string. |
| `Icon` | The 25 inline SVGs of the design, plus `copy`. Always `aria-hidden`. |
| `SiteHeader`, `SiteHeaderMenu` (client), `SiteFooter` | Traveler chrome. The phone menu is a `<details>` that works without JavaScript; with it, the menu also closes on Escape (focus returns to the button), on a press outside and after a link is followed. The footer requires `notGovernmentNotice` and the `company` details (placeholders until decided). |
| `BackofficeShell`, `BackofficeNav`, `BackofficeHeader` | Back-office chrome: the design's side navigation, and the page header row (breadcrumb, title, status, meta, actions). |
| `EmptyState`, `Avatar`, `PersonPick`, `DocPreview`, `Faq`, `Data` | Smaller pieces. `Data` is mono and always left to right. |
| `PageShell`, `Main`, `Backdrop`, `Split`, `SplitMain`, `SplitAside`, `Narrow`, `Stack`, `Cluster`, `RowBetween`, `Actions` (`stack` for full-width stacked buttons on a phone), `Tiles`, `GridAuto`, `Heading`, `Text` | Thin wrappers over the layout classes, so pages rarely write class names by hand. |

Client components live in `*.client.tsx` files that start with `'use client'`. Everything else renders on the
server and uses no hooks.

### Money and FeeSummary

```ts
import { formatMoney } from '@evisa/ui';
formatMoney(77000, 'ILS'); // "₪770.00"
formatMoney(15400, 'USD'); // "$154.00"
```

`formatMoney(amountMinor, currency, { locale })` takes integer minor units and an ISO currency, and throws on a
float. It never divides: the integer becomes a decimal string that `Intl.NumberFormat` formats exactly.

```tsx
<FeeSummary
  governmentFee={{ kind: 'government_fee', amountMinor: 56000, currency: 'ILS',
                   note: 'Paid to the Moroccan government · 2 travelers',
                   original: { amountMinor: 15400, currency: 'USD' } }}
  serviceFee={{ kind: 'service_fee', amountMinor: 21000, currency: 'ILS', note: 'Checking and filing' }}
  total={{ amountMinor: 77000, currency: 'ILS' }}
/>
```

The two fees are separate required props with different `kind`s, so they cannot be merged or swapped. The ILS
amount comes first; the government's own-currency amount is a sub-line under it. The component adds nothing up:
all three numbers come from the server quote. It throws `FeeSummaryError` if an amount is negative or not a
whole number of minor units, a currency is not a three-letter code, the total is not the sum of the two lines,
or the charge currencies differ, so a wrong amount is never shown. Catch it in an error boundary.

## Gallery

```
pnpm --filter @evisa/ui gallery
```

writes `packages/ui/gallery/index.html`: every component in every state, light and dark side by side, followed
by three whole screens (Apply: Trip, Confirmation, back-office queue). It is one self-contained file (CSS
inlined, no scripts, no network); open it in a browser. Under 900px the two themes stack. It uses system fonts because fonts are the apps' job.

## Scripts

```
pnpm --filter @evisa/ui typecheck
pnpm --filter @evisa/ui test
pnpm --filter @evisa/ui gallery
pnpm --filter @evisa/ui test:gallery
```

`test:gallery` rebuilds the gallery and opens it in headless Chromium (Playwright must already be on the
machine; it is not a dependency of this package) at 1440px and 390px: axe finds no violations, no element has a
`style` attribute, nothing overflows sideways, tap targets are at least 44px, and the client parts work
(`ModalDialog` focus and Escape, `CopyField` success and failure, the header menu with and without JavaScript).
It is separate from `test` so the unit run stays fast.

One unit test compares `components.css` with `docs/design-source/bundle.css`, so it reads a path outside this
package; if the design source moves, update that test.

Tests (Vitest with `react-dom/server`, no browser): each component's classes, roles and ARIA wiring; `FeeSummary`
never renders a merged fee row; money formatter cases; a scan of `src/` that fails on any inline style; every
`dv-` class a component writes has a rule in the stylesheets; ids are unique and labels point at controls in the
rendered gallery.
