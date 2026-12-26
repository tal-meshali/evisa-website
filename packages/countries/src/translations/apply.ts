import type { CountryConfig } from '../schema';
import { hebrewFor } from './he';

/**
 * Fills `he` on every { en } text of a parsed config that the catalog knows and that has none of its own. Changes the
 * config in place, before the registry freezes it. The portal's steps are for staff and stay English.
 */
export function addHebrew<T extends CountryConfig>(config: T): T {
  for (const [key, value] of Object.entries(config)) if (key !== 'portal') walk(value);
  return config;
}

function walk(value: unknown): void {
  if (Array.isArray(value)) return value.forEach(walk);
  if (value === null || typeof value !== 'object') return;
  const obj = value as Record<string, unknown>;
  if (typeof obj.en === 'string') {
    const he = obj.he === undefined ? hebrewFor(obj.en) : undefined;
    if (he) obj.he = he;
    return;
  }
  Object.values(obj).forEach(walk);
}
