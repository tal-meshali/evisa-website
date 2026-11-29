import { describe, expect, it } from 'vitest';
import {
  COLLECTION_NOTICE,
  DRAFT_BANNER,
  LEGAL_SLUGS,
  findUnresolved,
  getLegalPage,
  isLegalSlug,
  listLegalPages,
  notGovernmentLine,
  type LegalParams,
  type LegalSlug,
} from './index';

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
};

/** Fixed lawyer questions written into the internal documents. No parameter resolves them. */
const ALWAYS_PENDING: Partial<Record<LegalSlug, RegExp[]>> = {
  'breach-runbook': [/^\[PENDING LAWYER: exact threshold, form, channel and deadline/, /^\[PENDING LAWYER: when affected people must be told/],
  'data-requests': [/^\[PENDING LAWYER: how to verify and answer a request from someone who is not the account holder\]$/],
};

const pages = (params: LegalParams) => LEGAL_SLUGS.map((slug) => [slug, getLegalPage(slug, params)] as const);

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
    expect(page.contentHash).toMatch(/^[0-9a-f]{8}$/);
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
      expect(page.markdown).toContain('The service fee includes VAT at 18%.');
      expect(page.markdown).not.toMatch(/no VAT is added to it/);
    }
    expect(getLegalPage('pricing', FULL).markdown).toContain('The government fee is passed on at cost and no VAT is added to it.');
    expect(getLegalPage('pricing', { ...FULL, vat: { ratePct: 17, appliesToServiceFee: true, appliesToGovernmentFee: true } }).markdown).toContain(
      'The government fee includes VAT at 17%.',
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
    const md = getLegalPage(slug, FULL).markdown;
    expect(md).toContain('41 days');
    expect(md).toContain('97 days');
    expect(md).toContain('23 days');
    if (slug !== 'collection-notice') expect(md).toContain('9 years');
    expect(md).not.toMatch(/\b(30|90) days\b|\b7 years\b/);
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
      const md = getLegalPage(slug, { ...FULL, retention: { afterTripEndDays: 501, afterRefusalDays: 502, unpaidDraftDays: 503, accountingRecordYears: 504 } }).markdown;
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
  });

  it('leaves the lawyer and owner questions visibly open with the policy defaults', () => {
    const page = getLegalPage('refunds', POLICY_LIKE);
    expect(page.markdown).toContain('up to 10% of the government fee');
    expect(page.markdown).toContain('[PENDING LAWYER: what is refunded when the customer cancels before filing, including any cancellation fee]');
    expect(page.markdown).toContain('[PENDING LAWYER: what, if anything, is refunded when the customer cancels after filing]');
    expect(page.markdown).toContain('[PENDING TAL: who pays the government fee of the free refiling (decision 4)]');
    expect(page.markdown).not.toMatch(/5%|NIS 100|14 days/);
  });

  it('does not invent wording for an unknown rule', () => {
    const page = getLegalPage('refunds', { ...FULL, refunds: { ...FULL.refunds, onGovernmentRefusal: 'something_new', onOurError: 'other' } });
    expect(page.pending.filter((i) => i.owner === 'tal')).toHaveLength(2);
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
  it('says it is not a government site on every public page that names the brand', () => {
    for (const slug of ['terms', 'privacy', 'refunds', 'pricing', 'not-government', 'collection-notice'] as const) {
      expect(getLegalPage(slug, FULL).markdown, slug).toMatch(/not a government website/);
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
    expect(notice.items.required).toMatch(/not legally required/);
    expect(notice.items.required).toMatch(/Without them we cannot file/);
    expect(notice.items.accessAndCorrection).toMatch(/see and correct your details/);
    expect(notice.items.accessAndCorrection).toContain('help@testbrand.test');
    expect(notice.items.saving).toContain('41 days');
    expect(notice.items.saving).toContain('97 days');
    expect(notice.items.saving).toContain('23 days');
    expect(notice.items.controller).toContain('Testbrand Travel Ltd');
    expect(notice.privacyPolicyUrl).toBe('/legal/privacy');
    expect(notice.pending).toEqual([]);
    for (const text of Object.values(notice.items)) {
      expect(findUnresolved(text)).toEqual([]);
      expect(notice.markdown).toContain(text);
    }
  });

  it('has a hash that changes with the wording, for the consent record', () => {
    const a = COLLECTION_NOTICE(FULL);
    const b = COLLECTION_NOTICE({ ...FULL, retention: { ...FULL.retention, afterTripEndDays: 42 } });
    expect(a.contentHash).toMatch(/^[0-9a-f]{8}$/);
    expect(COLLECTION_NOTICE(FULL).contentHash).toBe(a.contentHash);
    expect(b.contentHash).not.toBe(a.contentHash);
  });

  it('keeps placeholders visible and listed with today\'s policy values', () => {
    const notice = COLLECTION_NOTICE(POLICY_LIKE);
    expect(notice.items.controller).toContain('[COMPANY LEGAL NAME]');
    expect(notice.pending.map((i) => i.token)).toEqual(expect.arrayContaining(['[COMPANY LEGAL NAME]', '[COMPANY NUMBER]', '[REGISTERED ADDRESS]']));
    expect(notice.items.saving).toContain('30 days after the trip ends (90 days after a refusal)');
  });
});

describe('internal documents', () => {
  it('breach runbook has contacts, steps and a record template, with no passport data in tickets', () => {
    const md = getLegalPage('breach-runbook', FULL).markdown;
    for (const heading of ['## Contacts', '## Step 1: contain', '## Step 2: assess', '## Step 3: notify', '## Step 4: recover', '## Step 5: learn', '## Incident record template']) {
      expect(md).toContain(heading);
    }
    expect(md).toContain('| Incident lead | Test Lead | lead@testbrand.test |');
    expect(md).toContain('Never paste passport numbers');
    expect(md).toContain('keep it for 9 years');
  });

  it('data request procedure covers the four request types and identity', () => {
    const md = getLegalPage('data-requests', FULL).markdown;
    for (const part of ['**See the data (access).**', '**Correct the data.**', '**Delete early.**', '**Export.**', '## Step 2: confirm who is asking']) {
      expect(md).toContain(part);
    }
    expect(md).toContain('Answer within 21 days');
    expect(md).toContain('Never ask for, or accept, a passport scan by email');
  });
});
