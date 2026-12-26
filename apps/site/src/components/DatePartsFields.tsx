import type { ChangeEvent } from 'react';
import { Input, Select } from '@evisa/ui';
import { useMessages } from '#use-messages';

export interface DatePartsValue {
  day: string;
  month: string;
  year: string;
}

export function splitIsoDate(iso: string | null | undefined): DatePartsValue {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso ?? '');
  return m ? { day: String(Number(m[3])), month: String(Number(m[2])), year: m[1]! } : { day: '', month: '', year: '' };
}

export type DatePartsResult = { state: 'empty' } | { state: 'incomplete' } | { state: 'invalid' } | { state: 'yearDigits' } | { state: 'ok'; iso: string };

/** Day, month and year -> YYYY-MM-DD, or why not. Two-digit years are not expanded (DESIGN 4.4). */
export function joinDateParts(v: DatePartsValue): DatePartsResult {
  const day = v.day.trim();
  const month = v.month.trim();
  const year = v.year.trim();
  if (!day && !month && !year) return { state: 'empty' };
  if (!day || !month || !year) return { state: 'incomplete' };
  if (!/^\d{1,2}$/.test(day) || !/^\d{1,2}$/.test(month) || !/^\d+$/.test(year)) return { state: 'invalid' };
  if (year.length !== 4) return { state: 'yearDigits' };
  const d = Number(day);
  const m = Number(month);
  const y = Number(year);
  const date = new Date(Date.UTC(y, m - 1, d));
  if (date.getUTCFullYear() !== y || date.getUTCMonth() !== m - 1 || date.getUTCDate() !== d) return { state: 'invalid' };
  return { state: 'ok', iso: `${year}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}` };
}

/**
 * The three controls of a date (Day, Month, Year), each with a visually hidden label. Works as plain form
 * controls (names `<name>.day|month|year`) and, with `value` and `onPart`, as controlled inputs.
 */
export function DatePartsFields(props: {
  id: string;
  name: string;
  defaultValue?: DatePartsValue;
  value?: DatePartsValue;
  onPart?: (part: keyof DatePartsValue, value: string) => void;
  invalid?: boolean;
  required?: boolean;
}) {
  const { monthNames, t } = useMessages();
  const { id, name, value, defaultValue, onPart, invalid } = props;
  // Short names (as a passport prints them) stay readable in a date control a third of the form wide.
  const months = monthNames('short');
  const bind = (part: keyof DatePartsValue) =>
    value
      ? { value: value[part], onChange: (e: ChangeEvent<HTMLInputElement | HTMLSelectElement>) => onPart?.(part, e.target.value) }
      : { defaultValue: defaultValue?.[part] ?? '' };
  return (
    <div className="dv-dateparts">
      <div>
        <label className="dv-visually-hidden" htmlFor={`${id}-day`}>
          {t('form.date.day')}
        </label>
        <Input id={`${id}-day`} name={`${name}.day`} inputMode="numeric" maxLength={2} autoComplete="off" placeholder={t('form.date.day.placeholder')} invalid={invalid} {...bind('day')} />
      </div>
      <div>
        <label className="dv-visually-hidden" htmlFor={`${id}-month`}>
          {t('form.date.month')}
        </label>
        <Select id={`${id}-month`} name={`${name}.month`} invalid={invalid} {...bind('month')}>
          <option value="">{t('form.date.month')}</option>
          {months.map((label, i) => (
            <option key={label} value={String(i + 1)}>
              {label}
            </option>
          ))}
        </Select>
      </div>
      <div>
        <label className="dv-visually-hidden" htmlFor={`${id}-year`}>
          {t('form.date.year')}
        </label>
        <Input id={`${id}-year`} name={`${name}.year`} inputMode="numeric" maxLength={4} autoComplete="off" placeholder={t('form.date.year.placeholder')} invalid={invalid} {...bind('year')} />
      </div>
    </div>
  );
}
