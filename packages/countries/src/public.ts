/**
 * Browser-safe entry point: `import type { PublicCountry, Field } from '@evisa/countries/public'`.
 *
 * Types only. Importing this file pulls in no code at all: no registry, no config, no node:crypto.
 * Server code builds the data with `publicProjection()` from `@evisa/countries` and passes it to client
 * components as props. Client code that needs the schema's runtime values (`HAND_STEP_KINDS`, the Zod
 * objects) imports `@evisa/countries/schema`, which depends on zod alone.
 */
export type * from './schema';
export type * from './types';
export type { PublicComingSoonCountry, PublicContent, PublicCountry, PublicField, PublicOfferedCountry } from './projection';
export type { KnownRuleName } from './rules';
export type { SharedFieldKey } from './shared-fields';
