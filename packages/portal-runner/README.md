# @evisa/portal-runner

Files an order on a government portal in a **visible browser**. The runner fills every page and submits;
a person does only the **CAPTCHA** and the **government payment**, in that same browser (Tal, 2026-12-03).
Today: Morocco eVisa. The back office starts it on its own as soon as a filing is ready (Tal 2026-12-05: the
customer paid and the checks passed), once per filing; the queue shows "CAPTCHA waiting", the worker takes it,
and after the CAPTCHA the next screen is the payment page (`apps/backoffice/lib/browser-filing`).

```ts
import { maMockDriver, maLiveDriver, runFiling } from '@evisa/portal-runner';

const result = await runFiling(input, { event, mailbox }, { driver: maMockDriver('http://127.0.0.1:8212/'), allowSubmit: true });
// result.status: 'paid' | 'awaitingPayment' | 'handedOver' | 'stopped'
```

## What a person does, what the runner does

| Step | Who |
|---|---|
| Eligibility check, email (the agency mailbox), personal and passport details, trip, family members, uploads | runner |
| Portal terms, travel conditions (sworn statements), declaration, final submit | runner, **only with the traveler's checkout consent** (`submitToGovernment` edition 2); without it the run stops with `noConsent` |
| Emailed link and one-time code (when the portal asks for one) | runner, from the agency mailbox (the `mailbox` hook), **only with the `agencyMailbox` consent**; links are opened only on the portal's own host |
| CAPTCHA | **person**. The runner shows a yellow banner and waits; it never reads, solves or relays a CAPTCHA |
| Government payment | **person**, on the portal's payment page. The runner never touches card fields |

## Form-change detection

Every page is checked before anything is typed on it: each field, list, box and button the driver needs must be
there exactly once (visible), each option it will pick must be offered, and the number of sworn statements must be
what the driver knows. Each value is read back after it is set. Then the driver waits for the page it expects next.

Anything else stops the run **on that page** (`stopped`, reason `formChanged`, with what was missing). Nothing
after it is done; the browser stays open with a red banner, and a person carries on with the assist sheet. A
portal error message (a value the portal refuses) is handed to the person, and the run goes on once they fix it.
Other stops: `offPortal` (the browser left the portal's hosts), `noConsent`, `submitDisabled` (dry run),
`timeout` (nobody did the CAPTCHA, no email came, the emailed link or the session expired), `portalRefused` and
`portalUnavailable` (the portal's own message, quoted), `closed`.

## Drivers

| Driver | Target | State |
|---|---|---|
| `maMockDriver(url)` | the local mock (`/mnt/project-files/morocco-evisa-mock`), 127.0.0.1 only | **Whole flow**, submit included. Every request outside loopback is blocked. Fake data only (ZZ passports, `.test` emails) |
| `maLiveDriver()` | https://www.acces-maroc.ma | **From the home page to the file page, everyone in the filing saved; never validates.** Needs `allowLive: true` and refuses test data. See below |

### The live Morocco driver

One filing is one request on the portal, with a row per traveler (at most 10, the portal's own limit). The run fills
and saves the lead, then adds each family member with "Add beneficiary", and ends on the file page before the final
validation: `submitDisabled` with `allowSubmit: false`, else `handedOver` at `review`. A person validates and pays.
It never clicks "Enter" (validation), "To Delete", "Cancel" or the buttons of the different-email dialog.

| What | Known from |
|---|---|
| The lead's pages, from the home page to the file page; resuming through the tracking page | seen live (2026-11-27, 2026-12-12, 2026-12-25) |
| Family members' pages, signing in from the link without a code, an expired link, the different-email dialog | the portal's public script only (read 2026-12-25), **not seen live**. Watch the first real family filing |

- **Checked before anything is typed**, for every traveler: list codes (Israel only), telephone country, the portal's
  patterns for names, place of birth and passport number, both files, at most 10 travelers, no passport number twice.
- A family member without a mobile number gets the lead's; the result's detail says for whom. The agency mailbox is
  everyone's email. No occupation (or one the list does not have): Employee from 18 on the arrival date, else Unemployed.
- After each Save the file page must show one row for that traveler (family name and passport number) and every other
  row unchanged.
- **When a family member fails** the travelers saved before stay on the portal. The stop's detail says who is saved
  (with their numbers) and who is left, by position, never by name or passport number.
- **Session expiry** (about 15 minutes): the run resumes through the tracking page and goes on with the first traveler
  it has not saved. Rows are found by number or passport number; one empty row (a traveler whose session ended early)
  is adopted; a row that is not ours stops the run. At most two resumes without a newly saved traveler.
- `resumeInput(input, 'ISR-26-NNNNNN')` starts from a saved request, for a family too. The file page does not say
  whether an earlier run finished a traveler, so every row is reopened and saved again (files already there are kept).
- The different-email dialog (the passport has a request under another address) stops the run as `portalRefused`:
  going on can cost a new payment, so a person decides.

## Safety

- A live driver needs `allowLive` (the back office sets it only for `BO_BROWSER_FILING=live` in production or with
  `BO_BROWSER_FILING_LIVE_OK=1`), and refuses fake-looking data (ZZ passports, `.test`/`example` mailboxes, TESTER).
- `allowSubmit: false` stops on the review page (`submitDisabled`): a dry run.
- Never use a real application to develop: test on the mock.
- Screenshots are off unless `screenshotDir` is set; they show passport data.
- `launchArgs` with a debugging port is refused on a live driver (the back office passes one only on the mock, for its e2e test).

## Tests

```bash
pnpm --filter @evisa/portal-runner test
```

- `test/ma-mock.test.ts` (needs `python3` and the mock; skips otherwise; `EVISA_MOCKS_DIR` to point elsewhere): a
  family of two end to end through payment, a dry run, a renamed field, a missing option, a new sworn statement,
  no consent, nobody paying in time, and no request leaving loopback. A test stand-in plays the person (CAPTCHA,
  test card) against the mock only.
- `test/ma-live.test.ts`: the live guards, and the live driver against `test/live-fixture.html` served in place of
  the portal by route interception (no request reaches the real portal): the lead's pages, hand-offs, stops, session
  expiry, and families (every value per traveler, a failing member, expiry before and after a row exists, a half-saved
  request, the buttons that are never clicked). The fixture's header says which parts were seen live.

Browser: `EVISA_RUNNER_CHROMIUM`, else the newest Chromium under `PLAYWRIGHT_BROWSERS_PATH`, else Playwright's own.
