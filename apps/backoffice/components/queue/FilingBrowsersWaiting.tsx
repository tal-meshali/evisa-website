import Link from 'next/link';
import { Notice } from '@evisa/ui';
import { browserFilingMode, runsWaiting } from '@/lib/browser-filing';
import { detailHref } from '@/lib/paths';
import { t } from '@/messages/en';

/**
 * Top of the queue (Tal 2026-12-05): filing browsers that wait for a person. A CAPTCHA first (the run fills
 * the rest after it), then the portal's payment page. Shows nothing when automatic filing is off or nothing waits.
 */
export function FilingBrowsersWaiting() {
  if (browserFilingMode() === 'off') return null;
  const waiting = runsWaiting();
  if (!waiting.length) return null;
  return (
    <Notice tone="warning" role="status" data-testid="browsers-waiting">
      <strong>{t('browser.queue.title')}</strong>
      {/* The notice's body is a paragraph: one line per run. */}
        {waiting.map((r) => {
          const kind = r.status === 'awaitingPayment' || r.waitingFor?.kind === 'payment' ? 'payment' : 'captcha';
          return (
            <span key={r.filingId} data-testid="browser-waiting-row" data-order={r.orderNo} data-kind={kind}>
              <br />
              <span className="dv-data">{r.orderNo}</span> · {t(kind === 'payment' ? 'browser.queue.payment' : 'browser.queue.captcha')}{' '}
              <Link href={detailHref(r.orderNo, r.applicationId, 'submission')} data-testid="browser-waiting-open">{t('browser.queue.open')}</Link>
              {kind === 'captcha' && r.status === 'running' ? <>{' · '}<Link href={`/filings/${r.filingId}/captcha`} data-testid="browser-waiting-phone">{t('browser.phone')}</Link></> : null}
            </span>
          );
        })}
    </Notice>
  );
}
