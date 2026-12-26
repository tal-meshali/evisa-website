import type { ReactNode } from 'react';
import { useMessages } from '#use-messages';
import { LEGAL_LINKS, Rich } from './Rich';

/**
 * The read-only rows at the top of the Trip form: the email (once fixed), the destination and the visa. The note
 * (a change link) follows the value; a `dv-hint` would be placed above it by the field grid.
 */
export function ReadOnlyField({ label, children, note, wide, id }: { label: string; children: ReactNode; note?: ReactNode; wide?: boolean; id?: string }) {
  return (
    <div className={wide ? 'dv-field site-field-wide' : 'dv-field'}>
      <span className="dv-label">{label}</span>
      <p className="site-readonly" id={id}>
        {children}
      </p>
      {note ? <span className="site-readonly__note">{note}</span> : null}
    </div>
  );
}

export function EmailHint() {
  return <Rich k="trip.email.hint" tags={LEGAL_LINKS} />;
}

export function DestinationField({ country }: { country: string }) {
  const { t } = useMessages();
  return (
    <ReadOnlyField label={t('trip.destination')} note={<a href="/#destinations">{t('trip.changeDestination')}</a>}>
      {country}
    </ReadOnlyField>
  );
}
