/**
 * Our own declarations: the statements the lead traveler accepts before paying, the same for every
 * country. Only the government's name changes. Declarations a government makes the applicant swear
 * (Morocco's travel conditions, Vietnam's declaration) live in that country's config with
 * `source: 'government'`.
 *
 * Bump `version` on any wording change: consent records store key + version + a hash of the text.
 * The wording is a draft for the lawyer (plan decision 1); it is not legal advice.
 */
import type { DeclarationInput } from './types';

export const SERVICE_DECLARATION_KEYS = [
  'detailsTrue',
  'authorisedByTravelers',
  'submitToGovernment',
  'privateService',
  'agencyMailbox',
  'dataHandling',
] as const;

/**
 * @param government how the government is named in a sentence, e.g. "the government of Sri Lanka".
 */
export function serviceDeclarations(government: string): DeclarationInput[] {
  return [
    {
      key: 'detailsTrue',
      version: 1,
      source: 'service',
      text: {
        en: 'The details and documents I gave for every traveler on this order are true, complete and match their passports.',
      },
    },
    {
      key: 'authorisedByTravelers',
      version: 1,
      source: 'service',
      text: {
        en: 'Every adult on this order, and a parent or legal guardian of every child on it, has authorised me to give their details and to apply on their behalf.',
      },
    },
    {
      key: 'submitToGovernment',
      version: 1,
      source: 'service',
      text: {
        en: `I authorise you to submit these details and documents to ${government} on the official portal, on behalf of every traveler on this order.`,
      },
    },
    {
      key: 'privateService',
      version: 1,
      source: 'service',
      text: {
        en: `I understand that you are a private company and not a government site, that you do not issue visas, and that only ${government} decides whether to approve the application. The government fee and your service fee are separate charges.`,
      },
    },
    {
      key: 'agencyMailbox',
      version: 1,
      source: 'service',
      text: {
        en: `I understand that the contact email on the application to ${government} is an email address that you manage for this order, not my own, so that you can receive the government\u2019s links, codes and messages and pass the result on to me.`,
      },
    },
    {
      key: 'dataHandling',
      version: 1,
      source: 'service',
      text: {
        en: 'I have read the privacy notice. I agree that you store the passport details, photos and answers on this order to check and file the application, and delete them after the retention period in that notice.',
      },
    },
  ];
}
