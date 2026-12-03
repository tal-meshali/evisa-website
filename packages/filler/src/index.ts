/**
 * @evisa/filler: the library behind the back office's assist panel, and the safety schema for any future
 * automation. No I/O anywhere in `src`. Release 1 has no runner and no live target.
 *
 * SERVER ONLY: `buildAssistSheet` and `planFilingSheets` handle passport data. Call them from server
 * code, log every access (`access_log`), and never log their input or output.
 *
 *   buildAssistSheet(config, filingData, opts?)  the official form in portal order, values transformed
 *   planFilingSheets(config, order)              split an order's travelers into filings
 *   applyTransform(name, value, map?)            one named transform
 *   parseTarget(input) / Target                  target schema (Zod)
 *   assertNoForbiddenAutomation(target)          static guard
 *   listTargets() / getMockTarget(code)          the localhost mock targets (entry point @evisa/filler/targets)
 *   checkTargetAgainstConfig / mappingFindings   target against config
 */
export * from './transforms';
export * from './page-layout';
export * from './assist-sheet';
export * from './plan';
export * from './loopback';
export * from './target-schema';
export * from './forbidden';
export * from './target-check';
// The mock targets are a separate entry point (@evisa/filler/targets).
