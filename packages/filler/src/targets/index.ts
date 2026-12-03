/**
 * The registered targets, exported as `@evisa/filler/targets` (not from the package root, so the back
 * office's bundle does not carry them). Mock targets for 127.0.0.1 / localhost ONLY: this package has no
 * live target, and `targets.test.ts` fails if a registered target names any other host.
 * Every target is parsed against the schema, checked against its country config and passed through the
 * static guard when this module loads.
 */
import { getOffered } from '@evisa/countries';
import { assertNoForbiddenAutomation } from '../forbidden';
import { checkTargetAgainstConfig } from '../target-check';
import { parseTarget, type Target } from '../target-schema';
import { lkMock } from './lk-mock';
import { maMock } from './ma-mock';
import { vnMock } from './vn-mock';

function load(input: unknown): Target {
  const target = parseTarget(input);
  const issues = checkTargetAgainstConfig(target, getOffered(target.country));
  if (issues.length) throw new Error(`Target "${target.id}" does not agree with its config:\n  ${issues.join('\n  ')}`);
  assertNoForbiddenAutomation(target);
  return target;
}

const TARGETS: readonly Target[] = [load(lkMock), load(maMock), load(vnMock)];

export function listTargets(): readonly Target[] {
  return TARGETS;
}

/** The mock target of a country (`LK`, `MA`, `VN`), or undefined. */
export function getMockTarget(country: string): Target | undefined {
  return TARGETS.find((t) => t.country === country.toUpperCase() && t.environment === 'mock');
}
