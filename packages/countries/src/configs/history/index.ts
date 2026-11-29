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
 * Empty today: no country has been bumped (no order exists yet).
 */
import type { CountryConfigInput } from '../../types';

export const HISTORY: readonly CountryConfigInput[] = [];
