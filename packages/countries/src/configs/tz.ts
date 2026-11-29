/**
 * Tanzania: "coming soon" page only. No form, no price, cannot be ordered.
 *
 * PLACEHOLDER LINK: the project notes record no official government link for Tanzania's e-visa, and
 * this package never looks one up on the web. `officialUrl` below is a marked placeholder on the
 * reserved `.invalid` domain, flagged with `officialUrlPlaceholder: true` so that pages show no link
 * (the public projection carries the flag); it must be replaced (by someone who reads the official site in a normal
 * browser) before the page is published.
 */
import type { ComingSoonCountryInput } from '../types';

export const tz: ComingSoonCountryInput = {
  code: 'TZ',
  version: 1,
  availability: 'comingSoon',
  content: {
    name: { en: 'Tanzania' },
    slug: 'tanzania',
    adjective: { en: 'Tanzanian' },
    summary: {
      en: 'We do not file Tanzania visa applications yet. Until we do, apply on the official government site.',
    },
  },
  officialUrl: 'https://placeholder.invalid/tanzania-official-evisa-link-not-recorded',
  officialUrlPlaceholder: true,
};
