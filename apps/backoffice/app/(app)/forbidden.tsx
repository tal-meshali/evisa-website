import Link from 'next/link';
import { t } from '@/messages/en';

export default function Forbidden() {
  return (
    <div className="bo-stack" data-testid="forbidden">
      <h1 className="dv-app__title">{t('error.forbidden.title')}</h1>
      <p className="bo-p">{t('error.forbidden.body')}</p>
      <p className="bo-p"><Link className="dv-btn dv-btn--secondary" href="/applications">{t('error.forbidden.back')}</Link></p>
    </div>
  );
}
