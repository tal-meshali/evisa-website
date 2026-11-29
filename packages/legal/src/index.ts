/**
 * @evisa/legal: legal page drafts with placeholders filled from parameters.
 * Every page is a draft that a lawyer has not reviewed. Nothing here is legal or tax advice.
 * See README.md for the public API.
 */
import { Ctx, DRAFT_BANNER, DRAFT_BANNER_DETAIL, bannerMarkdown, contentHash, fill, findUnresolved } from './engine';
import type { LegalParams, PendingItem } from './params';
import { BREACH_RUNBOOK, DATA_REQUESTS } from './pages/internal';
import {
  ACCESSIBILITY,
  COLLECTION_NOTICE_ITEMS,
  COLLECTION_NOTICE_PAGE,
  NOT_GOVERNMENT,
  PRICING,
  PRIVACY,
  REFUNDS,
  SUB_PROCESSORS,
  TERMS,
} from './pages/public';

export * from './params';
export { DRAFT_BANNER, DRAFT_BANNER_DETAIL, findUnresolved, contentHash };

export type LegalAudience = 'public' | 'internal';

const PAGES = {
  terms: { title: 'Terms of service', audience: 'public', template: TERMS },
  privacy: { title: 'Privacy policy', audience: 'public', template: PRIVACY },
  refunds: { title: 'Refund and cancellation policy', audience: 'public', template: REFUNDS },
  pricing: { title: 'How our pricing works', audience: 'public', template: PRICING },
  'sub-processors': { title: 'Sub-processors', audience: 'public', template: SUB_PROCESSORS },
  accessibility: { title: 'Accessibility statement', audience: 'public', template: ACCESSIBILITY },
  'not-government': { title: 'We are not a government website', audience: 'public', template: NOT_GOVERNMENT },
  'collection-notice': { title: 'Before you enter traveler details', audience: 'public', template: COLLECTION_NOTICE_PAGE },
  'breach-runbook': { title: 'Security incident and data breach runbook', audience: 'internal', template: BREACH_RUNBOOK },
  'data-requests': { title: 'Data request procedure', audience: 'internal', template: DATA_REQUESTS },
} as const satisfies Record<string, { title: string; audience: LegalAudience; template: string }>;

export type LegalSlug = keyof typeof PAGES;
export const LEGAL_SLUGS = Object.keys(PAGES) as LegalSlug[];

export interface LegalPageInfo {
  slug: LegalSlug;
  title: string;
  /** `internal` pages are for the admin only. The traveler site must list `public` pages only. */
  audience: LegalAudience;
}

export interface LegalPage extends LegalPageInfo {
  /** Starts with the draft banner. */
  markdown: string;
  draft: true;
  /** "Draft, not reviewed by a lawyer". Show it above the page. */
  banner: string;
  /** Everything still open in this page, each with the exact token left in the text. */
  pending: PendingItem[];
  /** Hash of the rendered text, for consent and version records. */
  contentHash: string;
}

export function listLegalPages(audience?: LegalAudience): LegalPageInfo[] {
  return LEGAL_SLUGS.map((slug) => ({ slug, title: PAGES[slug].title, audience: PAGES[slug].audience as LegalAudience })).filter(
    (page) => !audience || page.audience === audience,
  );
}

export function isLegalSlug(slug: string): slug is LegalSlug {
  return Object.prototype.hasOwnProperty.call(PAGES, slug);
}

function checkParams(params: LegalParams) {
  for (const key of ['brand', 'retention', 'refunds', 'vat'] as const) {
    if (!params || typeof params[key] !== 'object' || params[key] === null) {
      throw new Error(`Legal pages need the "${key}" parameter (pass the matching POLICY value)`);
    }
  }
}

/** Renders one legal draft. Throws on an unknown slug or missing required parameter groups. */
export function getLegalPage(slug: LegalSlug, params: LegalParams): LegalPage {
  if (!isLegalSlug(slug)) throw new Error(`Unknown legal page "${String(slug)}"`);
  checkParams(params);
  const page = PAGES[slug];
  const ctx = new Ctx(params);
  const body = fill(page.template, ctx);
  // Tokens written directly in a template (fixed lawyer questions) are pending too.
  for (const token of findUnresolved(body)) {
    const fixed = /^\[PENDING (TAL|LAWYER|ACCOUNTANT|APP): (.*)\]$/.exec(token);
    if (fixed) ctx.note(token, fixed[1]!.toLowerCase() as PendingItem['owner'], fixed[2]!);
  }
  const markdown = `${bannerMarkdown(page.audience === 'internal')}\n\n${body}`;
  return {
    slug,
    title: page.title,
    audience: page.audience,
    markdown,
    draft: true,
    banner: DRAFT_BANNER,
    pending: ctx.pending,
    contentHash: contentHash(markdown),
  };
}

export interface CollectionNotice {
  title: string;
  draft: true;
  banner: string;
  /** The notice as separate statements, for a UI that renders its own layout. */
  items: {
    purpose: string;
    recipients: string;
    required: string;
    saving: string;
    accessAndCorrection: string;
    controller: string;
  };
  privacyPolicyUrl: string;
  markdown: string;
  pending: PendingItem[];
  /** Store this with the consent record, so it says which wording was shown. */
  contentHash: string;
}

/**
 * The data collection notice for the Travelers step: purpose, recipients, whether the data is required,
 * and how to see and correct it. Show it before the first field, because saving starts there.
 */
export function COLLECTION_NOTICE(params: LegalParams): CollectionNotice {
  checkParams(params);
  const ctx = new Ctx(params);
  const items = Object.fromEntries(Object.entries(COLLECTION_NOTICE_ITEMS).map(([key, text]) => [key, fill(text, ctx)])) as CollectionNotice['items'];
  const page = getLegalPage('collection-notice', params);
  return {
    title: page.title,
    draft: true,
    banner: DRAFT_BANNER,
    items,
    privacyPolicyUrl: params.privacyPolicyUrl ?? '/legal/privacy',
    markdown: page.markdown,
    pending: page.pending,
    contentHash: contentHash(Object.values(items).join('\n')),
  };
}

/** One line for footers and headers. */
export function notGovernmentLine(brandName: string): string {
  return `${brandName} is a private service, not a government website. We do not issue visas: the destination government decides.`;
}
