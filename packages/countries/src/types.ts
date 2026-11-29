/**
 * Input types for authoring config files: what you write before the schema applies its defaults
 * (`rules`, `sensitive`, `transform`, `faqs` ...). The parsed types live in `schema.ts`.
 */
import type { z } from 'zod';
import type { ComingSoonCountry, Declaration, Field, OfferedCountry, OfficialMapping } from './schema';

export type OfferedCountryInput = z.input<typeof OfferedCountry>;
export type ComingSoonCountryInput = z.input<typeof ComingSoonCountry>;
export type CountryConfigInput = OfferedCountryInput | ComingSoonCountryInput;
export type FieldInput = z.input<typeof Field>;
export type OfficialMappingInput = z.input<typeof OfficialMapping>;
export type DeclarationInput = z.input<typeof Declaration>;
