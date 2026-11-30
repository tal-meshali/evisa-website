/**
 * @evisa/legal: legal page drafts with placeholders filled from parameters.
 * Every page is a draft that a lawyer has not reviewed. Nothing here is legal or tax advice.
 * See README.md for the public API.
 */
import { APPROVAL_ITEMS, Ctx, DRAFT_BANNER, DRAFT_BANNER_DETAIL, bannerMarkdown, contentHash, fill, findUnresolved } from './engine';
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
export { APPROVAL_ITEMS, DRAFT_BANNER, DRAFT_BANNER_DETAIL, findUnresolved, contentHash };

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

/** True for any page, public or internal. A public route must use `isPublicLegalSlug`. */
export function isLegalSlug(slug: string): slug is LegalSlug {
  return Object.prototype.hasOwnProperty.call(PAGES, slug);
}

/** True only for pages the traveler site may serve. Use this to guard a `/legal/[slug]` route. */
export function isPublicLegalSlug(slug: string): slug is LegalSlug {
  return isLegalSlug(slug) && PAGES[slug].audience === 'public';
}

export interface GetLegalPageOptions {
  /** Which kind of page the caller may read. Default `'public'`. Internal documents need `'internal'` said out loud. */
  audience?: LegalAudience;
}

function checkParams(params: LegalParams) {
  for (const key of ['brand', 'retention', 'refunds', 'vat'] as const) {
    if (!params || typeof params[key] !== 'object' || params[key] === null) {
      throw new Error(`Legal pages need the "${key}" parameter (pass the matching POLICY value)`);
    }
  }
}

/**
 * Renders one legal draft. Throws on an unknown slug, on missing required parameter groups, and when the
 * page's audience is not the one asked for: `getLegalPage('breach-runbook', params)` throws, and so does
 * asking for a public page with `{ audience: 'internal' }`. Internal documents are served only to a caller
 * that passes `{ audience: 'internal' }`, which belongs behind the back office's admin check.
 */
export function getLegalPage(slug: LegalSlug, params: LegalParams, options: GetLegalPageOptions = {}): LegalPage {
  if (!isLegalSlug(slug)) throw new Error(`Unknown legal page "${String(slug)}"`);
  const page = PAGES[slug];
  const audience = options.audience ?? 'public';
  if (page.audience !== audience) {
    throw new Error(
      page.audience === 'internal'
        ? `Legal page "${slug}" is an internal document. It is not served unless the caller passes { audience: 'internal' }.`
        : `Legal page "${slug}" is a public page, not an internal document.`,
    );
  }
  checkParams(params);
  const ctx = new Ctx(params);
  // Every public page ends with the private-service line.
  const closing = page.audience === 'public' ? `\n---\n\n${NOT_GOVERNMENT_CLOSING}\n` : '';
  const body = fill(`${page.template}${closing}`, ctx).replace(/\n{3,}/g, '\n\n');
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

const NOT_GOVERNMENT_CLOSING = '[BRAND_NAME] is a private service, not a government website. We do not issue visas: the destination government decides.';

export interface CollectionNotice {
  title: string;
  draft: true;
  banner: string;
  /**
   * The notice as separate statements, for a UI that renders its own layout. `draftNotice` comes first and
   * must be shown with the others for as long as `draft` is true.
   */
  items: {
    draftNotice: string;
    purpose: string;
    recipients: string;
    required: string;
    saving: string;
    accessAndCorrection: string;
    controller: string;
    /** Religion / health questions come with their own notice and consent (`SPECIAL_CATEGORY_NOTICE`). */
    specialCategories: string;
  };
  privacyPolicyUrl: string;
  markdown: string;
  pending: PendingItem[];
  /**
   * SHA-256 of `markdown`, and identical to `getLegalPage('collection-notice', params).contentHash`.
   * This is the one value to store with the consent record: it covers the banner, every statement and
   * the privacy link.
   */
  contentHash: string;
}

/**
 * The data collection notice for the Travelers step: purpose, recipients, whether the data is required,
 * and how to see and correct it. Show it before the first field, because saving starts there.
 */
export function COLLECTION_NOTICE(params: LegalParams): CollectionNotice {
  checkParams(params);
  const ctx = new Ctx(params);
  const items = {
    draftNotice: `${DRAFT_BANNER}. ${DRAFT_BANNER_DETAIL}`,
    ...Object.fromEntries(Object.entries(COLLECTION_NOTICE_ITEMS).map(([key, text]) => [key, fill(text, ctx)])),
  } as CollectionNotice['items'];
  const page = getLegalPage('collection-notice', params);
  return {
    title: page.title,
    draft: true,
    banner: DRAFT_BANNER,
    items,
    privacyPolicyUrl: fill('[PRIVACY_URL]', ctx),
    markdown: page.markdown,
    pending: page.pending,
    contentHash: page.contentHash,
  };
}

/** One line for footers and headers. */
export function notGovernmentLine(brandName: string): string {
  return `${brandName} is a private service, not a government website. We do not issue visas: the destination government decides.`;
}

export {
  LEGAL_REVIEW_MARKER, SPECIAL_CATEGORY_NOTICE, SPECIAL_CATEGORY_NOTICE_VERSION,
  type SpecialCategoryKind, type SpecialCategoryNotice, type SpecialCategoryNoticeInput,
} from './special-category';
