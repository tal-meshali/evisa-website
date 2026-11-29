/**
 * The browser-safe view of a config. Anything sent to a browser goes through `publicProjection()`.
 *
 * Removed: the whole `portal` (steps, filing unit, mailbox flag, terms date) except the official link;
 * every field's `official` mapping; verification notes; request-info templates (back-office wording).
 * Kept: content, products, both fee structures, timing, fields, documents, declarations, the
 * verification flags and one traveler-facing limit derived from the portal (largest order size).
 *
 * This module imports types only, so it is safe to import from client code:
 * `import { publicProjection } from '@evisa/countries/public.ts'` (or from the package root on the server).
 */
import type { ComingSoonCountry, CountryConfig, Field, OfferedCountry } from './schema';

export type PublicField = Omit<Field, 'official'>;
export type PublicContent = Omit<CountryConfig['content'], 'infoRequestTemplates'>;

export type PublicOfferedCountry = Omit<OfferedCountry, 'portal' | 'fields' | 'verification' | 'content'> & {
  content: PublicContent;
  fields: PublicField[];
  /** The government's own site, for "apply without us". */
  officialUrl: string;
  /** Most travelers one order can hold (group and family filings); absent = no known limit. */
  maxTravelers?: number;
  verification: Omit<OfferedCountry['verification'], 'notes'>;
};

export type PublicComingSoonCountry = Omit<ComingSoonCountry, 'content'> & { content: PublicContent };

export type PublicCountry = PublicOfferedCountry | PublicComingSoonCountry;

function publicContent(content: CountryConfig['content']): PublicContent {
  const { infoRequestTemplates: _templates, ...rest } = content;
  return structuredClone(rest);
}

export function publicProjection(config: OfferedCountry): PublicOfferedCountry;
export function publicProjection(config: ComingSoonCountry): PublicComingSoonCountry;
export function publicProjection(config: CountryConfig): PublicCountry;
export function publicProjection(config: CountryConfig): PublicCountry {
  if (config.availability === 'comingSoon') {
    const { content, ...rest } = config;
    return { ...structuredClone(rest), content: publicContent(content) };
  }
  const { portal, fields, verification, content, ...rest } = config;
  const { notes: _notes, ...verificationFlags } = verification;
  return {
    ...structuredClone(rest),
    content: publicContent(content),
    fields: fields.map(({ official: _official, ...field }) => structuredClone(field)),
    officialUrl: portal.officialUrl,
    ...(portal.maxGroup ? { maxTravelers: portal.maxGroup } : {}),
    verification: { ...verificationFlags },
  };
}
