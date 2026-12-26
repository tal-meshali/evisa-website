/**
 * @evisa/legal: legal page drafts with placeholders filled from parameters.
 * Every page is a draft that a lawyer has not reviewed. Nothing here is legal or tax advice.
 * See README.md for the public API.
 */
import { APPROVAL_ITEMS, Ctx, DRAFT_BANNER, DRAFT_BANNER_DETAIL, type LegalLocale, bannerMarkdown, contentHash, draftBanner, fill, findUnresolved } from './engine';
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
import {
  ACCESSIBILITY_HE,
  COLLECTION_NOTICE_ITEMS_HE,
  COLLECTION_NOTICE_PAGE_HE,
  NOT_GOVERNMENT_HE,
  PRICING_HE,
  PRIVACY_HE,
  REFUNDS_HE,
  SUB_PROCESSORS_HE,
  TERMS_HE,
} from './pages/public.he';

export * from './params';
export { APPROVAL_ITEMS, DRAFT_BANNER, DRAFT_BANNER_DETAIL, findUnresolved, contentHash };
export type { LegalLocale };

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

/** Hebrew of the public pages. Internal documents are English only. */
const HEBREW: Partial<Record<LegalSlug, { title: string; template: string }>> = {
  terms: { title: 'תנאי השירות', template: TERMS_HE },
  privacy: { title: 'מדיניות פרטיות', template: PRIVACY_HE },
  refunds: { title: 'מדיניות החזרים וביטולים', template: REFUNDS_HE },
  pricing: { title: 'איך נקבעים המחירים שלנו', template: PRICING_HE },
  'sub-processors': { title: 'מעבדי משנה', template: SUB_PROCESSORS_HE },
  accessibility: { title: 'הצהרת נגישות', template: ACCESSIBILITY_HE },
  'not-government': { title: 'אנחנו לא אתר ממשלתי', template: NOT_GOVERNMENT_HE },
  'collection-notice': { title: 'לפני שממלאים את פרטי הנוסעים', template: COLLECTION_NOTICE_PAGE_HE },
};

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

export function listLegalPages(audience?: LegalAudience, locale: LegalLocale = 'en'): LegalPageInfo[] {
  return LEGAL_SLUGS.map((slug) => ({ slug, title: localised(slug, locale).title, audience: PAGES[slug].audience as LegalAudience })).filter(
    (page) => !audience || page.audience === audience,
  );
}

/** Title, template and the language they are really in: Hebrew where asked for and written, else English. */
function localised(slug: LegalSlug, locale: LegalLocale): { title: string; template: string; locale: LegalLocale } {
  const he = locale === 'he' ? HEBREW[slug] : undefined;
  return he ? { ...he, locale: 'he' } : { title: PAGES[slug].title, template: PAGES[slug].template, locale: 'en' };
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
  /** Default `'en'`. Public pages exist in Hebrew; an internal document stays English. */
  locale?: LegalLocale;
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
  const text = localised(slug, options.locale ?? 'en');
  const ctx = new Ctx(params, text.locale);
  // Every public page ends with the private-service line.
  const closing = page.audience === 'public' ? `\n---\n\n${text.locale === 'he' ? NOT_GOVERNMENT_CLOSING_HE : NOT_GOVERNMENT_CLOSING}\n` : '';
  const body = fill(`${text.template}${closing}`, ctx).replace(/\n{3,}/g, '\n\n');
  // Tokens written directly in a template (fixed lawyer questions) are pending too.
  for (const token of findUnresolved(body)) {
    const fixed = /^\[PENDING (TAL|LAWYER|ACCOUNTANT|APP): (.*)\]$/.exec(token);
    if (fixed) ctx.note(token, fixed[1]!.toLowerCase() as PendingItem['owner'], fixed[2]!);
  }
  const markdown = `${bannerMarkdown(page.audience === 'internal', text.locale)}\n\n${body}`;
  return {
    slug,
    title: text.title,
    audience: page.audience,
    markdown,
    draft: true,
    banner: draftBanner(text.locale).banner,
    pending: ctx.pending,
    contentHash: contentHash(markdown),
  };
}

const NOT_GOVERNMENT_CLOSING = '[BRAND_NAME] is a private service, not a government website. We do not issue visas: the destination government decides.';

const NOT_GOVERNMENT_CLOSING_HE = '[BRAND_NAME] הוא שירות פרטי, לא אתר ממשלתי. אנחנו לא מנפיקים ויזות: ממשלת היעד היא שמחליטה.';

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
   * SHA-256 of `markdown`, and identical to `getLegalPage('collection-notice', params).contentHash` in the
   * same language.
   * This is the one value to store with the consent record: it covers the banner, every statement and
   * the privacy link.
   */
  contentHash: string;
}

/**
 * The data collection notice for the Travelers step: purpose, recipients, whether the data is required,
 * and how to see and correct it. Show it before the first field, because saving starts there.
 */
export function COLLECTION_NOTICE(params: LegalParams, locale: LegalLocale = 'en'): CollectionNotice {
  checkParams(params);
  const ctx = new Ctx(params, locale);
  const { banner, detail } = draftBanner(locale);
  const items = {
    draftNotice: `${banner}. ${detail}`,
    ...Object.fromEntries(Object.entries(locale === 'he' ? COLLECTION_NOTICE_ITEMS_HE : COLLECTION_NOTICE_ITEMS).map(([key, text]) => [key, fill(text, ctx)])),
  } as CollectionNotice['items'];
  const page = getLegalPage('collection-notice', params, { locale });
  return {
    title: page.title,
    draft: true,
    banner,
    items,
    privacyPolicyUrl: fill('[PRIVACY_URL]', ctx),
    markdown: page.markdown,
    pending: page.pending,
    contentHash: page.contentHash,
  };
}

/** One line for footers and headers. */
export function notGovernmentLine(brandName: string, locale: LegalLocale = 'en'): string {
  if (locale === 'he') return NOT_GOVERNMENT_CLOSING_HE.replace('[BRAND_NAME]', () => brandName);
  return `${brandName} is a private service, not a government website. We do not issue visas: the destination government decides.`;
}

export {
  LEGAL_REVIEW_MARKER, SPECIAL_CATEGORY_NOTICE, SPECIAL_CATEGORY_NOTICE_VERSION,
  type SpecialCategoryKind, type SpecialCategoryNotice, type SpecialCategoryNoticeInput,
} from './special-category';
