/**
 * India: "coming soon" page only. No form, no price, cannot be ordered.
 *
 * The link is the official host named in the project notes (reference-india-evisa-mock:
 * "Live indianvisaonline.gov.in"). Only the host is recorded there, so the link points at its root;
 * the exact landing page has not been checked.
 */
import type { ComingSoonCountryInput } from '../types';

export const inConfig: ComingSoonCountryInput = {
  code: 'IN',
  version: 1,
  availability: 'comingSoon',
  content: {
    name: { en: 'India' },
    slug: 'india',
    adjective: { en: 'Indian' },
    summary: {
      en: 'We do not file India e-Visa applications yet. Until we do, apply on the official government site.',
    },
  },
  officialUrl: 'https://indianvisaonline.gov.in/',
};
