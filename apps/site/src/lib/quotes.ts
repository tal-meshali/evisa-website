/** Fee views for pages. Marketing pages use core's pure quote; order pages use the service layer's quote. */
import 'server-only';
import { quoteOrder as pureQuote, type FxRate } from '@evisa/core';
import type { OfferedCountry } from '@evisa/countries';
import { feeView, type FeeView } from './fees';
import { fxRates } from './fx';

const loggedFailures = new Set<string>();

/** N adult travelers with the launch passport, for the home, country and pricing pages. Null when no rate is available. */
export function marketingFees(config: OfferedCountry, productCode: string, travelers: number, arrivalDate?: string | null): FeeView | null {
  const fx: FxRate[] = fxRates();
  try {
    const quote = pureQuote(config, {
      productCode,
      travelers: Array.from({ length: travelers }, (_, i) => ({ ref: `t${i + 1}`, nationality: 'ISR' })),
      arrivalDate: arrivalDate ?? null,
      fx,
    });
    return feeView({ lines: quote.lines, fx: quote.fx, adjective: config.content.adjective.en, travelers });
  } catch (error) {
    // Expected while no exchange rates are configured (e.g. during `next build`): logged once per country (review N12).
    if (!loggedFailures.has(config.code)) {
      loggedFailures.add(config.code);
      if (process.env.NEXT_PHASE !== 'phase-production-build') console.warn('marketing quote failed', config.code, error instanceof Error ? error.name : 'error');
    }
    return null;
  }
}
