/**
 * Page text every offered country reuses: the three questions from the design's country page and the
 * request-info templates agents pick from in the back office. Brand name is left out on purpose
 * (it is a placeholder in `@evisa/core` policy); the apps add it.
 */
import type { OfferedCountryInput } from './types';

type Content = OfferedCountryInput['content'];

/** @param government e.g. "the Sri Lankan government"; @param document e.g. "the ETA". */
export function commonFaqs(government: string, document: string): NonNullable<Content['faqs']> {
  return [
    {
      q: { en: 'Is this the official government site?' },
      a: {
        en: `No. We are a private company. We check your details and file the application for you on the official portal. Only ${government} decides and issues ${document}.`,
      },
    },
    {
      q: { en: 'What happens if the government refuses?' },
      a: { en: 'We tell you what the government said and what you can do next. The refund policy explains which fees are returned.' },
    },
    {
      q: { en: 'What do you do with my passport details?' },
      a: {
        en: 'We keep them only as long as needed to file your application and delete documents after your trip. You can download or delete your data at any time.',
      },
    },
  ];
}

/** Templates carry no personal data: the agent names the traveler and the item in the request itself. */
export function commonInfoRequestTemplates(): NonNullable<Content['infoRequestTemplates']> {
  return [
    {
      key: 'passportScanUnclear',
      label: { en: 'Passport page unreadable' },
      body: {
        en: 'We could not read the passport photo page you uploaded. Please upload a new photo or scan: the whole page, flat, in focus, with no glare and both lines of letters at the bottom visible.',
      },
    },
    {
      key: 'detailsDoNotMatchPassport',
      label: { en: 'Details do not match the passport' },
      body: {
        en: 'One or more details you typed do not match the passport page you uploaded. Please open the application, check the marked fields against the passport and correct them.',
      },
    },
    {
      key: 'passportValidityTooShort',
      label: { en: 'Passport expires too soon' },
      body: {
        en: 'The passport on this application does not stay valid long enough for this trip. Please renew it and then update the passport number, dates and photo page.',
      },
    },
    {
      key: 'missingAnswer',
      label: { en: 'An answer is missing' },
      body: { en: 'We need one more detail before we can file. Please open the application and fill in the marked field.' },
    },
  ];
}

export const photoRetakeTemplate = {
  key: 'photoRetake',
  label: { en: 'Photo not acceptable' },
  body: {
    en: 'The face photo does not meet the government’s rules. Please upload a recent colour photo: facing the camera, plain white background, no hat or glasses, nobody else in the picture.',
  },
} as const;
