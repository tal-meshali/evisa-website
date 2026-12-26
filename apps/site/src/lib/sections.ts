/** Field key -> form section (DESIGN 4.1). Order inside a section is the config's own order. Client-safe. */
import type { PublicField } from '@evisa/countries/public';
import type { MessageKey } from '@/messages';

export type SectionId = 'passport' | 'contact' | 'about' | 'country';
export const SECTION_ORDER: readonly SectionId[] = ['passport', 'contact', 'about', 'country'];
/** Reserved answer that is never a field. */
export const RESERVED_KEYS = new Set(['passport.mrz']);
const PASSPORT_KEYS = new Set(['givenNames', 'surname', 'dateOfBirth', 'sex', 'nationality']);

export function sectionOf(field: Pick<PublicField, 'key' | 'scope'>): SectionId {
  if (field.scope === 'country') return 'country';
  if (PASSPORT_KEYS.has(field.key) || field.key.startsWith('passport.')) return 'passport';
  if (field.key === 'mobile' || field.key === 'homeAddress' || field.key.startsWith('home.')) return 'contact';
  return 'about';
}

export interface Section<F> {
  id: SectionId;
  fields: F[];
}

/** Shared sections first, "Only for {country}" last; empty sections are left out. */
export function groupFields<F extends Pick<PublicField, 'key' | 'scope'>>(fields: readonly F[]): Section<F>[] {
  const visible = fields.filter((f) => !RESERVED_KEYS.has(f.key));
  return SECTION_ORDER.map((id) => ({ id, fields: visible.filter((f) => sectionOf(f) === id) })).filter((s) => s.fields.length > 0);
}

/** Whether a home address is asked. The country of residence alone is not an address. */
export function asksHomeAddress(fields: readonly Pick<PublicField, 'key'>[]): boolean {
  return fields.some((f) => f.key === 'homeAddress' || (f.key.startsWith('home.') && f.key !== 'home.country'));
}

/** Heading of a shared section ("Only for {country}" has its own). */
export function sectionTitle(section: Section<Pick<PublicField, 'key'>>): MessageKey {
  if (section.id === 'passport') return 'form.section.passport';
  if (section.id === 'contact') return asksHomeAddress(section.fields) ? 'form.section.contact' : 'form.section.contact.noAddress';
  return 'form.section.about';
}

/** Fields that span both grid columns. */
export function isWide(field: Pick<PublicField, 'key' | 'type'>): boolean {
  return field.type === 'textarea' || field.type === 'email' || field.key === 'homeAddress';
}

/** Trip step order: email first, then the two date fields, then the rest (shared before country). */
export function orderTripFields<F extends Pick<PublicField, 'key' | 'scope'>>(fields: readonly F[], dateKeys: { arrival: string; exit: string }): { email: F | undefined; dates: F[]; shared: F[]; country: F[] } {
  const email = fields.find((f) => f.key === 'email');
  const dates = [dateKeys.arrival, dateKeys.exit].map((k) => fields.find((f) => f.key === k)).filter((f): f is F => !!f);
  const rest = fields.filter((f) => f !== email && !dates.includes(f));
  return { email, dates, shared: rest.filter((f) => f.scope === 'shared'), country: rest.filter((f) => f.scope === 'country') };
}
