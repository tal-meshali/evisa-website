import { orderTravelerCount } from '@evisa/core';
import { getCountryBySlug } from '@/lib/data';
import { seeOther } from '@/lib/env';
import { readDate } from '@/lib/formData';

/** Target of the home page check form: validates and redirects to the country page. Nothing personal is in the URL. */
export async function GET(request: Request) {
  const url = new URL(request.url);
  const form = new FormData();
  for (const [k, v] of url.searchParams) form.set(k, v);
  const country = getCountryBySlug(url.searchParams.get('destination') ?? '');
  if (!country) return seeOther('/#check');
  const params = new URLSearchParams();
  const { iso } = readDate(form, 'arrive');
  if (iso) params.set('arrive', iso);
  const n = Number(url.searchParams.get('n'));
  params.set('n', String(orderTravelerCount(n)));
  params.set('passport', url.searchParams.get('passport') === 'ISR' ? 'ISR' : 'OTHER');
  return seeOther(`/visa/${country.content.slug}?${params}#check-result`);
}
