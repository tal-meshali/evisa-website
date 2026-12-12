import type { Metadata, Viewport } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { LiveCaptcha } from '@/components/LiveCaptcha';
import { browserRun } from '@/lib/browser-filing';
import { liveStateFor } from '@/lib/browser-filing/live';
import { isUuid } from '@/lib/mapping';
import { detailHref } from '@/lib/paths';
import { requireStaff } from '@/lib/session';
import { t } from '@/messages/en';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = { title: t('live.title') };
/** A phone page: device width at 1x, the picture fits it; pinch zoom stays allowed (no maximum scale). */
export const viewport: Viewport = { width: 'device-width', initialScale: 1 };

/**
 * Solve the CAPTCHA from a phone (Tal 2026-12-12): the live picture of the filing browser's CAPTCHA page, where
 * a tap on the picture clicks the same place in the filing browser. The link of the CAPTCHA push opens here.
 * Opening the stream takes the CAPTCHA when nobody holds it; the picture stops as soon as the run moves on.
 */
export default async function CaptchaFromPhone({ params }: { params: Promise<{ filingId: string }> }) {
  const { filingId } = await params;
  const s = await requireStaff(isUuid(filingId) ? `/filings/${filingId}/captcha` : '/applications');
  if (!isUuid(filingId)) notFound();
  const run = browserRun(filingId);
  const initial = await liveStateFor(s, filingId);
  return (
    <div className="bo-live" data-testid="live-captcha">
      <h1 className="bo-h2">{t('live.title')}</h1>
      {run ? (
        <p className="bo-p bo-small">
          <span className="dv-data">{t('live.order', { orderNo: run.orderNo })}</span>{' · '}
          <Link href={detailHref(run.orderNo, run.applicationId, 'submission')}>{t('live.back')}</Link>
        </p>
      ) : null}
      <p className="bo-p bo-small">{t('live.intro')}</p>
      <LiveCaptcha filingId={filingId} initial={initial} />
    </div>
  );
}
