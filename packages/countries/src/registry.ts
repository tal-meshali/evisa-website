/**
 * The country registry: every config, parsed against the schema once at module load and deep-frozen.
 * A config that breaks a schema rule (a hand step not by hand, no final submit, ...) makes this module
 * throw on import, so a broken config cannot reach a running app.
 *
 * Server-side module (the hash uses node:crypto). Browser code gets `publicProjection()` output only.
 */
import { inConfig } from './configs/in';
import { lk } from './configs/lk';
import { ma } from './configs/ma';
import { tz } from './configs/tz';
import { vn } from './configs/vn';
import { CountryConfig, type OfferedCountry } from './schema';
import type { CountryConfigInput } from './types';

export { canonicalJson, configHash } from './hash';

/** Launch order (plan decision 6): Sri Lanka and Morocco first, Vietnam third, then the coming-soon pages. */
const SOURCES: readonly CountryConfigInput[] = [lk, ma, vn, tz, inConfig];

function deepFreeze<T>(value: T): T {
  if (value !== null && typeof value === 'object' && !Object.isFrozen(value)) {
    Object.freeze(value);
    for (const v of Object.values(value)) deepFreeze(v);
  }
  return value;
}

/** Parse one config against the schema and freeze it. Throws a readable error naming the country. */
export function parseCountry(input: unknown): CountryConfig {
  const result = CountryConfig.safeParse(input);
  if (!result.success) {
    const code = (input as { code?: unknown } | null)?.code;
    const lines = result.error.issues.map((i) => `  ${i.path.join('.') || '(root)'}: ${i.message}`);
    throw new Error(`Country config ${typeof code === 'string' ? code : '?'} is invalid:\n${lines.join('\n')}`);
  }
  return deepFreeze(result.data);
}

function build(): { list: readonly CountryConfig[]; byCode: Map<string, CountryConfig>; bySlug: Map<string, CountryConfig> } {
  const list = SOURCES.map(parseCountry);
  const byCode = new Map<string, CountryConfig>();
  const bySlug = new Map<string, CountryConfig>();
  for (const c of list) {
    if (byCode.has(c.code)) throw new Error(`Duplicate country code ${c.code}`);
    if (bySlug.has(c.content.slug)) throw new Error(`Duplicate country slug ${c.content.slug}`);
    byCode.set(c.code, c);
    bySlug.set(c.content.slug, c);
  }
  return { list: Object.freeze(list), byCode, bySlug };
}

const REGISTRY = build();

/** Every country, offered and coming soon, in launch order. Frozen. */
export function listCountries(): readonly CountryConfig[] {
  return REGISTRY.list;
}

/** By ISO alpha-2 destination code (`LK`). Case-insensitive. Undefined when unknown. */
export function getCountry(code: string): CountryConfig | undefined {
  return REGISTRY.byCode.get(code.toUpperCase());
}

/** By URL slug (`sri-lanka`), as in `/visa/<slug>`. Undefined when unknown. */
export function getCountryBySlug(slug: string): CountryConfig | undefined {
  return REGISTRY.bySlug.get(slug.toLowerCase());
}

/** The offered config for a code. Throws when the country is unknown or only "coming soon". */
export function getOffered(code: string): OfferedCountry {
  const c = getCountry(code);
  if (!c) throw new Error(`Unknown country ${code}`);
  if (c.availability !== 'offered') throw new Error(`Country ${c.code} is coming soon and cannot be ordered`);
  return c;
}

/**
 * Which trip-level fields hold the dates the rest of the system calls arrival and exit. The keys reuse
 * each filler's names, so they differ: `trip.arrivalDate` / `trip.departureDate` (Sri Lanka, Morocco) and
 * `trip.validFrom` / `trip.validTo` (Vietnam). The apply window, the passport rule, the child price and the
 * filing deadline all count from these.
 */
export function tripDateKeys(config: OfferedCountry): { arrival: string; exit: string } {
  const pick = (candidates: readonly string[], what: string): string => {
    const key = candidates.find((k) => config.fields.some((f) => f.key === k && f.type === 'date' && f.level === 'trip'));
    if (!key) throw new Error(`Country ${config.code} has no ${what} date field`);
    return key;
  };
  return {
    arrival: pick(['trip.arrivalDate', 'trip.validFrom'], 'arrival'),
    exit: pick(['trip.departureDate', 'trip.validTo'], 'exit'),
  };
}
