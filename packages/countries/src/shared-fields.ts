/**
 * Fields asked for every country. Defined once here so that a traveler who applies for two countries is
 * asked the same question, with the same key, the same checks and the same wording.
 *
 * A country config never copies or edits these. It calls `sharedFields({ key: officialMapping })`, which
 * returns every shared field in a fixed order and attaches the country's `official` mapping where one is
 * given. Nothing but `official` can differ between countries; a test compares them.
 *
 * Keys reuse the names in the existing fillers' `people/TEMPLATE.json` and `groups/TEMPLATE.json`.
 */
import type { FieldInput, OfficialMappingInput } from './types';

const en = (text: string) => ({ en: text });
const asInPassport = en('Exactly as printed in the passport.');

const SHARED = [
  {
    key: 'givenNames',
    label: en('Given names'),
    hint: asInPassport,
    scope: 'shared',
    level: 'traveler',
    type: 'latinText',
    required: true,
    rules: [{ name: 'latinOnly' }, { name: 'maxLength', params: { max: 50 } }],
  },
  {
    key: 'surname',
    label: en('Surname'),
    hint: asInPassport,
    scope: 'shared',
    level: 'traveler',
    type: 'latinText',
    required: true,
    rules: [{ name: 'latinOnly' }, { name: 'maxLength', params: { max: 50 } }],
  },
  {
    key: 'dateOfBirth',
    label: en('Date of birth'),
    scope: 'shared',
    level: 'traveler',
    type: 'date',
    required: true,
    rules: [{ name: 'notFuture' }],
    sensitive: true,
  },
  {
    key: 'sex',
    label: en('Sex'),
    hint: en('As printed in the passport.'),
    scope: 'shared',
    level: 'traveler',
    type: 'select',
    required: true,
    options: [
      { value: 'F', label: en('Female') },
      { value: 'M', label: en('Male') },
    ],
  },
  {
    key: 'nationality',
    label: en('Nationality'),
    hint: en('The nationality of the passport you will travel on.'),
    scope: 'shared',
    level: 'traveler',
    type: 'country',
    required: true,
    rules: [{ name: 'servedNationality' }],
  },
  {
    key: 'passport.type',
    label: en('Passport type'),
    hint: en('We can file for ordinary passports only, not diplomatic, service or official ones.'),
    scope: 'shared',
    level: 'traveler',
    type: 'select',
    required: true,
    options: [{ value: 'ordinary', label: en('Ordinary passport') }],
  },
  {
    key: 'passport.number',
    label: en('Passport number'),
    hint: en('Top right corner of the photo page.'),
    scope: 'shared',
    level: 'traveler',
    type: 'text',
    required: true,
    rules: [{ name: 'pattern', params: { regex: '^[A-Z0-9]{6,12}$' } }],
    sensitive: true,
  },
  {
    key: 'passport.issueDate',
    label: en('Passport issue date'),
    scope: 'shared',
    level: 'traveler',
    type: 'date',
    required: true,
    rules: [{ name: 'notFuture' }, { name: 'afterField', params: { field: 'dateOfBirth' } }],
    sensitive: true,
  },
  {
    key: 'passport.expiryDate',
    label: en('Passport expiry date'),
    scope: 'shared',
    level: 'traveler',
    type: 'date',
    required: true,
    rules: [{ name: 'afterField', params: { field: 'passport.issueDate' } }, { name: 'passportValidForTrip' }],
    sensitive: true,
  },
  {
    key: 'passport.issuingAuthority',
    label: en('Passport issuing authority'),
    hint: en('The "Authority" or "Place of issue" line on the photo page.'),
    scope: 'shared',
    level: 'traveler',
    type: 'latinText',
    required: true,
    rules: [{ name: 'latinAddress' }, { name: 'maxLength', params: { max: 80 } }],
    sensitive: true,
  },
  {
    key: 'email',
    label: en('Email'),
    hint: en('We send updates about this order here. One address for the whole order.'),
    scope: 'shared',
    level: 'trip',
    type: 'email',
    required: true,
    rules: [{ name: 'emailFormat' }],
  },
  {
    key: 'mobile',
    label: en('Mobile number'),
    hint: en('With the country code, for example +972. For a child, use a parent’s number.'),
    scope: 'shared',
    level: 'traveler',
    type: 'phone',
    required: true,
    rules: [{ name: 'e164Phone' }],
  },
  {
    key: 'home.line1',
    label: en('Home address: street and house number'),
    hint: en('In English letters.'),
    scope: 'shared',
    level: 'traveler',
    type: 'latinText',
    required: true,
    rules: [{ name: 'latinAddress' }, { name: 'maxLength', params: { max: 80 } }],
    sensitive: true,
  },
  {
    key: 'home.line2',
    label: en('Home address: apartment, building (optional)'),
    scope: 'shared',
    level: 'traveler',
    type: 'latinText',
    required: false,
    rules: [{ name: 'latinAddress' }, { name: 'maxLength', params: { max: 80 } }],
    sensitive: true,
  },
  {
    key: 'home.city',
    label: en('City'),
    scope: 'shared',
    level: 'traveler',
    type: 'latinText',
    required: true,
    rules: [{ name: 'latinAddress' }, { name: 'maxLength', params: { max: 60 } }],
    sensitive: true,
  },
  {
    key: 'home.state',
    label: en('District or state'),
    hint: en('The district, region or state you live in.'),
    scope: 'shared',
    level: 'traveler',
    type: 'latinText',
    required: true,
    rules: [{ name: 'latinAddress' }, { name: 'maxLength', params: { max: 60 } }],
    sensitive: true,
  },
  {
    key: 'home.zip',
    label: en('Postal code (optional)'),
    scope: 'shared',
    level: 'traveler',
    type: 'text',
    required: false,
    rules: [{ name: 'maxLength', params: { max: 12 } }],
    sensitive: true,
  },
  {
    key: 'home.country',
    label: en('Country you live in'),
    scope: 'shared',
    level: 'traveler',
    type: 'country',
    required: true,
    sensitive: true,
  },
  {
    key: 'homeAddress',
    label: en('Address in English letters'),
    hint: en('Your full home address on one line. This is what we send where a form has a single address box. Correct it if needed.'),
    scope: 'shared',
    level: 'traveler',
    type: 'latinText',
    required: true,
    rules: [{ name: 'latinAddress' }, { name: 'maxLength', params: { max: 200 } }],
    sensitive: true,
  },
] as const satisfies readonly FieldInput[];

export type SharedFieldKey = (typeof SHARED)[number]['key'];

/** The shared fields without any `official` mapping, in display order. */
export const SHARED_FIELDS: readonly FieldInput[] = SHARED;
export const SHARED_FIELD_KEYS: readonly SharedFieldKey[] = SHARED.map((f) => f.key);

/**
 * Every shared field, in order, with this country's official-form mapping attached where given.
 * A key left out means: we collect it, but this country's portal does not ask for it.
 */
export function sharedFields(official: Partial<Record<SharedFieldKey, OfficialMappingInput>>): FieldInput[] {
  return SHARED.map((f): FieldInput => {
    const o = official[f.key];
    return o ? { ...structuredClone(f), official: o } : structuredClone(f);
  });
}

/**
 * Country-only fields that more than one country happens to ask. They are NOT shared fields (a country
 * may leave them out), but when a country uses one, the question is worded once, here.
 */
export function placeOfBirth(official?: OfficialMappingInput): FieldInput {
  return {
    key: 'placeOfBirth',
    label: en('Place of birth'),
    hint: en('City or town, as printed in the passport.'),
    scope: 'country',
    level: 'traveler',
    type: 'latinText',
    required: true,
    rules: [{ name: 'latinAddress' }, { name: 'maxLength', params: { max: 60 } }],
    sensitive: true,
    ...(official ? { official } : {}),
  };
}

export function occupation(official?: OfficialMappingInput): FieldInput {
  return {
    key: 'occupation',
    label: en('Occupation'),
    hint: en('For a child, write “Student”.'),
    scope: 'country',
    level: 'traveler',
    type: 'latinText',
    required: true,
    rules: [{ name: 'latinAddress' }, { name: 'maxLength', params: { max: 60 } }],
    ...(official ? { official } : {}),
  };
}
