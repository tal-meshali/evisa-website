/**
 * The requirement result the country page and the Trip step show. It combines two facts: whether we serve
 * the passport, and core's apply window. Client-safe (pure; used by RequirementNotice in the browser).
 */
import { checkApplyWindow, isIsoDate } from '@evisa/core';
import type { PublicOfferedCountry } from '@evisa/countries/public';

export type Requirement =
  | { kind: 'not_served' }
  | { kind: 'needed' | 'too_early' | 'too_late'; applyBy: string; opensOn: string };

export function requirement(
  country: Pick<PublicOfferedCountry, 'timing' | 'products'>,
  input: { productCode?: string | null; passport: string; arrival: string; today: string },
): Requirement | null {
  const product = country.products.find((p) => p.code === input.productCode) ?? country.products[0];
  if (!product || !product.nationalities.includes(input.passport)) return { kind: 'not_served' };
  if (!isIsoDate(input.arrival)) return null;
  const window = checkApplyWindow(country.timing, input.arrival, input.today);
  const kind = window.state === 'open' ? 'needed' : window.state;
  return { kind, applyBy: window.lastSafeApplyDate, opensOn: window.earliestApplyDate };
}
