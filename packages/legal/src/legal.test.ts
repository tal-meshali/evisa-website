import { describe, expect, it } from 'vitest';
import {
  COLLECTION_NOTICE,
  APPROVAL_ITEMS,
  DRAFT_BANNER,
  isPublicLegalSlug,
  LEGAL_SLUGS,
  contentHash,
  findUnresolved,
  getLegalPage,
  isLegalSlug,
  listLegalPages,
  notGovernmentLine,
  type LegalParams,
  type LegalSlug,
  SPECIAL_CATEGORY_NOTICE,
  SPECIAL_CATEGORY_NOTICE_VERSION,
} from './index';
import * as EN from './pages/public';
import * as HE from './pages/public.he';

/** The same shape and values as POLICY in @evisa/core today: placeholders and open decisions included. */
const POLICY_LIKE: LegalParams = {
  brand: {
    name: 'Discovery Visas',
    placeholder: true,
    legalName: '[COMPANY LEGAL NAME]',
    companyNumber: '[COMPANY NUMBER]',
    address: '[REGISTERED ADDRESS]',
    supportEmail: 'support@example.test',
    domain: 'example.test',
  },
  retention: { afterTripEndDays: 30, afterRefusalDays: 90, unpaidDraftDays: 30, accountingRecordYears: 7 },
  refunds: { onGovernmentRefusal: 'service_fee_kept_one_free_refiling_if_fixable', onOurError: 'full_refund', absorbGovernmentFeeChangeUpToPct: 10 },
  vat: { ratePct: 18, appliesToServiceFee: true, appliesToGovernmentFee: null },
  chargeCurrency: 'ILS',
};

/** Everything decided. Numbers are deliberately unusual so a hard-coded default would show. */
const FULL: LegalParams = {
  brand: { name: 'Testbrand', legalName: 'Testbrand Travel Ltd', companyNumber: 'TEST-0001', address: '1 Example Street, Testville', supportEmail: 'help@testbrand.test', domain: 'testbrand.test' },
  retention: { afterTripEndDays: 41, afterRefusalDays: 97, unpaidDraftDays: 23, accountingRecordYears: 9 },
  refunds: { onGovernmentRefusal: 'service_fee_kept_one_free_refiling_if_fixable', onOurError: 'full_refund', absorbGovernmentFeeChangeUpToPct: 13 },
  vat: { ratePct: 18, appliesToServiceFee: true, appliesToGovernmentFee: false },
  chargeCurrency: 'ILS',
  lastUpdated: '2026-12-01',
  passportsServed: ['Israeli'],
  hostingRegion: 'the European Union (Frankfurt, Germany)',
  applicationEmail: 'agency_mailbox',
  refilingGovernmentFee: 'traveler_pays',
  cancellation: { beforeFiling: 'Test wording for cancelling before filing.', afterFiling: 'Test wording for cancelling after filing.' },
  privacyOfficer: { name: 'Test Officer', email: 'privacy@testbrand.test' },
  dataRequestResponseDays: 21,
  governingLawAndCourts: 'Test wording for governing law.',
  liabilityClause: 'Test wording for liability.',
  subProcessors: {
    gateway: { name: 'Test Gateway', location: 'Israel' },
    invoicing: { name: 'Test Invoices', location: 'Israel' },
    hosting: { name: 'Test Host', location: 'Germany' },
    storage: { name: 'Test Storage', location: 'Germany' },
    email: { name: 'Test Mail', location: 'Ireland' },
  },
  countries: [
    { name: 'Sri Lanka', officialUrl: 'https://official.example.test/lk', governmentFeeText: 'Free', serviceFeeText: '₪149 per traveler' },
    { name: 'Morocco', officialUrl: 'https://official.example.test/ma' },
  ],
  accessibility: { standard: 'Test wording for the accessibility standard.', lastReviewed: '2026-11-15', knownLimitations: [] },
  incident: { leadName: 'Test Lead', leadContact: 'lead@testbrand.test', lawyerContact: 'lawyer@lawfirm.test' },
  confirmed: { retention: true, refunds: true, vat: true, marketsServed: true },
  notDirectedAtEu: true,
  approved: {
    legallyRequired: 'Approved test wording about whether the data is required.',
    minimumAge: 'Approved test wording about age.',
    governmentFeeAfterRefusal: 'Approved test wording about the government fee after a refusal.',
    duplicatePayment: 'Approved test wording about paying twice.',
    limitedRecordDeletion: 'Approved test wording about deleting the limited record.',
    termsVersion: 'Approved test wording about the terms version.',
    privacyLawFraming: true,
    refundMethod: 'Approved test wording about how refunds are paid.',
    subProcessorUpdates: 'Approved test wording about updating the list.',
    specialCategoryData: true,
  },
};

/** Fixed lawyer questions written into the internal documents. No parameter resolves them. */
const ALWAYS_PENDING: Partial<Record<LegalSlug, RegExp[]>> = {
  'breach-runbook': [/^\[PENDING LAWYER: whether, when and how an incident must be reported/, /^\[PENDING LAWYER: when affected people must be told/],
  'data-requests': [/^\[PENDING LAWYER: how to verify and answer a request from someone who is not the account holder\]$/, /^\[PENDING LAWYER: which of these requests are legal rights/],
};

/** Reads any page, saying out loud which audience it is for. */
const page = (slug: LegalSlug, params: LegalParams) =>
  getLegalPage(slug, params, { audience: listLegalPages().find((p) => p.slug === slug)!.audience });
const pages = (params: LegalParams) => LEGAL_SLUGS.map((slug) => [slug, page(slug, params)] as const);

describe('page list', () => {
  it('has every page the plan names, with the internal ones marked', () => {
    expect(listLegalPages().map((p) => p.slug)).toEqual([
      'terms', 'privacy', 'refunds', 'pricing', 'sub-processors', 'accessibility', 'not-government', 'collection-notice', 'breach-runbook', 'data-requests',
    ]);
    expect(listLegalPages('internal').map((p) => p.slug)).toEqual(['breach-runbook', 'data-requests']);
    expect(listLegalPages('public')).toHaveLength(8);
    expect(isLegalSlug('privacy')).toBe(true);
    expect(isLegalSlug('constructor')).toBe(false);
    expect(() => getLegalPage('nope' as never, FULL)).toThrow(/Unknown legal page/);
    expect(() => getLegalPage('terms', {} as never)).toThrow(/brand/);
  });
});

describe.each([['policy placeholders', POLICY_LIKE], ['full parameters', FULL]] as const)('every page with %s', (_name, params) => {
  it.each(pages(params))('%s is a draft that starts with the banner', (slug, page) => {
    expect(page.draft).toBe(true);
    expect(page.banner).toBe('Draft, not reviewed by a lawyer');
    expect(page.markdown.startsWith(`> **${DRAFT_BANNER}.**`)).toBe(true);
    expect(page.markdown.split('\n')[0]).toMatch(/not legal or tax advice/);
    expect(page.markdown).toContain(`# `);
    expect(page.title.length).toBeGreaterThan(5);
    expect(page.contentHash).toMatch(/^[0-9a-f]{64}$/);
    if (page.audience === 'internal') expect(page.markdown.split('\n')[0]).toContain('Internal document: do not publish.');
    expect(slug).toBe(page.slug);
  });

  it.each(pages(params))('%s leaves no bracketed token that is not listed as pending', (_slug, page) => {
    const listed = new Set(page.pending.map((i) => i.token));
    for (const token of findUnresolved(page.markdown)) expect(listed.has(token), token).toBe(true);
    for (const item of page.pending) {
      expect(page.markdown, item.token).toContain(item.token);
      expect(['tal', 'lawyer', 'accountant', 'app']).toContain(item.owner);
      expect(item.what.length).toBeGreaterThan(3);
    }
    // No raw template token such as [BRAND_NAME] survives.
    expect(page.markdown).not.toMatch(/\[[A-Z][A-Z0-9]*_[A-Z0-9_]*\]/);
    expect(page.markdown).not.toMatch(/undefined|null|NaN|\[object/);
  });
});

describe('with full parameters', () => {
  it.each(pages(FULL))('%s has nothing unresolved except the fixed lawyer questions', (slug, page) => {
    const expected = ALWAYS_PENDING[slug] ?? [];
    const unresolved = findUnresolved(page.markdown);
    expect(unresolved).toHaveLength(expected.length);
    for (const pattern of expected) expect(unresolved.some((t) => pattern.test(t)), String(pattern)).toBe(true);
    expect(page.pending.map((i) => i.token).sort()).toEqual([...unresolved].sort());
    expect(page.markdown).not.toContain('PLACEHOLDER');
  });

  it('public pages carry the company details from the parameters', () => {
    for (const slug of ['terms', 'privacy', 'refunds', 'pricing', 'accessibility', 'not-government'] as const) {
      const md = getLegalPage(slug, FULL).markdown;
      expect(md, slug).toContain('Testbrand Travel Ltd');
      expect(md, slug).toContain('TEST-0001');
      expect(md, slug).not.toContain('Discovery Visas');
    }
  });
});

describe('with today\'s policy placeholders', () => {
  it('flags the company placeholders and the open decisions by owner', () => {
    const privacy = getLegalPage('privacy', POLICY_LIKE);
    const tokens = privacy.pending.map((i) => i.token);
    expect(tokens).toEqual(expect.arrayContaining(['[COMPANY LEGAL NAME]', '[COMPANY NUMBER]', '[REGISTERED ADDRESS]', 'Discovery Visas']));
    expect(privacy.pending.filter((i) => i.owner === 'lawyer').map((i) => i.what)).toEqual(
      expect.arrayContaining([expect.stringMatching(/privacy officer/), expect.stringMatching(/days within which we answer/)]),
    );
    expect(privacy.pending.filter((i) => i.owner === 'tal').map((i) => i.what)).toEqual(
      expect.arrayContaining([expect.stringMatching(/decision 9/), expect.stringMatching(/decision 3/), expect.stringMatching(/decision 6/)]),
    );
  });

  it('flags the government fee VAT as pending the accountant, never as a fact', () => {
    for (const slug of ['pricing', 'terms'] as const) {
      const page = getLegalPage(slug, POLICY_LIKE);
      expect(page.pending.some((i) => i.owner === 'accountant' && /VAT applies to the government fee/.test(i.what)), slug).toBe(true);
      expect(page.markdown).toContain('[PENDING ACCOUNTANT: how VAT applies to the government fee we pass on, and which document covers it]');
      expect(page.markdown).toContain('The service fee includes VAT at 18%. [PENDING ACCOUNTANT: confirm the VAT rate');
      expect(page.markdown).not.toMatch(/no VAT is added to it/);
    }
    expect(getLegalPage('pricing', FULL).markdown).toContain('The government fee is passed on at cost and no VAT is added to it.');
    expect(getLegalPage('pricing', { ...FULL, vat: { ratePct: 17, appliesToServiceFee: true, appliesToGovernmentFee: true } }).markdown).toContain(
      'The government fee includes VAT at 17%.',
    );
    expect(getLegalPage('pricing', { ...FULL, vat: { ratePct: 18, appliesToServiceFee: null, appliesToGovernmentFee: null } }).markdown).toContain(
      '[PENDING ACCOUNTANT: how VAT applies to the service fee]',
    );
  });

  it('lists every sub-processor as to be chosen', () => {
    const page = getLegalPage('sub-processors', POLICY_LIKE);
    for (const purpose of ['Payment gateway', 'Invoicing', 'Hosting and database', 'File storage', 'Email delivery']) {
      expect(page.markdown).toMatch(new RegExp(`\\| ${purpose} \\| \\[PENDING TAL: ${purpose.toLowerCase()} provider: to be chosen\\] \\| To be chosen \\|`));
    }
    expect(page.pending.filter((i) => /to be chosen/.test(i.what))).toHaveLength(5);
    expect(page.markdown).toContain('runs on our own server');
    const chosen = getLegalPage('sub-processors', FULL).markdown;
    expect(chosen).toContain('| Payment gateway | Test Gateway | Israel |');
    expect(chosen).not.toContain('To be chosen');
  });
});

describe('retention numbers come from parameters', () => {
  const retentionPages = ['privacy', 'collection-notice', 'data-requests'] as const;

  it.each(retentionPages)('%s shows the given numbers', (slug) => {
    const md = page(slug, FULL).markdown;
    expect(md).toContain('41 days');
    expect(md).toContain('97 days');
    expect(md).toContain('23 days');
    if (slug !== 'collection-notice') expect(md).toContain('9 years');
    expect(md).not.toMatch(/\b(30|90) days\b|\b7 years\b/);
    if (slug !== 'data-requests') expect(md).not.toContain('[PENDING');
  });

  it('changes when the parameters change, on every page', () => {
    const other = { ...FULL, retention: { afterTripEndDays: 1, afterRefusalDays: 365, unpaidDraftDays: 14, accountingRecordYears: 1 } };
    const privacy = getLegalPage('privacy', other).markdown;
    expect(privacy).toContain('deleted 1 day after the trip ends');
    expect(privacy).toContain('deleted 365 days after the refusal');
    expect(privacy).toContain('deleted after 14 days');
    expect(privacy).toContain('kept for 1 year:');
    expect(privacy).not.toMatch(/41 days|97 days|23 days|9 years/);
    for (const slug of LEGAL_SLUGS) {
      const md = page(slug, { ...FULL, retention: { afterTripEndDays: 501, afterRefusalDays: 502, unpaidDraftDays: 503, accountingRecordYears: 504 } }).markdown;
      // No retention figure is hard-coded anywhere: the only day and year counts are the parameters.
      const counts = [...md.matchAll(/\b(\d+) (?:days?|years?)\b/g)].map((m) => Number(m[1]));
      for (const n of counts) expect([501, 502, 503, 504, 21], `${slug}: ${n}`).toContain(n);
    }
  });

  it('a missing number is pending, not a default', () => {
    const page = getLegalPage('privacy', { ...FULL, retention: { ...FULL.retention, afterTripEndDays: undefined as never } });
    expect(page.markdown).toContain('[PENDING TAL: days kept after the trip ends (decision 5)]');
  });

  it('discloses the limited record kept for the accounting period', () => {
    const md = getLegalPage('privacy', FULL).markdown;
    expect(md).toMatch(/A limited record, kept for 9 years:\*\* the lead traveler's name, the payer's name and email address, the invoice and payment records, the record of the declarations/);
    expect(md).toContain('contains no passport scans, photos or documents');
  });
});

describe('refund and cancellation policy', () => {
  it('follows the refund parameters', () => {
    const md = getLegalPage('refunds', FULL).markdown;
    expect(md).toContain('We keep the service fee, because the work of checking and filing was done.');
    expect(md).toContain('we file the application again once with no second service fee');
    expect(md).toContain('you pay that government fee');
    expect(md).toContain('We refund both the government fee and the service fee in full.');
    expect(md).toContain('up to 13% of the government fee');
    expect(md).not.toContain('10%');
    expect(md).toContain('Test wording for cancelling before filing.');
    expect(md).toContain('per traveler and per fee');
    // Tal 2026-12-01: no refund when the government is slower than its urgent track.
    expect(md).toContain('If it takes longer than the time it states for its urgent track, no fee is refunded for that.');
  });

  it('leaves the lawyer and owner questions visibly open with the policy defaults', () => {
    const page = getLegalPage('refunds', POLICY_LIKE);
    expect(page.markdown).toContain('up to 10% [PENDING TAL: confirm the refund rules and the fee-change threshold: plan default, not yet decided (decision 4)] of the government fee');
    expect(page.markdown).toContain('[PENDING LAWYER: what is refunded when the customer cancels before filing, including any cancellation fee]');
    expect(page.markdown).toContain('[PENDING LAWYER: what, if anything, is refunded when the customer cancels after filing]');
    expect(page.markdown).toContain('[PENDING TAL: who pays the government fee of the free refiling (decision 4)]');
    expect(page.markdown).not.toMatch(/5%|NIS 100|14 days/);
  });

  it('does not invent wording for an unknown rule', () => {
    const page = getLegalPage('refunds', { ...FULL, refunds: { ...FULL.refunds, onGovernmentRefusal: 'something_new', onOurError: 'other' } });
    expect(page.pending.filter((i) => /has no wording yet/.test(i.what))).toHaveLength(2);
    expect(page.markdown).toContain('[PENDING TAL: refund rule on government refusal "something_new" has no wording yet (decision 4)]');
  });
});

describe('pricing explainer', () => {
  it('explains the two fees and shows the official do-it-yourself link beside ours', () => {
    const md = getLegalPage('pricing', FULL).markdown;
    expect(md).toContain('**Government fee.**');
    expect(md).toContain('**Service fee.**');
    expect(md).toContain('We never combine them into one price.');
    expect(md).toContain('| Sri Lanka | Free | ₪149 per traveler | <https://official.example.test/lk> |');
    expect(md).toContain('| Morocco | Shown on the country page | Shown on the country page | <https://official.example.test/ma> |');
    expect(md).toContain('pay only the government fee');
    expect(md).toContain('Israeli new shekels (ILS)');
    expect(md).toContain('We add no margin to the government fee.');
    expect(md).toContain('we still show the line, as zero');
  });

  it('flags the table when the app passes no countries', () => {
    const page = getLegalPage('pricing', POLICY_LIKE);
    expect(page.pending.some((i) => i.owner === 'app' && /official application link/.test(i.what))).toBe(true);
  });
});

describe('private service wording', () => {
  it('S9: says it is a private service, not a government website, on every public page (no filter)', () => {
    const publicPages = listLegalPages('public');
    expect(publicPages.map((p) => p.slug)).toEqual(expect.arrayContaining(['sub-processors', 'accessibility']));
    for (const params of [FULL, POLICY_LIKE]) {
      for (const { slug } of publicPages) {
        const md = getLegalPage(slug, params).markdown;
        expect(md, slug).toMatch(/is a private service, not a government website\. We do not issue visas: the destination government decides\./);
        expect(md.trimEnd().endsWith('the destination government decides.'), slug).toBe(true);
      }
    }
    const notice = getLegalPage('not-government', FULL).markdown;
    expect(notice).toContain('We do not issue visas');
    expect(notice).toContain('The government of the destination decides every application.');
    expect(notice).toContain('Testbrand Travel Ltd, company number TEST-0001, 1 Example Street, Testville');
    expect(notGovernmentLine('Testbrand')).toBe('Testbrand is a private service, not a government website. We do not issue visas: the destination government decides.');
  });

  it('frames the privacy law as the plan does and makes no further legal claims', () => {
    const md = getLegalPage('privacy', FULL).markdown;
    expect(md).toContain('Israeli Privacy Protection Law, including its Amendment 13, which has been in force since 14 August 2025');
    expect(md).toContain('especially sensitive data');
    expect(md).toContain('It is not directed at people in the European Union.');
    expect(md).not.toContain('[PENDING');
    for (const slug of listLegalPages('public').map((p) => p.slug)) {
      expect(getLegalPage(slug, FULL).markdown, slug).not.toMatch(/GDPR|NIS 10,000|statutory damages|we guarantee approval|guaranteed approval|100% success|official partner/i);
    }
  });

  it('discloses the email address used on government applications in the terms and the privacy policy', () => {
    for (const slug of ['terms', 'privacy'] as const) {
      expect(getLegalPage(slug, FULL).markdown, slug).toContain('we put an email address that we operate for your order on the government application');
      expect(getLegalPage(slug, { ...FULL, applicationEmail: 'traveler_email' }).markdown, slug).toContain('We put your own email address on the government application.');
      expect(getLegalPage(slug, POLICY_LIKE).markdown, slug).toContain('[PENDING TAL: which email address is used on government applications (decision 3)]');
    }
  });
});

describe('COLLECTION_NOTICE', () => {
  it('covers purpose, recipients, whether required, and access and correction', () => {
    const notice = COLLECTION_NOTICE(FULL);
    expect(notice.draft).toBe(true);
    expect(notice.banner).toBe('Draft, not reviewed by a lawyer');
    expect(notice.items.purpose).toMatch(/check, prepare and file the visa application/);
    expect(notice.items.recipients).toMatch(/government of the destination you chose/);
    expect(notice.items.recipients).toMatch(/our staff/);
    expect(notice.items.recipients).toMatch(/sub-processors list/);
    expect(notice.items.required).toMatch(/Without them we cannot file/);
    expect(notice.items.accessAndCorrection).toMatch(/see and correct your details/);
    expect(notice.items.accessAndCorrection).toContain('help@testbrand.test');
    expect(notice.items.saving).toContain('41 days');
    expect(notice.items.saving).toContain('97 days');
    expect(notice.items.saving).toContain('23 days');
    expect(notice.items.controller).toContain('Testbrand Travel Ltd');
    expect(notice.privacyPolicyUrl).toBe('/legal/privacy');
    expect(notice.pending).toEqual([]);
    expect(Object.keys(notice.items)[0]).toBe('draftNotice');
    expect(notice.items.draftNotice).toMatch(/^Draft, not reviewed by a lawyer\. .*not legal or tax advice/);
    expect(notice.items.required).toContain('Approved test wording about whether the data is required.');
    for (const [key, text] of Object.entries(notice.items)) {
      expect(findUnresolved(text)).toEqual([]);
      if (key !== 'draftNotice') expect(notice.markdown).toContain(text); // the markdown carries the banner in bold instead
    }
  });

  it('has a hash that changes with the wording, for the consent record', () => {
    const a = COLLECTION_NOTICE(FULL);
    const b = COLLECTION_NOTICE({ ...FULL, retention: { ...FULL.retention, afterTripEndDays: 42 } });
    expect(a.contentHash).toMatch(/^[0-9a-f]{64}$/);
    expect(COLLECTION_NOTICE(FULL).contentHash).toBe(a.contentHash);
    expect(b.contentHash).not.toBe(a.contentHash);
  });

  it('keeps placeholders visible and listed with today\'s policy values', () => {
    const notice = COLLECTION_NOTICE(POLICY_LIKE);
    expect(notice.items.controller).toContain('[COMPANY LEGAL NAME]');
    expect(notice.pending.map((i) => i.token)).toEqual(expect.arrayContaining(['[COMPANY LEGAL NAME]', '[COMPANY NUMBER]', '[REGISTERED ADDRESS]']));
    expect(notice.items.saving).toContain('30 days [PENDING TAL: confirm the retention periods: plan default, not yet decided (decision 5)] after the trip ends (90 days [PENDING TAL:');
    expect(notice.pending.some((i) => /decision 5/.test(i.what))).toBe(true);
  });
});

describe('internal documents', () => {
  it('breach runbook has contacts, steps and a record template, with no passport data in tickets', () => {
    const md = page('breach-runbook', FULL).markdown;
    for (const heading of ['## Contacts', '## Step 1: contain', '## Step 2: assess', '## Step 3: notify', '## Step 4: recover', '## Step 5: learn', '## Incident record template']) {
      expect(md).toContain(heading);
    }
    expect(md).toContain('| Incident lead | Test Lead | lead@testbrand.test |');
    expect(md).toContain('Never paste passport numbers');
    expect(md).toContain('keep it for 9 years');
  });

  it('data request procedure covers the four request types and identity', () => {
    const md = page('data-requests', FULL).markdown;
    for (const part of ['**See the data (access).**', '**Correct the data.**', '**Delete early.**', '**Export.**', '## Step 2: confirm who is asking']) {
      expect(md).toContain(part);
    }
    expect(md).toContain('Answer within 21 days');
    expect(md).toContain('Never ask for, or accept, a passport scan by email');
  });
});

describe('review B2: plan defaults are not printed as settled', () => {
  it('raw POLICY values list decisions 1, 4, 5 and 6 as pending on every page that shows them', () => {
    const shows: Record<string, { slugs: LegalSlug[]; what: RegExp; owner: string }> = {
      'decision 5 (retention)': { slugs: ['privacy', 'collection-notice', 'data-requests', 'breach-runbook'], what: /decision 5/, owner: 'tal' },
      'decision 4 (refund rules)': { slugs: ['refunds', 'pricing'], what: /refund rules and the fee-change threshold.*decision 4/, owner: 'tal' },
      'decision 1 (VAT)': { slugs: ['terms', 'pricing'], what: /confirm the VAT rate.*decision 1/, owner: 'accountant' },
      'decision 6 (markets served)': { slugs: ['privacy'], what: /European Union.*decision 6/, owner: 'tal' },
    };
    for (const [name, { slugs, what, owner }] of Object.entries(shows)) {
      for (const slug of slugs) {
        const rendered = page(slug, POLICY_LIKE);
        const item = rendered.pending.find((i) => what.test(i.what));
        expect(item, `${name} on ${slug}`).toBeDefined();
        expect(item!.owner, `${name} on ${slug}`).toBe(owner);
        expect(rendered.markdown, `${name} on ${slug}`).toContain(item!.token);
      }
    }
  });

  it('the reviewer\'s sentences no longer render as plain fact with raw POLICY values', () => {
    const privacy = getLegalPage('privacy', POLICY_LIKE).markdown;
    for (const settled of [/deleted 30 days after the trip ends/, /deleted 90 days after the refusal/, /deleted after 30 days\./, /kept for 7 years:/, /It is not directed at people in the European Union/]) {
      expect(privacy).not.toMatch(settled);
    }
    expect(privacy).toContain('deleted 30 days [PENDING TAL: confirm the retention periods: plan default, not yet decided (decision 5)] after the trip ends');
    expect(privacy).toContain('[PENDING TAL: whether the service is directed at people in the European Union, and whether the policy may say so (decision 6)]');
    const refunds = getLegalPage('refunds', POLICY_LIKE).markdown;
    expect(refunds).toMatch(/We keep the service fee, because the work of checking and filing was done\..*\[PENDING TAL: confirm the refund rules/);
    expect(refunds).toMatch(/We refund both the government fee and the service fee in full\. \[PENDING TAL: confirm the refund rules/);
    expect(refunds).not.toMatch(/up to 10% of the government fee/);
    for (const slug of ['terms', 'pricing'] as const) {
      expect(getLegalPage(slug, POLICY_LIKE).markdown, slug).not.toMatch(/The service fee includes VAT at 18%\.(?! \[PENDING ACCOUNTANT)/);
    }
    expect(getLegalPage('data-requests', POLICY_LIKE, { audience: 'internal' }).markdown).toMatch(/30 days \[PENDING TAL: confirm the retention periods/);
  });

  it('each confirmed flag clears only its own group', () => {
    const only = (confirmed: LegalParams['confirmed']) => ({ ...POLICY_LIKE, confirmed });
    const has = (params: LegalParams, slug: LegalSlug, what: RegExp) => getLegalPage(slug, params).pending.some((i) => what.test(i.what));
    expect(has(only({ retention: true }), 'privacy', /confirm the retention periods/)).toBe(false);
    expect(has(only({ retention: true }), 'refunds', /confirm the refund rules/)).toBe(true);
    expect(has(only({ refunds: true }), 'refunds', /confirm the refund rules/)).toBe(false);
    expect(has(only({ refunds: true }), 'pricing', /confirm the VAT rate/)).toBe(true);
    expect(has(only({ vat: true }), 'pricing', /confirm the VAT rate/)).toBe(false);
    expect(has(only({ vat: true }), 'pricing', /how VAT applies to the government fee/)).toBe(true); // still null in POLICY
    expect(getLegalPage('privacy', only({ retention: true })).markdown).toContain('deleted 30 days after the trip ends');
    for (const flag of [undefined, null, {}, { retention: false }, { retention: 'yes' as never }]) {
      expect(has(only(flag as never), 'privacy', /confirm the retention periods/), JSON.stringify(flag)).toBe(true);
    }
  });

  it('the EU sentence is a parameter: pending by default, a marked default when unconfirmed, absent when false', () => {
    const eu = (patch: Partial<LegalParams>) => getLegalPage('privacy', { ...FULL, ...patch });
    expect(eu({ notDirectedAtEu: null }).pending.map((i) => i.what)).toEqual([expect.stringMatching(/European Union/)]);
    expect(eu({ notDirectedAtEu: undefined }).markdown).not.toMatch(/It is not directed at people/);
    expect(eu({ notDirectedAtEu: false }).markdown).not.toMatch(/directed at people/);
    expect(eu({ notDirectedAtEu: false }).pending).toEqual([]);
    const unconfirmed = eu({ confirmed: { ...FULL.confirmed, marketsServed: false } });
    expect(unconfirmed.markdown).toContain('It is not directed at people in the European Union. [PENDING TAL: confirm who the service is offered to');
    expect(unconfirmed.markdown).toContain('Israeli [PENDING TAL: confirm who the service is offered to');
  });
});

describe('review S8: internal documents need an explicit audience', () => {
  it('a public fetch of an internal slug throws, so a /legal/[slug] route cannot publish it', () => {
    for (const slug of ['breach-runbook', 'data-requests'] as const) {
      expect(isLegalSlug(slug)).toBe(true); // the reviewer's guard passes ...
      expect(() => getLegalPage(slug, FULL), slug).toThrow(/internal document/); // ... and the fetch now refuses
      expect(() => getLegalPage(slug, FULL, {}), slug).toThrow(/internal document/);
      expect(() => getLegalPage(slug, FULL, { audience: 'public' }), slug).toThrow(/internal document/);
      expect(isPublicLegalSlug(slug)).toBe(false);
      expect(getLegalPage(slug, FULL, { audience: 'internal' }).audience).toBe('internal');
    }
    for (const { slug } of listLegalPages('public')) {
      expect(isPublicLegalSlug(slug)).toBe(true);
      expect(getLegalPage(slug, FULL).audience).toBe('public');
      expect(() => getLegalPage(slug, FULL, { audience: 'internal' }), slug).toThrow(/public page/);
    }
    expect(isPublicLegalSlug('constructor')).toBe(false);
  });
});

describe('review S10: unconfirmed legal statements are pending, not fact', () => {
  const all = () => LEGAL_SLUGS.map((slug) => page(slug, POLICY_LIKE).markdown).join('\n');

  it('none of the 14 sentences renders as plain fact', () => {
    const md = all();
    const gone = [
      /You are not legally required to give us/,
      /You must be an adult to place an order/,
      /Governments do not normally return their fee/,
      /Once we have filed, the government fee has been paid/,
      /A duplicate payment is refunded in full/,
      /is not our mistake/,
      /We cannot delete the limited record/,
      /The version that applies to an order is the one shown when you paid/,
      /Refunds go back to the payment method you used/,
      /depends on your card issuer/,
      /We update this page before a new provider starts/,
      /Every form can be completed with a keyboard/,
      /Colour is never the only way/,
      /Our working rule from the plan/,
      /reported to the Authority immediately/,
      /The plan treats seeing and correcting/,
    ];
    for (const sentence of gone) expect(md).not.toMatch(sentence);
    // The privacy-law sentence stays as a draft, with a lawyer marker until approved.
    expect(md).toMatch(/We treat passport scans, photos and the answers you give for a visa form as especially sensitive data and protect them accordingly\. \[PENDING LAWYER: confirm the law's name/);
    expect(md).toContain('They have not yet been checked in an accessibility review');
  });

  it('each one is a listed pending item with an owner, and approved wording replaces it', () => {
    const where: Record<keyof typeof APPROVAL_ITEMS, LegalSlug[]> = {
      legallyRequired: ['privacy', 'collection-notice'],
      minimumAge: ['terms'],
      governmentFeeAfterRefusal: ['refunds'],
      duplicatePayment: ['refunds'],
      limitedRecordDeletion: ['privacy'],
      termsVersion: ['terms'],
      privacyLawFraming: ['privacy'],
      refundMethod: ['refunds'],
      subProcessorUpdates: ['sub-processors'],
      specialCategoryData: ['privacy'],
    };
    for (const [key, slugs] of Object.entries(where) as [keyof typeof APPROVAL_ITEMS, LegalSlug[]][]) {
      for (const slug of slugs) {
        const draft = getLegalPage(slug, POLICY_LIKE);
        const item = draft.pending.find((i) => i.what === APPROVAL_ITEMS[key].what);
        expect(item, `${key} on ${slug}`).toBeDefined();
        expect(item!.owner).toBe(APPROVAL_ITEMS[key].owner);
        expect(draft.markdown).toContain(item!.token);
        const approved = getLegalPage(slug, { ...POLICY_LIKE, approved: { [key]: `Approved wording for ${key}.` } });
        expect(approved.pending.some((i) => i.what === APPROVAL_ITEMS[key].what), `${key} on ${slug}`).toBe(false);
        expect(approved.markdown).toContain(`Approved wording for ${key}.`);
      }
    }
    expect(COLLECTION_NOTICE(POLICY_LIKE).items.required).toMatch(/^\[PENDING LAWYER: whether the traveler is legally required/);
  });
});

describe('review S11 and nits', () => {
  it('S11: the hash is SHA-256, and the notice and its page have the same hash', () => {
    const notice = COLLECTION_NOTICE(FULL);
    const noticePage = getLegalPage('collection-notice', FULL);
    expect(notice.contentHash).toMatch(/^[0-9a-f]{64}$/);
    expect(notice.contentHash).toBe(noticePage.contentHash);
    expect(notice.markdown).toBe(noticePage.markdown);
    // Known SHA-256 test vector.
    expect(contentHash('abc')).toBe('ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad');
  });

  it('nit: a currency other than ILS is pending, not printed', () => {
    const terms = getLegalPage('terms', { ...FULL, chargeCurrency: 'USD' });
    expect(terms.markdown).not.toContain('You pay one amount in USD');
    expect(terms.pending.map((i) => i.what)).toEqual([expect.stringMatching(/charge currency is not ILS/)]);
  });

  it('nit: fractional or non-numeric periods are pending, not printed', () => {
    for (const afterTripEndDays of [30.5, Number.NaN, -1, '30' as never, Infinity]) {
      const privacy = getLegalPage('privacy', { ...FULL, retention: { ...FULL.retention, afterTripEndDays } });
      expect(privacy.markdown, String(afterTripEndDays)).not.toMatch(/30\.5 days|NaN|Infinity|-1 days/);
      expect(privacy.pending.some((i) => /days kept after the trip ends/.test(i.what)), String(afterTripEndDays)).toBe(true);
    }
    expect(getLegalPage('privacy', { ...FULL, dataRequestResponseDays: 2.5 }).markdown).not.toContain('2.5 days');
  });

  it('nit: country names and links cannot break the table or add a script link', () => {
    const pricing = getLegalPage('pricing', {
      ...FULL,
      countries: [
        { name: 'X | <script>alert(1)</script>', officialUrl: 'javascript:alert(1)', governmentFeeText: 'a | b', serviceFeeText: '<b>x</b>' },
        { name: 'Morocco', officialUrl: 'https://official.example.test/ma' },
        { name: 'Bad', officialUrl: 'https://official.example.test/a b' },
      ],
    });
    expect(pricing.markdown).not.toMatch(/<script>|<b>|javascript:/);
    expect(pricing.markdown).toContain('| X \\| &lt;script&gt;alert(1)&lt;/script&gt; | a \\| b | &lt;b&gt;x&lt;/b&gt; | [PENDING APP: official application link for X');
    expect(pricing.markdown).toContain('| Morocco | Shown on the country page | Shown on the country page | <https://official.example.test/ma> |');
    expect(pricing.pending.filter((i) => i.owner === 'app')).toHaveLength(2);
    for (const row of pricing.markdown.split('\n').filter((l) => l.startsWith('| ') && !l.includes('PENDING'))) {
      expect(row.replace(/\\\|/g, '').split('|')).toHaveLength(6);
    }
    const noticeUrl = COLLECTION_NOTICE({ ...FULL, privacyPolicyUrl: 'javascript:alert(1)' });
    expect(noticeUrl.markdown).not.toContain('javascript:');
    expect(noticeUrl.privacyPolicyUrl).toMatch(/^\[PENDING APP: privacy policy address/);
    expect(COLLECTION_NOTICE({ ...FULL, privacyPolicyUrl: '/en/legal/privacy' }).privacyPolicyUrl).toBe('/en/legal/privacy');
  });
});

describe('SPECIAL_CATEGORY_NOTICE (Tal, 2026-11-30: religion and health answers with explicit consent)', () => {
  it('says what is asked, why, the use, who sees it, retention and the choice not to apply, with the [LEGAL REVIEW] marker', () => {
    const n = SPECIAL_CATEGORY_NOTICE(FULL, { countryName: 'Vietnam', categories: ['religion'] });
    expect(n.version).toBe(SPECIAL_CATEGORY_NOTICE_VERSION);
    expect(n.draft).toBe(true);
    expect(n.marker).toBe('[LEGAL REVIEW]');
    expect(n.items.draftNotice.startsWith('[LEGAL REVIEW] Draft, not reviewed by a lawyer')).toBe(true);
    expect(n.items.what).toMatch(/Vietnam government's visa form asks for this traveler's religion/);
    expect(n.items.why).toMatch(/requires it/);
    expect(n.items.use).toMatch(/only to fill in that government's form/);
    expect(n.items.who).toMatch(/person on our team who files the application/);
    expect(n.items.retention).toContain('41 days');
    expect(n.items.retention).toContain('97 days');
    expect(n.items.retention).toMatch(/encrypted/);
    expect(n.items.choice).toMatch(/stop here and not apply/);
    expect(n.items.choice).toContain('help@testbrand.test');
    expect(n.checkboxLabel).toBe('I agree that you collect this to file my application.');
    expect(n.pending.map((p) => p.owner)).toEqual(['lawyer']);
    expect(n.contentHash).toMatch(/^[0-9a-f]{64}$/);
    for (const [key, text] of Object.entries(n.items)) if (key !== 'draftNotice') expect(n.markdown).toContain(text);
    expect(n.markdown.startsWith('> **[LEGAL REVIEW] Draft, not reviewed by a lawyer.**')).toBe(true);
  });

  it('names health for Sri Lanka, and its hash follows the exact text', () => {
    const lk = SPECIAL_CATEGORY_NOTICE(FULL, { countryName: 'Sri Lanka', categories: ['health'] });
    expect(lk.items.what).toMatch(/COVID-19 vaccination status, which is health information/);
    const vn = SPECIAL_CATEGORY_NOTICE(FULL, { countryName: 'Vietnam', categories: ['religion'] });
    expect(lk.contentHash).not.toBe(vn.contentHash);
    expect(SPECIAL_CATEGORY_NOTICE(FULL, { countryName: 'Vietnam', categories: ['religion'] }).contentHash).toBe(vn.contentHash);
    expect(SPECIAL_CATEGORY_NOTICE({ ...FULL, retention: { ...FULL.retention, afterTripEndDays: 42 } }, { countryName: 'Vietnam', categories: ['religion'] }).contentHash).not.toBe(vn.contentHash);
    expect(() => SPECIAL_CATEGORY_NOTICE(FULL, { countryName: 'Vietnam', categories: [] })).toThrow();
  });

  it('the privacy policy and the collection notice mention it; the privacy policy says documents are encrypted and may be cropped or converted', () => {
    const privacy = getLegalPage('privacy', FULL).markdown;
    expect(privacy).toMatch(/Religion and health answers, only where the destination's form asks for them:\*\* Some destination forms ask about religion \(Vietnam\) or health/);
    expect(privacy).toMatch(/Each document is encrypted before it is written to storage/);
    expect(privacy).toMatch(/a person on our team crops or converts the photo or scan to that format/);
    expect(getLegalPage('privacy', POLICY_LIKE).markdown).toMatch(/delete it on the same schedule\. If you do not agree we cannot file that application, and you can stop without applying\. \[PENDING LAWYER: confirm explicit consent/);
    const notice = COLLECTION_NOTICE(FULL);
    expect(notice.items.specialCategories).toMatch(/only after you agree for each traveler/);
    expect(notice.markdown).toContain(notice.items.specialCategories);
  });
});

describe('Hebrew', () => {
  const PUBLIC = listLegalPages('public').map((p) => p.slug);
  const TEMPLATES = [
    ['terms', EN.TERMS, HE.TERMS_HE], ['privacy', EN.PRIVACY, HE.PRIVACY_HE], ['refunds', EN.REFUNDS, HE.REFUNDS_HE], ['pricing', EN.PRICING, HE.PRICING_HE],
    ['sub-processors', EN.SUB_PROCESSORS, HE.SUB_PROCESSORS_HE], ['accessibility', EN.ACCESSIBILITY, HE.ACCESSIBILITY_HE],
    ['not-government', EN.NOT_GOVERNMENT, HE.NOT_GOVERNMENT_HE], ['collection-notice', EN.COLLECTION_NOTICE_PAGE, HE.COLLECTION_NOTICE_PAGE_HE],
  ] as const;
  const he = (slug: LegalSlug, params: LegalParams) => getLegalPage(slug, params, { locale: 'he' });
  /** Kind of every line: heading level, bullet, numbered item, bold lead, table row or text. */
  const shape = (md: string) => md.split('\n').filter(Boolean).map((l) => /^(#+ \d*|- (?=\*\*)|- |\d+\. |\*\*|\|)/.exec(l)?.[0].trim() ?? 'text');
  const tokens = (md: string) => (md.match(/\[[A-Z][A-Z0-9_]*\]/g) ?? []).sort();
  const lineTokens = (md: string) => md.split('\n').filter(Boolean).map((l) => tokens(l).join());

  it('covers every public page', () => {
    expect(TEMPLATES.map(([slug]) => slug)).toEqual(PUBLIC);
  });

  it.each(TEMPLATES)('%s has the same sections, lists and tokens as the English, line by line', (_slug, en, hebrew) => {
    expect(shape(hebrew)).toEqual(shape(en));
    expect(lineTokens(hebrew)).toEqual(lineTokens(en));
    expect(hebrew.match(/\*\*/g)?.length).toBe(en.match(/\*\*/g)?.length);
  });

  it.each(PUBLIC.flatMap((slug) => [[slug, 'policy placeholders', POLICY_LIKE], [slug, 'full parameters', FULL]] as const))('%s with %s leaves the same items open', (slug, _name, params) => {
    const page = he(slug, params);
    expect(page.pending).toEqual(getLegalPage(slug, params).pending);
    for (const item of page.pending) expect(page.markdown).toContain(item.token);
    expect(page.banner).toBe('טיוטה, לא נבדקה על ידי עורך דין');
    expect(page.markdown.startsWith(`> **${page.banner}.**`)).toBe(true);
    expect(page.title).toMatch(/[א-ת]/);
    expect(page.markdown).toContain(`# ${page.title}`);
    expect(page.markdown).toContain('אנחנו לא מנפיקים ויזות');
  });

  it.each(PUBLIC)('%s states the same numbers and has no English wording left', (slug) => {
    const numbers = (md: string) => (md.replace(/https?:\S+/g, '').match(/\d+/g) ?? []).sort();
    const md = he(slug, FULL).markdown;
    expect(numbers(md)).toEqual(numbers(getLegalPage(slug, FULL).markdown));
    // Values the caller passes in are in whatever language the caller gave.
    const ours = md.replace(/(Approved test|Test) wording[^.]*\./g, '').replace('the European Union (Frankfurt, Germany)', '');
    expect(ours).not.toMatch(/\b(the|we|you|and|government|days|years|fee)\b/i);
    expect(md).not.toMatch(/!|אנא/);
  });

  it('promises no more than the English: no guarantees, refunds as the policy says', () => {
    const terms = he('terms', FULL).markdown;
    expect(terms).toContain('אנחנו לא מבטיחים אישור');
    expect(terms).toContain('זמני ההגשה שלנו הם יעדים');
    const refunds = he('refunds', FULL).markdown;
    expect(refunds).toContain('דמי השירות נשארים אצלנו');
    expect(refunds).toContain('אם הממשלה גובה את האגרה שוב על ההגשה השנייה, אתם משלמים');
    expect(refunds).toContain('עד 13% מהאגרה הממשלתית');
    expect(he('refunds', { ...FULL, refunds: { ...FULL.refunds, onGovernmentRefusal: 'something_new' } }).markdown).toContain('[PENDING TAL: refund rule on government refusal');
  });

  it('writes dates, periods and unconfirmed markers in place', () => {
    expect(he('terms', FULL).markdown).toContain('עדכון אחרון: 1 בדצמבר 2026');
    expect(he('privacy', FULL).markdown).toContain('נמחקים 41 ימים אחרי סיום הנסיעה');
    expect(he('privacy', POLICY_LIKE).markdown).toMatch(/נמחקים 30 ימים \[PENDING TAL: confirm the retention periods/);
    expect(he('privacy', { ...FULL, retention: { ...FULL.retention, afterTripEndDays: undefined as never } }).markdown).not.toMatch(/confirm the retention/);
  });

  it('internal documents stay English', () => {
    expect(getLegalPage('breach-runbook', FULL, { audience: 'internal', locale: 'he' })).toEqual(getLegalPage('breach-runbook', FULL, { audience: 'internal' }));
    expect(listLegalPages('internal', 'he')).toEqual(listLegalPages('internal'));
    expect(listLegalPages('public', 'he').every((p) => /[א-ת]/.test(p.title))).toBe(true);
  });

  it('collection notice, private-service line and special-category notice', () => {
    const notice = COLLECTION_NOTICE(FULL, 'he');
    expect(notice.contentHash).toBe(he('collection-notice', FULL).contentHash);
    expect(notice.contentHash).not.toBe(COLLECTION_NOTICE(FULL).contentHash);
    expect(Object.keys(notice.items)).toEqual(Object.keys(COLLECTION_NOTICE(FULL).items));
    for (const text of Object.values(notice.items)) expect(text).toMatch(/[א-ת]/);
    expect(notGovernmentLine('X $& Y', 'he')).toBe('X $& Y הוא שירות פרטי, לא אתר ממשלתי. אנחנו לא מנפיקים ויזות: ממשלת היעד היא שמחליטה.');

    const input = { countryName: 'וייטנאם', categories: ['religion', 'health'] as const, locale: 'he' as const };
    const sc = SPECIAL_CATEGORY_NOTICE(FULL, input);
    const en = SPECIAL_CATEGORY_NOTICE(FULL, { countryName: 'Vietnam', categories: ['religion', 'health'] });
    expect(sc.version).toBe(en.version);
    expect(sc.contentHash).toBe(contentHash(sc.markdown));
    expect(Object.keys(sc.items)).toEqual(Object.keys(en.items));
    expect(shape(sc.markdown)).toEqual(shape(en.markdown));
    expect(sc.pending).toEqual(en.pending);
    expect(sc.items.what).toContain('הדת ומצב החיסון');
    expect(sc.items.draftNotice).toContain('[LEGAL REVIEW]');
  });

  it('did not change a byte of the English pages: consent records hold their hashes', () => {
    // Update these only together with an intended change to the English wording.
    for (const [key, hash] of Object.entries(ENGLISH_HASHES)) expect(getLegalPage(key.split(' ')[1] as LegalSlug, FULL).contentHash, key).toBe(hash);
  });
});

const ENGLISH_HASHES: Record<string, string> = {
  'FULL terms': '68a2278731adb2ed17849228a2977a30113037de7c0478a6d8a44f8aceeb8226',
  'FULL privacy': 'e93c64bb8534e049f9bc13003fada886713ab7bc4b9222cdec0724ca8c7c099a',
  'FULL refunds': '5469b5e48d65b727b05e209b7586c66fb85966cab26cc017f83a4b43ac4fb032',
  'FULL pricing': '8181945532aa37b094678dd08bf6d26192b0b3b4a24f3934892478eac3a1e379',
  'FULL sub-processors': '5d8f9782b66d9b9b0dc4623e0892f7455639cc431358c7e390e35c25714be93c',
  'FULL accessibility': 'd1e874ee017d4215e2ba7e1c1f44c03739a5d4b801f08f305036f5e480c0a14f',
  'FULL not-government': '1ba50d122527d6c144930d519f5c874a8ac0208de5707a5ceb30e743245511da',
  'FULL collection-notice': 'f145e581059994c92b87b156049d8a0ce73bb33790c02cca8987940e90f61b4e',
};
