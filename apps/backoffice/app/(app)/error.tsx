'use client';

import Link from 'next/link';
import { Button } from '@evisa/ui';
import { t } from '@/messages/en';

/** Route error: heading, one sentence, two ways out and an incident id. Never the error text from the server. */
export default function RouteError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <div className="bo-stack">
      <h1 className="dv-app__title">{t('error.route.title')}</h1>
      <p className="bo-p" role="alert">{t('error.route.body', { incidentId: error.digest ?? 'unknown' })}</p>
      <div className="bo-row">
        <Button variant="primary" onClick={reset}>{t('common.tryAgain')}</Button>
        <Link className="dv-btn dv-btn--secondary" href="/applications">{t('error.route.toQueue')}</Link>
      </div>
    </div>
  );
}
