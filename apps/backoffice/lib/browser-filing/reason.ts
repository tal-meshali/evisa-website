/**
 * A run's stop reason and detail → what staff read. The runner's detail quotes the portal's own words for
 * `portalRefused` and `portalUnavailable`, so those read as the portal's message, not as "the form changed".
 * Pure: unit-tested.
 */
import type { StopReason } from '@evisa/portal-runner';
import { t } from '../../messages/en';

export function stopReasonText(reason: StopReason | null, detail: string | null): string {
  const message = detail ?? '';
  switch (reason) {
    case 'portalRefused':
      return t('browser.reason.portalRefused', { message });
    case 'portalUnavailable':
      return t('browser.reason.portalUnavailable', { message });
    case 'formChanged':
    case 'offPortal':
    case 'noConsent':
    case 'submitDisabled':
    case 'timeout':
    case 'badInput':
    case 'closed':
      return [t(`browser.reason.${reason}`), detail].filter(Boolean).join(': ');
    case null:
      return message;
    default: {
      // A reason this back office does not know yet (a newer runner): the runner's own detail, never a blank.
      const unknown: never = reason;
      return [String(unknown), detail].filter(Boolean).join(': ');
    }
  }
}
