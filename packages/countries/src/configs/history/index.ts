/**
 * Superseded config versions. Orders keep the version they were paid under, so an old version is never
 * deleted: `getCountryVersion(code, version)` serves it from here.
 *
 * To bump a country (say LK from v1 to v2):
 *  1. Copy `configs/lk.ts` to `configs/history/lk.v1.ts`, rename its export to `lkV1`, fix its relative
 *     imports (`../../shared-fields` ...), and add `lkV1` to `HISTORY` below.
 *  2. Edit `configs/lk.ts` and set `version: 2`.
 *  3. Run `pnpm --filter @evisa/countries publish-hashes`.
 *
 * The hash guard covers every file here. If a later change to a shared module (shared fields, service
 * declarations, common content) would alter an old version, the guard fails: write the old value out in
 * full inside the history file so that it stays as it was published.
 *
 * LK v1 and VN v1: superseded on 2026-11-30 when the COVID-19 and religion questions were marked
 * `specialCategory` (Tal's decision: collect them with explicit, recorded consent).
 * LK v2 and MA v1: superseded on 2026-12-01 (pricing: government urgent track on MA, government child band
 * on LK).
 * LK v3, MA v2 and VN v2: superseded on 2026-12-01 (pricing round 3: the government's stated processing time on
 * each product, child prices researched on official pages, `childPricing` recorded per government fee).
 * LK v4, MA v3 and VN v3: superseded on 2026-12-03 (traveler-facing copy reworded so the site reads as an
 * independent service: summaries, FAQs and hints no longer describe what the government requires or does).
 * LK v5, MA v4 and VN v4: superseded on 2026-12-03 (Tal: the traveler's consent covers the portal's terms,
 * declarations, review and final submit, and reading the agency mailbox; edition 2 of `submitToGovernment` and
 * `agencyMailbox`). History files use `serviceDeclarationsV1`, the wording they were published with.
 * MA v5: superseded on 2026-12-12 (the live portal refused a passport valid less than 90 days past the trip; v6
 * requires more than 90 days after exit).
 * MA v6: superseded on 2026-12-25 (the portal takes at most 10 travelers in one request: v7 sets `maxGroup: 10`).
 * MA v7: superseded on 2026-12-26 (Tal: stop asking for the passport issuing authority and the home address, which
 * the Morocco portal does not ask for).
 * LK v6 and VN v5: superseded on 2026-12-26 (Tal: ask only what each visa application requires, in every country, and
 * never ask the occupation).
 */
import type { CountryConfigInput } from '../../types';
import { lkV1 } from './lk.v1';
import { lkV2 } from './lk.v2';
import { maV1 } from './ma.v1';
import { lkV3 } from './lk.v3';
import { maV2 } from './ma.v2';
import { vnV1 } from './vn.v1';
import { vnV2 } from './vn.v2';
import { lkV4 } from './lk.v4';
import { maV3 } from './ma.v3';
import { vnV3 } from './vn.v3';
import { lkV5 } from './lk.v5';
import { maV4 } from './ma.v4';
import { vnV4 } from './vn.v4';
import { maV5 } from './ma.v5';
import { maV6 } from './ma.v6';
import { maV7 } from './ma.v7';
import { lkV6 } from './lk.v6';
import { vnV5 } from './vn.v5';

export const HISTORY: readonly CountryConfigInput[] = [lkV1, lkV2, lkV3, maV1, maV2, vnV1, vnV2, lkV4, maV3, vnV3, lkV5, maV4, vnV4, maV5, maV6, maV7, lkV6, vnV5];
