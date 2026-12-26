/**
 * The government's stated processing time (Tal 2026-12-01), always worded as the government's statement and
 * never as our promise, and without naming the government (2026-12-03): "Published processing time: about 24
 * working hours on the urgent track. Actual times can be longer." Read from `Product.governmentProcessing` in the country config (official source and
 * date recorded there). Absent = no official source states one, and nothing is said.
 */
import type { GovernmentProcessing } from '@evisa/countries/schema';
import type { Messages } from '@/messages';

type Stated = Pick<GovernmentProcessing, 'amount' | 'unit'> | null | undefined;
type ProductLike = { code: string; track?: 'standard' | 'urgent' | undefined; urgentProduct?: string | undefined; governmentProcessing?: Stated };

const UNIT = { hours: 'time.hours', workingHours: 'time.workingHours', days: 'time.days', workingDays: 'time.workingDays' } as const;

/** "24 working hours", "3 working days". */
export function governmentTime({ plural }: Messages, stated: NonNullable<Stated>): string {
  return plural(UNIT[stated.unit], stated.amount);
}

/** One track's statement, or null when the government states no time for it. */
export function governmentTimeStatement(m: Messages, adjective: string, stated: Stated, track: 'standard' | 'urgent' | 'only'): string | null {
  if (!stated) return null;
  const key = track === 'urgent' ? 'gov.time.urgent' : track === 'standard' ? 'gov.time.standard' : 'gov.time.only';
  return m.t(key, { adjective, time: governmentTime(m, stated) });
}

/** The statement for a standard product and, where the government has one, its urgent track (country page). */
export function productTimeStatement(m: Messages, adjective: string, products: readonly ProductLike[], code: string): string | null {
  const base = products.find((p) => p.code === code);
  if (!base) return null;
  const urgent = base.urgentProduct ? products.find((p) => p.code === base.urgentProduct) : undefined;
  const std = base.governmentProcessing;
  const urg = urgent?.governmentProcessing;
  if (std && urg) return m.t('gov.time.both', { adjective, standard: governmentTime(m, std), urgent: governmentTime(m, urg) });
  if (urgent) return governmentTimeStatement(m, adjective, std, 'standard') ?? governmentTimeStatement(m, adjective, urg, 'urgent');
  return governmentTimeStatement(m, adjective, std, 'only');
}
