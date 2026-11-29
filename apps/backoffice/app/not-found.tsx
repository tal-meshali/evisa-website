import Link from 'next/link';
import { AuthCard } from '@/components/AuthCard';
import { t } from '@/messages/en';

export default function RootNotFound() {
  return (
    <AuthCard title={t('error.notFound.title')}>
      <p className="bo-p">{t('error.notFound.body')}</p>
      <p className="bo-p"><Link href="/applications">{t('error.route.toQueue')}</Link></p>
    </AuthCard>
  );
}
