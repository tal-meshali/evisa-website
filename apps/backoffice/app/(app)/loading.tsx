import { t } from '@/messages/en';

/** Navigation skeleton: grey blocks of roughly the final size, never a spinner-only page. */
export default function Loading() {
  return (
    <div className="bo-stack bo-stack--lg" aria-busy="true">
      <p className="dv-visually-hidden" role="status">{t('common.loading')}</p>
      <span className="bo-skeleton bo-skeleton--title" />
      <div className="bo-tiles">{[0, 1, 2, 3].map((i) => <span key={i} className="bo-skeleton bo-skeleton--tile" />)}</div>
      {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => <span key={i} className="bo-skeleton bo-skeleton--row" />)}
    </div>
  );
}
