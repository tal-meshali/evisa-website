/** How an answer is shown back as text (review rows). Client-safe. */
import type { AnswerValue } from '@evisa/core';
import type { PublicField } from '@evisa/countries/public';
import { countryName } from './countryNames';
import type { Messages } from '@/messages';

export function displayValue(m: Messages, field: PublicField, value: AnswerValue | undefined): string {
  const { formatDate, loc, t } = m;
  if (value === null || value === undefined || value === '') return '';
  if (field.type === 'date' && typeof value === 'string') return formatDate(value);
  if (field.type === 'boolean') return value === true ? t('form.yes') : t('form.no');
  if (field.type === 'select') return loc(field.options?.find((o) => o.value === value)?.label) || String(value);
  if (field.type === 'country') return countryName(m.locale, String(value));
  return String(value);
}
