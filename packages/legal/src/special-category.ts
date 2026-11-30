/**
 * The notice shown before the first religion or health question of a traveler (Tal's decision A,
 * 2026-11-30), with the unticked box the traveler must tick to go on. Draft text: [LEGAL REVIEW].
 *
 * The app shows `items` (or `markdown`), the checkbox with `checkboxLabel`, and stores
 * `SPECIAL_CATEGORY_NOTICE_VERSION` and `contentHash` with the consent record (`recordSpecialCategoryConsent`
 * in @evisa/db). The hash covers the exact text: country, categories, retention values and every marker.
 * Bump the version whenever the template changes.
 */
import { Ctx, DRAFT_BANNER, DRAFT_BANNER_DETAIL, contentHash, fill } from './engine';
import type { LegalParams, PendingItem } from './params';

export const SPECIAL_CATEGORY_NOTICE_VERSION = 1;
/** Shown with the draft text until a lawyer approved it. */
export const LEGAL_REVIEW_MARKER = '[LEGAL REVIEW]';

export type SpecialCategoryKind = 'religion' | 'health';

export interface SpecialCategoryNoticeInput {
  /** Destination name, for example "Vietnam". */
  countryName: string;
  /** What the form asks, from the country config's special-category fields. */
  categories: readonly SpecialCategoryKind[];
}

export interface SpecialCategoryNotice {
  version: number;
  title: string;
  draft: true;
  /** `[LEGAL REVIEW]`: keep it visible with the text until the lawyer signed off. */
  marker: string;
  items: {
    draftNotice: string;
    what: string;
    why: string;
    use: string;
    who: string;
    retention: string;
    choice: string;
    onBehalf: string;
  };
  /** The one unticked box. */
  checkboxLabel: string;
  markdown: string;
  /** SHA-256 of `markdown`: store it with the consent. */
  contentHash: string;
  pending: PendingItem[];
}

const WHAT: Record<SpecialCategoryKind, string> = {
  religion: 'religion',
  health: 'COVID-19 vaccination status, which is health information',
};

const LAWYER_ITEM = {
  owner: 'lawyer' as const,
  what: 'the wording of the religion / health notice and its checkbox; whether explicit consent is the right basis (Amendment 13, GDPR art. 9); consent entered for another adult traveler or a child; how withdrawal works',
};

function joinList(parts: string[]): string {
  return parts.length <= 1 ? (parts[0] ?? '') : `${parts.slice(0, -1).join(', ')} and ${parts[parts.length - 1]}`;
}

/** Text without newlines or brackets from the caller (the country name is ours, but keep the notice clean). */
const plain = (s: string): string => s.replace(/[\r\n[\]<>]+/g, ' ').trim();

export function SPECIAL_CATEGORY_NOTICE(params: LegalParams, input: SpecialCategoryNoticeInput): SpecialCategoryNotice {
  const categories = [...new Set(input.categories)].filter((c): c is SpecialCategoryKind => c in WHAT);
  if (categories.length === 0) throw new Error('SPECIAL_CATEGORY_NOTICE needs at least one category');
  const country = plain(input.countryName);
  if (!country) throw new Error('SPECIAL_CATEGORY_NOTICE needs the country name');
  const ctx = new Ctx(params);
  const what = joinList(categories.map((c) => WHAT[c]));
  const items: SpecialCategoryNotice['items'] = {
    draftNotice: `${LEGAL_REVIEW_MARKER} ${DRAFT_BANNER}. ${DRAFT_BANNER_DETAIL}`,
    what: `The ${country} government's visa form asks for this traveler's ${what}. This is especially sensitive personal data.`,
    why: `We ask only because the government of ${country} requires it on its form. We would not ask otherwise.`,
    use: `We use the answer only to fill in that government's form for this application. We do not use it for anything else, and we never send it by email.`,
    who: `It is seen by the person on our team who files the application (and an administrator if needed), and it is sent to the government of ${country} with the application.`,
    retention: fill(
      'It is stored encrypted with the other answers and deleted on the same schedule: [RETENTION_TRIP] after the trip ends ([RETENTION_REFUSAL] after a refusal), or after [RETENTION_DRAFT] if the order is never paid.',
      ctx,
    ),
    choice: fill(
      'You do not have to agree. Without it we cannot file this application, and you can stop here and not apply: nothing is charged before you pay. You can withdraw your agreement before we file by writing to [SUPPORT_EMAIL]; we then delete the answer and cannot file the application.',
      ctx,
    ),
    onBehalf: 'If you are filling this in for someone else, tick the box only if you are their parent or legal guardian, or they asked you to apply for them and agree.',
  };
  ctx.note(LEGAL_REVIEW_MARKER, LAWYER_ITEM.owner, LAWYER_ITEM.what);
  const title = 'Before the religion or health question';
  const checkboxLabel = 'I agree that you collect this to file my application.';
  const markdown = [
    `> **${LEGAL_REVIEW_MARKER} ${DRAFT_BANNER}.** ${DRAFT_BANNER_DETAIL}`,
    `# ${title}`,
    `**What we ask.** ${items.what}`,
    `**Why.** ${items.why}`,
    `**What we use it for.** ${items.use}`,
    `**Who sees it.** ${items.who}`,
    `**How long we keep it.** ${items.retention}`,
    `**Your choice.** ${items.choice}`,
    `**For another traveler.** ${items.onBehalf}`,
    `Checkbox (unticked): ${checkboxLabel}`,
    `Notice version ${SPECIAL_CATEGORY_NOTICE_VERSION}.`,
  ].join('\n\n') + '\n';
  return { version: SPECIAL_CATEGORY_NOTICE_VERSION, title, draft: true, marker: LEGAL_REVIEW_MARKER, items, checkboxLabel, markdown, contentHash: contentHash(markdown), pending: ctx.pending };
}
