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
| Emailed link and one-time code | runner, from the agency mailbox (the `mailbox` hook), **only with the `agencyMailbox` consent**; links are opened only on the portal's own host |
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
`timeout` (nobody did the CAPTCHA, or no email came), `closed`.

## Drivers

| Driver | Target | State |
|---|---|---|
| `maMockDriver(url)` | the local mock (`/mnt/project-files/morocco-evisa-mock`), 127.0.0.1 only | **Whole flow**, submit included. Every request outside loopback is blocked. Fake data only (ZZ passports, `.test` emails) |
| `maLiveDriver()` | https://www.acces-maroc.ma | Pages confirmed during Tal's own application (2026-11-27, ISR-26-017644): eligibility lists, email + General Terms, one-time code, eligibility step, the 7 travel conditions, personal and passport details, trip dates. **Hands over at "Further information"**: family members, the Express choice, attachments, review and validation have not been seen on the live portal yet, so the driver does not guess them. The cookie banner, the "Apply" dialog, the profession list (when the answer is not an exact entry) and the phone flag list are clicks the person is asked to make. Needs `allowLive: true` and refuses test data. |

To confirm the rest of the live form, watch one supervised real filing, note the pages after "Further
information", add them to `src/morocco/live.ts` with their checks, and extend `test/live-fixture.html`.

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
  the portal by route interception (no request reaches the real portal): confirmed pages, hand-offs, and stops
  for a missing nationality option, an added travel condition and a link to another host.

Browser: `EVISA_RUNNER_CHROMIUM`, else the newest Chromium under `PLAYWRIGHT_BROWSERS_PATH`, else Playwright's own.
