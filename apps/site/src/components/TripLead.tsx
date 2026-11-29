import type { ReactNode } from 'react';
import { t } from '@/messages';
import { LEGAL_LINKS, Rich } from './Rich';

/** The read-only rows at the top of the Trip form: the email (once fixed), the destination and the visa. */
export function ReadOnlyField({ label, children, note, wide, id }: { label: string; children: ReactNode; note?: ReactNode; wide?: boolean; id?: string }) {
  return (
    <div className={wide ? 'dv-field site-field-wide' : 'dv-field'}>
      <span className="dv-label">{label}</span>
      <p className="site-readonly" id={id}>
        {children}
      </p>
      {note ? <span className="dv-hint">{note}</span> : null}
    </div>
  );
}

export function EmailHint() {
  return <Rich k="trip.email.hint" tags={LEGAL_LINKS} />;
}

export function DestinationField({ country }: { country: string }) {
  return (
    <ReadOnlyField label={t('trip.destination')} note={<a href="/#destinations">{t('trip.changeDestination')}</a>}>
      {country}
    </ReadOnlyField>
  );
}
