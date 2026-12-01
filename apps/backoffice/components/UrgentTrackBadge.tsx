import { Badge } from '@evisa/ui';
import { t } from '@/messages/en';

/**
 * "Urgent track" (Tal: urgent = the visa is filed on the government's urgent / express track). On the queue
 * row, the application header and the filing. The product to file is the urgent-track product.
 */
export function UrgentTrackBadge() {
  return (
    <Badge icon="clock" data-testid="urgent-track-badge">
      {t('urgent.badge')}
    </Badge>
  );
}
