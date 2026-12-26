/** What the Trip step renders, for both modes (before an order exists, and with one). Server-side. */
import 'server-only';
import { publicProjection, tripDateKeys, type OfferedCountry } from '@evisa/countries';
import type { PublicField } from '@evisa/countries/public';
import type { RendererSection } from '@/components/FormRenderer';
import { orderTripFields } from './sections';

export function tripSections(config: OfferedCountry, opts: { includeEmail: boolean }): { sections: RendererSection[]; fields: PublicField[]; allFields: PublicField[]; dateKeys: { arrival: string; exit: string } } {
  const pub = publicProjection(config);
  const dateKeys = tripDateKeys(config);
  const tripFields = pub.fields.filter((f) => f.level === 'trip');
  const ordered = orderTripFields(tripFields, dateKeys);
  const fields = [...(opts.includeEmail && ordered.email ? [ordered.email] : []), ...ordered.dates, ...ordered.rest];
  const sections: RendererSection[] = [{ id: 'trip', fields }];
  return { sections, fields, allFields: pub.fields, dateKeys };
}
