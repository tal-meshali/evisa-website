/**
 * Stable hash of a config: sha256 over canonical JSON (object keys sorted at every depth, arrays in
 * order, `undefined` dropped). Two configs hash the same exactly when they would serialise the same.
 * Server-side only (uses node:crypto).
 */
import { createHash } from 'node:crypto';

export function canonicalJson(value: unknown): string {
  return JSON.stringify(sortKeys(value));
}

function sortKeys(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(sortKeys);
  if (value !== null && typeof value === 'object') {
    const out: Record<string, unknown> = {};
    for (const key of Object.keys(value as Record<string, unknown>).sort()) {
      const v = (value as Record<string, unknown>)[key];
      if (v !== undefined) out[key] = sortKeys(v);
    }
    return out;
  }
  return value;
}

/** A copy without the `he` of { en, he } texts. */
function withoutHebrew(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(withoutHebrew);
  if (value === null || typeof value !== 'object') return value;
  const obj = value as Record<string, unknown>;
  const translated = typeof obj.en === 'string';
  return Object.fromEntries(Object.entries(obj).filter(([key]) => !(translated && key === 'he')).map(([key, v]) => [key, withoutHebrew(v)]));
}

/**
 * Hex sha256 of the canonical JSON of a (parsed) config, Hebrew left out. The hash pins what a version asks and
 * says in English. Hebrew comes from the catalog (translations/he.ts), so the hashes published before it still hold and
 * fixing a translation needs no new version. The Hebrew of declarations, which consent records hash, has its own
 * guard in translations/he.test.ts.
 */
export function configHash(config: unknown): string {
  return createHash('sha256').update(canonicalJson(withoutHebrew(config)), 'utf8').digest('hex');
}
