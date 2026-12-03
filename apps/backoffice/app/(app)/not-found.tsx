import Link from 'next/link';
import { t } from '@/messages/en';

export default function NotFound() {
  return (
    <div className="bo-stack">
      <h1 className="dv-app__title">{t('error.notFound.title')}</h1>
      <p className="bo-p">{t('error.notFound.body')}</p>
      <p className="bo-p"><Link className="dv-btn dv-btn--secondary" href="/applications">{t('error.route.toQueue')}</Link></p>
    </div>
  );
}
