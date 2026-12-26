'use client';

import { useFormStatus } from 'react-dom';
import { buttonClassName } from '@evisa/ui';
import { setLanguageAction } from '@/actions/language';
import { LOCALE_INFO, LOCALES, type Locale } from '@/i18n/locale';
import { useMessages } from '#use-messages';

/** One button per other language, written in that language, so it can be found by someone who cannot read the page. */
export function LanguageSwitch() {
  const { t, locale } = useMessages();
  return (
    <form action={setLanguageAction} className="site-language" role="group" aria-label={t('header.language')}>
      {LOCALES.filter((l) => l !== locale).map((l) => (
        <LanguageButton key={l} locale={l} />
      ))}
    </form>
  );
}

function LanguageButton({ locale }: { locale: Locale }) {
  const { pending } = useFormStatus();
  const { name, short } = LOCALE_INFO[locale];
  return (
    <button type="submit" name="locale" value={locale} lang={locale} aria-disabled={pending || undefined} className={buttonClassName({ variant: 'ghost', size: 'sm', tap: true, ink: true })}>
      <span className="site-language__name">{name}</span>
      <span className="site-language__short" aria-hidden="true">
        {short}
      </span>
    </button>
  );
}
