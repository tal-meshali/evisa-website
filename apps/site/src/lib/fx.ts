/**
 * The exchange-rate snapshot handed to quotes. The service layer never fetches rates; a real source is a
 * launch blocker (ASSUMPTIONS). Rates come from FX_RATES_JSON:
 *   [{"from":"USD","to":"ILS","rate":"3.70","source":"Bank of Israel","asOf":"2026-12-01"}]
 * Outside production, missing rates fall back to clearly fake development values. In production there is
 * no fallback: without rates, prices are shown as unavailable and nothing can be paid.
 */
import 'server-only';
import type { FxRate } from '@evisa/core';
import { IS_PRODUCTION } from './env';
import { todayInIsrael } from '@/messages';

export const FAKE_FX_SOURCE = 'FAKE development rate, not a real quote';
const FAKE_RATES: Record<string, string> = { USD: '3.70', EUR: '4.00', MAD: '0.37', INR: '0.044', TZS: '0.0014', LKR: '0.012', VND: '0.00015' };

export function parseFxRates(json: string | undefined): FxRate[] {
  if (!json) return [];
  try {
    const raw: unknown = JSON.parse(json);
    if (!Array.isArray(raw)) return [];
    return raw.filter(
      (r): r is FxRate =>
        typeof r === 'object' && r !== null && typeof r.from === 'string' && r.to === 'ILS' && typeof r.rate === 'string' && /^\d+(\.\d+)?$/.test(r.rate) && typeof r.source === 'string' && typeof r.asOf === 'string',
    );
  } catch {
    return [];
  }
}

export function fxRates(env: Record<string, string | undefined> = process.env, production = IS_PRODUCTION): FxRate[] {
  const configured = parseFxRates(env.FX_RATES_JSON);
  if (production) return configured;
  const asOf = todayInIsrael();
  const have = new Set(configured.map((r) => r.from));
  const fake = Object.entries(FAKE_RATES).filter(([from]) => !have.has(from)).map(([from, rate]): FxRate => ({ from, to: 'ILS', rate, source: FAKE_FX_SOURCE, asOf }));
  return [...configured, ...fake];
}
