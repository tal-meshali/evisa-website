import { Icon } from '@evisa/ui';
import { useMessages } from '#use-messages';

export interface SummaryItem {
  /** Id of the control (or tile) the link moves focus to. */
  targetId: string;
  label: string;
  message: string;
}

/**
 * The list of things to fix, shown above a form after Continue was refused (DESIGN 4.5). It is an alert and
 * takes focus (autoFocus on a tabindex=-1 block), and each item links to its control.
 */
export function ErrorSummary({ items, plainItems }: { items: SummaryItem[]; plainItems?: (string | { text: string; targetId: string })[] }) {
  const { plural, t } = useMessages();
  const count = items.length + (plainItems?.length ?? 0);
  if (count === 0) return null;
  return (
    <div className="dv-notice dv-notice--error" role="alert" tabIndex={-1} id="error-summary" autoFocus>
      <Icon name="alert" />
      <div className="dv-notice__body">
        <p className="dv-notice__title">{plural('form.errors.title', count)}</p>
        <ul className="site-notice-list">
          {items.map((item) => (
            <li key={item.targetId}>
              <a href={`#${item.targetId}`}>{t('form.errors.item', { label: item.label, message: item.message })}</a>
            </li>
          ))}
          {plainItems?.map((item) =>
            typeof item === 'string' ? (
              <li key={item}>{item}</li>
            ) : (
              <li key={item.targetId}>
                <a href={`#${item.targetId}`}>{item.text}</a>
              </li>
            ),
          )}
        </ul>
      </div>
    </div>
  );
}
