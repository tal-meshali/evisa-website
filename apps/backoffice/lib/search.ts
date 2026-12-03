/**
 * Queue search classifier (DESIGN.md 4.4). Decides, before any lookup, whether a term may be written to the
 * address bar. A term that could be a passport number is never put in a URL (ground rule 5); it goes to the
 * service by POST and its results are shown without changing the address. `proxy.ts` uses the same rule to
 * drop such a `?q=` before anything renders (review S6). Imported by the proxy: keep it free of server code.
 */
export type SearchKind = 'order' | 'name' | 'sensitive' | 'empty';

export interface ClassifiedSearch {
  kind: SearchKind;
  /** The cleaned term to pass to the service. */
  term: string;
  /** True when the term can be shown as `?q=` before the lookup. */
  urlSafe: boolean;
}

const ORDER = /^DV-?\d+$/i;
const NAME = /^[\p{L}\s'’-]{2,}$/u;

export function classifySearch(raw: string): ClassifiedSearch {
  const term = raw.trim().replace(/\s+/g, ' ').slice(0, 80);
  if (!term) return { kind: 'empty', term: '', urlSafe: true };
  if (ORDER.test(term)) return { kind: 'order', term: term.toUpperCase().replace(/^DV-?/, 'DV-'), urlSafe: true };
  if (!/\d/.test(term) && NAME.test(term)) return { kind: 'name', term, urlSafe: true };
  // Anything with a digit (or odd characters) could be a passport number or a government reference.
  return { kind: 'sensitive', term, urlSafe: false };
}
