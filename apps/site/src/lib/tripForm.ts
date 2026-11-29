/** What the Trip step renders, for both modes (before an order exists, and with one). Server-side. */
import 'server-only';
import { publicProjection, tripDateKeys, type OfferedCountry } from '@evisa/countries';
import type { PublicField } from '@evisa/countries/public';
import type { RendererSection } from '@/components/FormRenderer';
import { orderTripFields } from './sections';
import { t } from '@/messages';

export function tripSections(config: OfferedCountry, opts: { includeEmail: boolean }): { sections: RendererSection[]; fields: PublicField[]; allFields: PublicField[]; dateKeys: { arrival: string; exit: string } } {
  const pub = publicProjection(config);
  const dateKeys = tripDateKeys(config);
  const tripFields = pub.fields.filter((f) => f.level === 'trip');
  const ordered = orderTripFields(tripFields, dateKeys);
  const first = [...(opts.includeEmail && ordered.email ? [ordered.email] : []), ...ordered.dates, ...ordered.shared];
  const sections: RendererSection[] = [{ id: 'trip', fields: first }];
  if (ordered.country.length > 0) {
    sections.push({ id: 'country', title: t('form.onlyFor', { country: config.content.name.en }), intro: t('form.onlyFor.intro', { adjective: config.content.adjective.en }), fields: ordered.country });
  }
  return { sections, fields: sections.flatMap((s) => s.fields), allFields: pub.fields, dateKeys };
}
