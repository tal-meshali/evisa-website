/**
 * The rule names the country configs use, with their parameters. `@evisa/core` (`src/rules.ts`, `RULES`)
 * implements them; this package cannot import core (dependency direction), so the names are listed here
 * and a test fails if a config uses a name that is not in this list. Add a name here only after core
 * implements it.
 *
 * Not field rules, because core checks them from `timing` and the order's own dates: the apply window,
 * the passport validity rule, and whether the nationality is served by the product. Field types
 * (`email`, `phone`, `date`, `country`, `select`, `latinText`) are also checked by core without a rule.
 */
export const KNOWN_RULES = {
  /** ASCII printable characters only (no Hebrew, no accented letters). */
  latinOnly: 'no params',
  /** Latin letters, space, hyphen, apostrophe and full stop; starts with a letter. As printed in a passport. */
  latinName: 'no params',
  maxLength: '{ max }',
  /** 6 to 9 letters or digits. */
  passportNumber: 'no params',
  /** Date is today or earlier (Asia/Jerusalem). */
  notFuture: 'no params',
  /** Date is today or later (Asia/Jerusalem). */
  notPast: 'no params',
  /** Date is strictly after the other field's date. */
  afterField: '{ field }',
  /** Date is the same day as or after the other field's date. */
  notBeforeField: '{ field }',
  /** Date is at most `days` days after the order's arrival date (`on: "arrival"`), exit date or today. */
  maxDaysAfter: '{ days, on? }',
  /** Value (as text) is one of `values`. `{ values: [false] }` on a boolean means: only "No" can be filed. */
  oneOf: '{ values }',
  min: '{ min }',
} as const;

export type KnownRuleName = keyof typeof KNOWN_RULES;
