/** Fee views for pages. Marketing pages use core's pure quote; order pages use the service layer's quote. */
import 'server-only';
import { cache } from 'react';
import { quoteOrder as pureQuote, SYSTEM_ACTOR, type FxRate, type ServiceRule } from '@evisa/core';
import type { OfferedCountry } from '@evisa/countries';
import { attempt, getServicePricing } from '@evisa/db';
import { db } from './data';
import { feeView, type FeeView } from './fees';
import { fxRates } from './fx';
import { getMessages } from '@/messages/server';

const loggedFailures = new Set<string>();

/**
 * The active service-fee rule of a country (set by an admin in the back office; the config's sample fee
 * until then). Read once per request. Null when the database cannot be read: prices are then unavailable.
 */
export const activeServiceRule = cache(async (code: string): Promise<{ rule: ServiceRule; urgentOffered: boolean } | null> => {
  const r = await attempt(() => getServicePricing(db(), SYSTEM_ACTOR('site-prices'), { countryCodes: [code] }));
  if (!r.ok || !r.value[0]) return null;
  return { rule: r.value[0].rule, urgentOffered: r.value[0].urgentOffered };
});

/** N adult travelers with the launch passport, for the home, country and pricing pages. Null when no rate or rule is available. */
export async function marketingFees(config: OfferedCountry, productCode: string, travelers: number, arrivalDate?: string | null, urgent?: boolean): Promise<FeeView | null> {
  const m = await getMessages();
  const fx: FxRate[] = fxRates();
  const active = await activeServiceRule(config.code).catch(() => null);
  if (!active) return null;
  try {
    const quote = pureQuote(config, {
      productCode,
      travelers: Array.from({ length: travelers }, (_, i) => ({ ref: `t${i + 1}`, nationality: 'ISR' })),
      arrivalDate: arrivalDate ?? null,
      fx,
      serviceRule: active.rule,
      urgent,
    });
    return feeView(m, { lines: quote.lines, fx: quote.fx, adjective: m.loc(config.content.adjective), travelers, placeholder: quote.servicePlaceholder, urgentTrack: quote.government.track === 'urgent' });
  } catch (error) {
    // Expected while no exchange rates are configured (e.g. during `next build`): logged once per country (review N12).
    if (!loggedFailures.has(config.code)) {
      loggedFailures.add(config.code);
      if (process.env.NEXT_PHASE !== 'phase-production-build') console.warn('marketing quote failed', config.code, error instanceof Error ? error.name : 'error');
    }
    return null;
  }
}
