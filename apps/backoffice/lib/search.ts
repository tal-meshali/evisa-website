/**
 * Queue search classifier (DESIGN.md 4.4). Decides, before any lookup, whether a term may be written to the
 * address bar. A term that could be a passport number is never put in a URL (ground rule 5); it goes to the
 * service by POST and the service decides how it matched.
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

/**
 * After the lookup: may the term go to the address bar? Only when no row matched by passport number and
 * at least one row matched by something that is not passport data.
 */
export function mayShowTermAfterLookup(kind: SearchKind, matchedBy: ReadonlyArray<string | null>): boolean {
  if (kind === 'order' || kind === 'name' || kind === 'empty') return true;
  if (matchedBy.length === 0) return false;
  return matchedBy.every((m) => m === 'reference' || m === 'order');
}

/** A `?q=` value from the address bar, cleaned. The page drops it again when the lookup says it was passport data. */
export function termFromUrl(q: string | undefined): string {
  return q ? classifySearch(q).term : '';
}
