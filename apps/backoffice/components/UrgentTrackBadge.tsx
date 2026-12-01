import { Badge } from '@evisa/ui';
import type { GovernmentProcessing } from '@evisa/countries/schema';
import { t, tn } from '@/messages/en';

/** "about 24 working hours" text for the government's stated time. */
export function governmentTimeText(stated: Pick<GovernmentProcessing, 'amount' | 'unit'>): string {
  return t('urgent.stated', { time: tn(`gov.time.${stated.unit}`, stated.amount) });
}

/**
 * "Urgent track" (Tal: urgent = the visa is filed on the government's urgent / express track). On the queue
 * row, the application header and the filing. The product to file is the urgent-track product. Next to it,
 * the government's stated processing time for that product, when an official source states one (Tal
 * 2026-12-01): the government's statement, never our promise. Our own filing deadline is the "File by" column.
 */
export function UrgentTrackBadge({ stated = null }: { stated?: Pick<GovernmentProcessing, 'amount' | 'unit'> | null }) {
  return (
    <>
      <Badge icon="clock" data-testid="urgent-track-badge">
        {t('urgent.badge')}
      </Badge>
      {stated ? (
        <>
          {' '}
          <span className="bo-small bo-muted" data-testid="urgent-track-stated" title={t('urgent.stated.title')}>
            {governmentTimeText(stated)}
          </span>
        </>
      ) : null}
    </>
  );
}
