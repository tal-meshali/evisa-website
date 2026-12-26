import { mkdtemp, readFile, readdir, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  ConsoleMailer,
  DOB_LABEL_SHAPE,
  EMAIL_FIXTURES,
  EMAIL_KINDS,
  FIXTURE_BRAND,
  FIXTURE_CONTEXT,
  EmailContentNotAllowedError,
  isEmailSafeGovernmentReference,
  linkProblem,
  FileMailer,
  MRZ_SHAPE,
  MemoryMailer,
  PASSPORT_NUMBER_SHAPE,
  PassportDataInEmailError,
  createMailer,
  emailSchemas,
  findPassportData,
  renderEmail,
  toEml,
  type EmailKind,
  type EmailPayload,
  type RenderedEmail,
} from './index';

const brand = FIXTURE_BRAND;
const ctx = FIXTURE_CONTEXT;

function render<K extends EmailKind>(kind: K, overrides: Partial<EmailPayload<K>> = {}): RenderedEmail {
  return renderEmail(kind, { ...EMAIL_FIXTURES[kind], ...overrides } as EmailPayload<K>, brand, ctx);
}

/** What a reader sees: tags removed, entities decoded. */
function visible(html: string): string {
  return html
    .replace(/<style[\s\S]*?<\/style>/g, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&amp;/g, '&');
}

/** Every string a mail client could show or store: subject, text, visible HTML, and attribute values. */
function surfaces(email: RenderedEmail): Record<string, string> {
  const attributes = [...email.html.matchAll(/\s(?:href|title|alt|data-[a-z-]+)="([^"]*)"/g)].map((m) => m[1]).join('\n');
  return { subject: email.subject, text: email.text, html: visible(email.html), attributes: visible(attributes) };
}

const ALL = EMAIL_KINDS.map((kind) => [kind, render(kind)] as const);

describe('every email', () => {
  it('covers the six kinds', () => {
    expect([...EMAIL_KINDS].sort()).toEqual(['action_needed', 'decision_ready', 'filed', 'payment_received', 'resume_link', 'sign_in_code']);
  });

  it.each(ALL)('%s has a subject, HTML and text', (_kind, email) => {
    expect(email.subject.length).toBeGreaterThan(5);
    expect(email.subject).not.toMatch(/[\r\n]/);
    expect(email.html).toMatch(/^<!doctype html>/);
    expect(email.html).toContain('<html lang="en"');
    expect(email.html.match(/<h1/g)).toHaveLength(1);
    expect(email.html).not.toMatch(/<script|<img|<link|javascript:/i);
    expect(email.text.trim().length).toBeGreaterThan(50);
  });

  it.each(ALL)('%s says we are a private service, not a government site, with the company details', (_kind, email) => {
    for (const body of [email.text, visible(email.html)]) {
      expect(body).toContain('Discovery Visas is a private service, not a government site.');
      expect(body).toContain('the destination government decides every application');
      expect(body).toContain('[COMPANY LEGAL NAME], company number [COMPANY NUMBER], [REGISTERED ADDRESS]');
      expect(body).toContain('support@example.test');
    }
  });

  it('takes company details from the brand parameter', () => {
    const other = { name: 'Other Name', legalName: 'Other Legal Ltd', companyNumber: 'C-1', address: '1 Test Street', supportEmail: 'help@other.test' };
    const email = renderEmail('decision_ready', EMAIL_FIXTURES.decision_ready, other, ctx);
    expect(email.text).toContain('Other Name is a private service');
    expect(email.text).toContain('Other Legal Ltd, company number C-1, 1 Test Street');
    expect(email.text).not.toContain('Discovery Visas');
    expect(() => renderEmail('decision_ready', EMAIL_FIXTURES.decision_ready, undefined as never, ctx)).toThrow(/brand/);
    expect(() => renderEmail('decision_ready', EMAIL_FIXTURES.decision_ready, brand, undefined as never)).toThrow(/context/);
    expect(() => renderEmail('decision_ready', EMAIL_FIXTURES.decision_ready, brand, { ...ctx, allowedOrigins: [] })).toThrow(/context/);
  });

  it('text and HTML carry the same sentences', () => {
    for (const [, email] of ALL) {
      const html = visible(email.html).replace(/\s+/g, ' ');
      for (const line of email.text.split('\n').map((l) => l.trim()).filter((l) => l.length > 40 && !l.startsWith('http'))) {
        expect(html).toContain(line.replace(/^(\d+\.|-)\s/, ''));
      }
    }
  });
});

describe('passport data guard', () => {
  it.each(ALL)('%s contains no passport number, MRZ line or date of birth', (kind, email) => {
    for (const [where, value] of Object.entries(surfaces(email))) {
      expect(PASSPORT_NUMBER_SHAPE.test(value), `${kind} ${where}: passport-number shape`).toBe(false);
      expect(MRZ_SHAPE.test(value), `${kind} ${where}: MRZ shape`).toBe(false);
      expect(DOB_LABEL_SHAPE.test(value), `${kind} ${where}: date-of-birth label`).toBe(false);
      expect(findPassportData(value, where)).toEqual([]);
      expect(value).not.toMatch(/passport (number|no\.?)\s*[:=]|nationality\s*[:=]|surname|given name/i);
    }
  });

  it('the shapes do catch what they are meant to catch', () => {
    for (const sample of ['12345678', 'AB1234567', 'passport 9876543 here', 'N1234567']) {
      expect(PASSPORT_NUMBER_SHAPE.test(sample), sample).toBe(true);
    }
    for (const sample of ['DV-10482', '₪1,234,567.89', '482913', 'MA-EV-55120', 'order DV-1048212', 'DV-104821234', 'rate 3.7512345']) {
      expect(PASSPORT_NUMBER_SHAPE.test(sample), sample).toBe(false);
    }
    expect(MRZ_SHAPE.test('P<UTOERIKSSON<<ANNA<MARIA<<<<<<<<<<<<<<<<<<<')).toBe(true);
    expect(MRZ_SHAPE.test('L898902C36UTO7408122F1204159ZE184226B<<<<<10')).toBe(true);
    expect(MRZ_SHAPE.test('P<UTOERIKSSON<<ANNA')).toBe(true);
    expect(MRZ_SHAPE.test('GOVERNMENT FEE and SERVICE FEE for ACCOUNTANT')).toBe(false);
    expect(findPassportData('GOVERNMENT FEE and SERVICE FEE for ACCOUNTANT', 'x')).toEqual([]);
    for (const sample of ['Date of birth: 12/08/1974', 'DOB 1974-08-12', 'born on 12 Aug 1974', 'Birth date = unknown']) {
      expect(findPassportData(sample, 'x').map((f) => f.kind), sample).toContain('date_of_birth');
    }
  });

  it('would fail if a template leaked any of them (the guard is live)', () => {
    const leaky = { ...render('filed') };
    leaky.text += '\nP<UTOERIKSSON<<ANNA<MARIA<<<<<<<<<<<<<<<<<<<\nPassport 12345678\nDate of birth: 1974-08-12';
    const found = findPassportData(leaky.text, 'text').map((f) => f.kind);
    expect(found).toEqual(['passport_number', 'mrz', 'date_of_birth']);
  });

  it('allows a bare allow-listed field label, which reveals nothing', () => {
    const email = render('action_needed', { items: [{ travelerNo: 2, fieldLabel: 'Date of birth' }] });
    expect(email.text).toContain('- Traveler 2: Date of birth');
    expect(findPassportData(email.text, 'text')).toEqual([]);
  });

  it('payload schemas have no passport fields and refuse unknown keys', () => {
    const forbidden = /passport|birth|dob|mrz|nationality|surname|givenname|firstname|lastname|fullname|sex|gender|document|attachment|^file$|fileUrl|fileId|outcome|status|decision|rejected|approved/i;
    const keysOf = (schema: unknown): string[] => {
      const shape = (schema as { shape?: Record<string, unknown>; element?: unknown; unwrap?: () => unknown }).shape;
      if (shape) return Object.entries(shape).flatMap(([k, v]) => [k, ...keysOf(v)]);
      const s = schema as { element?: unknown; def?: { innerType?: unknown } };
      if (s.element) return keysOf(s.element);
      if (s.def?.innerType) return keysOf(s.def.innerType);
      return [];
    };
    for (const kind of EMAIL_KINDS) {
      const keys = keysOf(emailSchemas[kind]);
      expect(keys.length, kind).toBeGreaterThan(0);
      // `checkedNotPassportNumber` is a boolean assertion by the caller, not a passport field.
      for (const key of keys.filter((k) => k !== 'checkedNotPassportNumber')) expect(forbidden.test(key), `${kind}.${key}`).toBe(false);
      expect(() => renderEmail(kind, { ...EMAIL_FIXTURES[kind], passportNumber: '12345678' } as never, brand, ctx), kind).toThrow(/Invalid/);
    }
    expect(keysOf(emailSchemas.payment_received)).toEqual(expect.arrayContaining(['governmentFeeLines', 'serviceFeeLines', 'travelerNo', 'fxRate']));
  });
});

describe('payment_received', () => {
  const email = render('payment_received');

  it('shows the order number and the two fees as separate sections', () => {
    expect(email.subject).toBe('Payment received for order DV-10482');
    const text = email.text;
    const gov = text.indexOf('GOVERNMENT FEE');
    const svc = text.indexOf('SERVICE FEE');
    expect(gov).toBeGreaterThan(-1);
    expect(svc).toBeGreaterThan(gov);
    const govSection = text.slice(gov, svc);
    const svcSection = text.slice(svc, text.indexOf('Total paid'));
    expect(govSection).toContain('Traveler 1: ₪182.50');
    expect(govSection).toContain('Traveler 2: ₪182.50');
    expect(govSection).toContain('Government fee total: ₪365.00');
    expect(govSection).toContain('Official fee USD 50.00, converted at 3.6500 on 30 November 2026');
    expect(govSection).not.toContain('₪149.00');
    expect(svcSection).toContain('Traveler 1: ₪149.00');
    expect(svcSection).toContain('Service fee total: ₪298.00');
    expect(svcSection).not.toContain('₪182.50');
    expect(text).toContain('Total paid: ₪663.00');
    expect(email.html.match(/data-fee-section="/g)).toHaveLength(2);
    expect(email.html).toContain('data-fee-section="Government fee"');
    expect(email.html).toContain('data-fee-section="Service fee"');
  });

  it('says what happens next', () => {
    expect(email.text).toContain('What happens next:');
    expect(email.text).toMatch(/1\. We check the details/);
    expect(email.text).toMatch(/2\. One of our agents files the application for you by hand\. We aim to file by 3 December 2026\./);
    expect(email.text).toMatch(/3\. We email you when the application is filed/);
    expect(email.text).toContain('https://example.test/trips/DV-10482');
  });

  it('keeps a zero government fee as its own line', () => {
    const free = render('payment_received', {
      destinationName: 'Sri Lanka',
      governmentFeeLines: [{ travelerNo: 1, amountMinor: 0 }],
      serviceFeeLines: [{ travelerNo: 1, amountMinor: 14900 }],
    });
    expect(free.text).toContain('GOVERNMENT FEE\n  Traveler 1: ₪0.00\n  Government fee total: ₪0.00');
    expect(free.text).toContain('Service fee total: ₪149.00');
    expect(free.text).toContain('Total paid: ₪149.00');
  });

  it('refuses a missing fee section, mismatched travelers, floats and other currencies', () => {
    expect(() => render('payment_received', { governmentFeeLines: [] })).toThrow(/Invalid/);
    expect(() => render('payment_received', { serviceFeeLines: [{ travelerNo: 1, amountMinor: 14900 }] })).toThrow(/Invalid/);
    expect(() => render('payment_received', { serviceFeeLines: [{ travelerNo: 1, amountMinor: 1.5 }, { travelerNo: 2, amountMinor: 1 }] })).toThrow(/Invalid/);
    expect(() => render('payment_received', { currency: 'USD' as never })).toThrow(/Invalid/);
    const { governmentFeeLines: _gone, ...noGov } = EMAIL_FIXTURES.payment_received;
    expect(() => renderEmail('payment_received', noGov as never, brand, ctx)).toThrow(/Invalid/);
  });
});

describe('action_needed', () => {
  it('lists field labels only and carries the fix link', () => {
    const email = render('action_needed');
    expect(email.subject).toBe('Action needed for order DV-10482');
    expect(email.text).toContain('- Traveler 1: Passport photo page');
    expect(email.text).toContain('- Traveler 2: Passport issue date');
    expect(email.text).toContain('- Arrival date');
    expect(email.text).toContain('https://example.test/trips/DV-10482/fix');
    expect(email.html).toContain('href="https://example.test/trips/DV-10482/fix"');
    expect(email.text).toContain('by 5 December 2026');
    expect(email.text).toContain('does not show the details themselves');
  });

  it('refuses labels that carry a value or markup', () => {
    for (const fieldLabel of ['Passport issue date: 2020-01-01', 'Surname = COHEN', 'Phone 0541234', '<b>Name</b>', '', 'Address line 2', 'Arrival\ndate']) {
      expect(() => render('action_needed', { items: [{ fieldLabel }] }), fieldLabel).toThrow();
    }
    expect(() => render('action_needed', { items: [] })).toThrow(/Invalid/);
    expect(() => render('action_needed', { items: [{ fieldLabel: 'Photo', note: 'free text' } as never] })).toThrow(/Invalid/);
  });
});

describe('filed', () => {
  it('says it was filed on the date and may show the application reference', () => {
    const email = render('filed');
    expect(email.text).toContain('We filed your Morocco application for 2 travelers on 2 December 2026 (order DV-10482).');
    expect(email.text).toContain('Application reference:\n\n- MA-EV-55120');
    expect(email.text).toContain('The application is now being reviewed.');
  });

  it('works without a reference and with several', () => {
    const ref = (reference: string) => ({ reference, checkedNotPassportNumber: true as const });
    const none = render('filed', { governmentReferences: [], travelerCount: 1 });
    expect(none.text).not.toContain('Application reference');
    expect(none.text).toContain('for 1 traveler on');
    const { governmentReferences: _gone, ...omitted } = EMAIL_FIXTURES.filed;
    expect(renderEmail('filed', omitted, brand, ctx).text).not.toContain('Application reference');
    expect(render('filed', { governmentReferences: [ref('VN-A1'), ref('VN-A2')] }).text).toContain('Application references:\n\n- VN-A1\n- VN-A2');
  });
});

describe('decision_ready', () => {
  const email = render('decision_ready');

  it('carries a sign-in link and says only that a decision is ready', () => {
    expect(email.subject).toBe('A decision is ready for order DV-10482');
    expect(email.text).toContain('https://example.test/sign-in?next=%2Ftrips%2FDV-10482');
    expect(email.html).toContain('href="https://example.test/sign-in?next=%2Ftrips%2FDV-10482"');
    expect(email.html.match(/<a /g)).toHaveLength(1);
    expect(email.text).toContain('we do not send the decision or any document by email');
  });

  it('never reveals the outcome and never carries the government file', () => {
    for (const body of [email.subject, email.text, visible(email.html)]) {
      expect(body).not.toMatch(/approv|grant|reject|refus|denied|declin|congrat|unfortunately|sorry|good news|success|attach/i);
    }
    expect(email).not.toHaveProperty('attachments');
    expect(Object.keys(email).sort()).toEqual(['html', 'locale', 'subject', 'text']);
  });

  it('refuses outcome, reference or file keys', () => {
    for (const extra of [{ outcome: 'approved' }, { governmentReference: 'X1' }, { fileUrl: 'https://example.test/f.pdf' }, { attachment: 'x' }]) {
      expect(() => render('decision_ready', extra as never), JSON.stringify(extra)).toThrow(/Invalid/);
    }
    expect(() => render('decision_ready', { signInUrl: 'ftp://example.test/x' })).toThrow();
  });
});

describe('sign_in_code and resume_link', () => {
  it('sign_in_code shows the code in the body, not the subject', () => {
    const email = render('sign_in_code');
    expect(email.subject).toBe('Your Discovery Visas sign-in code');
    expect(email.subject).not.toContain('482913');
    expect(email.text).toContain('482913');
    expect(email.text).toContain('expires in 10 minutes');
    expect(() => render('sign_in_code', { code: 'abc123' })).toThrow(/Invalid/);
  });

  it('resume_link carries the link and promises nothing is charged yet', () => {
    const email = render('resume_link');
    expect(email.subject).toBe('Continue your Sri Lanka application');
    expect(email.text).toContain('https://example.test/resume/tok_fixture');
    expect(email.text).toContain('The link expires in 72 hours.');
    expect(email.text).toContain('Nothing is filed and nothing is charged until you review and pay.');
    expect(renderEmail('resume_link', { resumeUrl: 'https://example.test/r/t' }, brand, ctx).subject).toBe('Continue your application');
  });

  it('escapes HTML in every dynamic string', () => {
    const email = renderEmail('resume_link', { resumeUrl: 'https://example.test/r?a=1&b=2', destinationName: "Côte d'Ivoire" }, { ...brand, name: 'Brand <x> & co' }, { ...ctx, destinationNames: ["Côte d'Ivoire"] });
    expect(email.html).not.toContain('<x>');
    expect(email.html).toContain('Brand &lt;x&gt; &amp; co');
    expect(email.html).toContain('Côte d&#39;Ivoire');
    expect(email.html).toContain('href="https://example.test/r?a=1&amp;b=2"');
  });
});

describe('mailers', () => {
  const message = { ...render('payment_received'), to: 'traveler@example.test', from: 'Discovery Visas (placeholder) <support@example.test>', kind: 'payment_received' as const, orderPublicNo: 'DV-10482' };

  it('MemoryMailer keeps what was sent', async () => {
    const mailer = new MemoryMailer();
    const { id } = await mailer.send(message);
    expect(id).toBe('mem-1');
    expect(mailer.sent).toHaveLength(1);
    expect(mailer.last()).toMatchObject({ to: 'traveler@example.test', kind: 'payment_received', subject: message.subject });
    mailer.clear();
    expect(mailer.sent).toHaveLength(0);
  });

  it('FileMailer writes an .eml and a .json into the outbox', async () => {
    const dir = await mkdtemp(join(tmpdir(), 'evisa-outbox-'));
    try {
      const mailer = new FileMailer(join(dir, 'nested', 'outbox'), { now: () => new Date('2026-12-01T10:00:00.000Z') });
      const first = await mailer.send(message);
      const second = await mailer.send({ ...message, kind: 'filed' });
      expect(first.id).not.toBe(second.id);
      const files = (await readdir(join(dir, 'nested', 'outbox'))).sort();
      expect(files).toHaveLength(4);
      expect(files.filter((f) => f.endsWith('.eml'))).toHaveLength(2);
      const json = JSON.parse(await readFile(join(dir, 'nested', 'outbox', `${first.id}.json`), 'utf8'));
      expect(json).toMatchObject({ id: first.id, to: 'traveler@example.test', subject: message.subject, text: message.text, html: message.html, sentAt: '2026-12-01T10:00:00.000Z' });
      const eml = await readFile(join(dir, 'nested', 'outbox', `${first.id}.eml`), 'utf8');
      expect(eml).toContain('To: traveler@example.test');
      expect(eml).toContain('Subject: Payment received for order DV-10482');
      expect(eml).toContain('Content-Type: multipart/alternative');
      expect(eml).toContain('X-Evisa-Email-Kind: payment_received');
      const parts = eml.split(/--evisa-[^\r\n]+\r\n/).slice(1);
      const decode = (part: string) => Buffer.from(part.split('\r\n\r\n')[1]!.replace(/\r\n/g, ''), 'base64').toString('utf8');
      expect(decode(parts[0]!)).toBe(message.text);
      expect(decode(parts[1]!.replace(/--evisa-.*$/s, ''))).toBe(message.html);
    } finally {
      await rm(dir, { recursive: true, force: true });
    }
  });

  it('ConsoleMailer prints the text version', async () => {
    const lines: string[] = [];
    await new ConsoleMailer({ log: (line) => lines.push(line) }).send(message);
    expect(lines.join('\n')).toContain('Subject: Payment received for order DV-10482');
    expect(lines.join('\n')).toContain('Total paid: ₪663.00');
    expect(lines.join('\n')).not.toContain('<html');
  });

  it('refuses header injection and empty recipients', async () => {
    const mailer = new MemoryMailer();
    await expect(mailer.send({ ...message, to: 'a@example.test\r\nBcc: x@example.test' })).rejects.toThrow(/line break/);
    await expect(mailer.send({ ...message, subject: 'x\ny' })).rejects.toThrow(/line break/);
    await expect(mailer.send({ ...message, to: '' })).rejects.toThrow();
  });

  it('createMailer picks the dev transport and refuses anything else', () => {
    const NODE_ENV = 'test';
    expect(createMailer({ NODE_ENV })).toBeInstanceOf(FileMailer);
    expect(createMailer({ NODE_ENV: 'development', MAIL_TRANSPORT: 'file', MAIL_OUTBOX_DIR: '/tmp/x' })).toBeInstanceOf(FileMailer);
    expect(createMailer({ NODE_ENV, MAIL_TRANSPORT: 'console' })).toBeInstanceOf(ConsoleMailer);
    expect(createMailer({ NODE_ENV, MAIL_TRANSPORT: 'memory' })).toBeInstanceOf(MemoryMailer);
    expect(() => createMailer({ NODE_ENV, MAIL_TRANSPORT: 'smtp' })).toThrow(/not configured: the email provider is not chosen/);
  });

  it('S2: dev transports fail closed unless NODE_ENV is exactly development or test', () => {
    // The reviewer's reproduction.
    expect(() => createMailer({ NODE_ENV: 'production' })).toThrow(/mail transport is refused/);
    for (const NODE_ENV of [undefined, 'Production', 'prod', 'staging', '', 'TEST']) {
      for (const MAIL_TRANSPORT of [undefined, 'file', 'console', 'memory']) {
        expect(() => createMailer({ NODE_ENV, MAIL_TRANSPORT }), `${NODE_ENV} ${MAIL_TRANSPORT}`).toThrow(/refused/);
      }
    }
    expect(() => new FileMailer('/tmp/x', { nodeEnv: 'production' })).toThrow(/refused/);
    expect(() => new FileMailer('/tmp/x', { nodeEnv: undefined })).toThrow(/NODE_ENV is not set/);
    expect(() => new ConsoleMailer({ nodeEnv: 'production' })).toThrow(/refused/);
    expect(createMailer({ NODE_ENV: 'production', MAIL_ALLOW_DEV_TRANSPORT: '1' })).toBeInstanceOf(FileMailer);
    expect(() => createMailer({ NODE_ENV: 'production', MAIL_ALLOW_DEV_TRANSPORT: 'true' })).toThrow(/refused/);
  });

  it('nit: a cast kind cannot escape the outbox directory', async () => {
    const dir = await mkdtemp(join(tmpdir(), 'evisa-outbox-'));
    try {
      const { id } = await new FileMailer(join(dir, 'outbox')).send({ ...message, kind: '../../escape' as never });
      expect(id).toMatch(/-email$/);
      expect(await readdir(dir)).toEqual(['outbox']);
      expect(await readdir(join(dir, 'outbox'))).toHaveLength(2);
    } finally {
      await rm(dir, { recursive: true, force: true });
    }
  });
});

describe('review B1: the free-text channels are closed', () => {
  const expectRefused = (attempt: () => unknown, label: string, leak: RegExp) => {
    let error: unknown;
    try {
      attempt();
    } catch (e) {
      error = e;
    }
    expect(error, label).toBeInstanceOf(Error);
    expect(String((error as Error).message), label).not.toMatch(leak);
  };
  const LEAK = /12 ?34|1234|COHEN|DAVID|1974|12[ ./]08|evil|APPROVED|cohen/;

  it('fieldLabel: every reviewer input is refused, with or without an allow-list entry', () => {
    const inputs = [
      'Passport 12 34 56 78', 'Passport no A1 23 45 67', 'Passport N-12-34-56-7',
      'birth 1 Jan 90', 'Birthday 12 08 74', 'תאריך לידה 12 08 74', 'Passport １２３４５６７８',
      'Name is DAVID COHEN not DAVD',
    ];
    for (const fieldLabel of inputs) {
      expectRefused(() => render('action_needed', { items: [{ fieldLabel }] }), fieldLabel, LEAK);
      // Even if someone put the text on the allow-list, anything with a digit is refused by the schema.
      const listed = { ...ctx, fieldLabels: [...ctx.fieldLabels!, fieldLabel] };
      if (/\p{N}/u.test(fieldLabel)) expectRefused(() => renderEmail('action_needed', { ...EMAIL_FIXTURES.action_needed, items: [{ fieldLabel }] }, brand, listed), `listed: ${fieldLabel}`, LEAK);
    }
    expect(() => render('action_needed', { items: [{ fieldLabel: 'Name is DAVID COHEN not DAVD' }] })).toThrow(EmailContentNotAllowedError);
    // No allow-list at all: action_needed cannot be rendered.
    expect(() => renderEmail('action_needed', EMAIL_FIXTURES.action_needed, brand, { ...ctx, fieldLabels: undefined })).toThrow(/fieldLabels is required/);
    expect(() => renderEmail('action_needed', EMAIL_FIXTURES.action_needed, brand, { ...ctx, fieldLabels: [] })).toThrow(/fieldLabels is required/);
  });

  it('destinationName: every reviewer input is refused on all four emails', () => {
    const inputs = [
      'Morocco 1974-08-12', 'Morocco 12/08/1974',
      'Morocco ABC1234567', 'Morocco C01X00T47', 'Morocco AB123456', 'Morocco 12 345 678',
      'Morocco p<isrcohen<<david', 'Morocco L898902C36UTO6908061F',
      'Morocco (APPROVED)', 'Morocco APPROVED', 'Morocco\r\nBcc: x@evil.test',
    ];
    for (const destinationName of inputs) {
      for (const kind of ['payment_received', 'action_needed', 'filed', 'decision_ready', 'resume_link'] as const) {
        expectRefused(() => render(kind, { destinationName } as never), `${kind}: ${destinationName}`, LEAK);
      }
    }
    expect(() => render('decision_ready', { destinationName: 'Morocco APPROVED' })).toThrow(EmailContentNotAllowedError);
    expect(() => render('decision_ready', { destinationName: 'Atlantis' })).toThrow(/not one of context.destinationNames/);
    expect(render('decision_ready', { destinationName: 'Sri Lanka' }).text).toContain('your Sri Lanka application');
  });

  it('the shapes themselves now catch the reviewer inputs (second line of defence)', () => {
    const passport = ['Passport 12 34 56 78', 'Passport no A1 23 45 67', 'Passport N-12-34-56-7', 'Passport １２３４５６７８', 'Morocco ABC1234567', 'Morocco C01X00T47', 'Morocco AB123456', 'Morocco 12 345 678'];
    for (const sample of passport) expect(findPassportData(sample, 'x').map((f) => f.kind), sample).toContain('passport_number');
    for (const sample of ['Morocco p<isrcohen<<david', 'Morocco L898902C36UTO6908061F']) expect(findPassportData(sample, 'x').map((f) => f.kind), sample).toContain('mrz');
    for (const sample of ['birth 1 Jan 90', 'Birthday 12 08 74', 'תאריך לידה 12 08 74', 'DOB 12.08.1974']) expect(findPassportData(sample, 'x').map((f) => f.kind), sample).toContain('date_of_birth');
  });

  it('governmentReferences: scanned, and the caller must assert the passport-number check', () => {
    const ref = (reference: string) => ({ reference, checkedNotPassportNumber: true as const });
    for (const reference of ['12345678', 'DOB 12.08.1974', 'P COHEN DAVID 1974-08-12', 'A1234567', 'DOB12.08.1974', '1974-08-12', '12.08.1974', 'L898902C36UTO6908061F', 'P<UTOERIKSSON<<ANNA', 'REF 1', 'x'.repeat(41), '12-34-56-78']) {
      expectRefused(() => render('filed', { governmentReferences: [ref(reference)] }), reference, LEAK);
      expect(isEmailSafeGovernmentReference(reference), reference).toBe(false);
    }
    // The reviewer's exact payload shape (plain strings) is no longer accepted either.
    expectRefused(() => render('filed', { governmentReferences: ['12345678', 'DOB 12.08.1974', 'P COHEN DAVID 1974-08-12'] as never }), 'strings', LEAK);
    expect(() => render('filed', { governmentReferences: [{ reference: 'MA-EV-55120' } as never] })).toThrow(/Invalid/);
    expect(() => render('filed', { governmentReferences: [{ reference: 'MA-EV-55120', checkedNotPassportNumber: false } as never] })).toThrow(/Invalid/);
    expect(() => render('filed', { governmentReferences: [ref('12345678')] })).toThrow(PassportDataInEmailError);
    for (const reference of ['MA-EV-55120', 'VN-A1', 'ETA/2026/00412', 'LK.55120.B']) expect(isEmailSafeGovernmentReference(reference), reference).toBe(true);
    expect(render('filed', { governmentReferences: [ref('ETA/2026/00412')] }).text).toContain('- ETA/2026/00412');
  });

  it('links: https on an allowed origin only, no user part, no personal data in the query', () => {
    const fields = [['payment_received', 'orderUrl'], ['action_needed', 'fixUrl'], ['filed', 'orderUrl'], ['decision_ready', 'signInUrl'], ['resume_link', 'resumeUrl']] as const;
    const bad = [
      'http://evil.test/x?passport=12345678&dob=1974-08-12', // the reviewer's reproduction
      'https://example.test@evil.test/',                      // the reviewer's reproduction
      'https://evil.test/trips/DV-10482',
      'http://example.test/trips/DV-10482',
      'https://user:pw@example.test/x',
      'https://example.test.evil.test/x',
      'https://example.test:8443/x',
      'https://example.test/x?passport=AB',
      'https://example.test/x?dob=x',
      'https://example.test/x?d=1974-08-12',
      'https://example.test/x?p=12345678',
      'https://example.test/x#dob=1974-08-12',
      'javascript:alert(1)',
      '//example.test/x',
    ];
    for (const [kind, field] of fields) {
      for (const url of bad) expectRefused(() => render(kind, { [field]: url } as never), `${kind}.${field} ${url}`, /evil|12345678|1974/);
    }
    expect(() => render('decision_ready', { signInUrl: 'https://example.test@evil.test/' })).toThrow(EmailContentNotAllowedError);
    expect(linkProblem('https://example.test/sign-in?next=%2Ftrips%2FDV-10482', ['https://example.test'])).toBeNull();
    expect(linkProblem('https://example.test/resume/3q2-7wEAAQIDBAUGBwgJCgsMDQ4PEBESExQVFhcYGRo', ['https://example.test'])).toBeNull();
    expect(linkProblem('https://example.test/r?token=3q2-7wEAAQIDBAUGBwgJCgsMDQ4PEBESExQVFhcYGRo', ['https://example.test'])).toBeNull();
  });

  it('links: http is accepted for localhost only, and only when that origin is allowed', () => {
    const dev = { ...ctx, allowedOrigins: ['http://localhost:3000'] };
    expect(renderEmail('decision_ready', { ...EMAIL_FIXTURES.decision_ready, signInUrl: 'http://localhost:3000/sign-in' }, brand, dev).text).toContain('http://localhost:3000/sign-in');
    expect(() => renderEmail('decision_ready', { ...EMAIL_FIXTURES.decision_ready, signInUrl: 'http://localhost:3001/sign-in' }, brand, dev)).toThrow(/allowed origin/);
    expect(() => render('decision_ready', { signInUrl: 'http://localhost:3000/sign-in' })).toThrow(/allowed origin/);
    for (const origin of ['http://example.test', 'https://example.test/path', 'https://u@example.test', 'example.test', '*']) {
      expect(() => renderEmail('decision_ready', EMAIL_FIXTURES.decision_ready, brand, { ...ctx, allowedOrigins: [origin] }), origin).toThrow(/allowedOrigins/);
    }
  });

  it('nits: control characters are refused in the brand, and the brand schema is strict', () => {
    expect(() => renderEmail('sign_in_code', EMAIL_FIXTURES.sign_in_code, { ...brand, name: 'Brand\r\nBcc: x@evil.test' }, ctx)).toThrow(/brand/);
    expect(() => renderEmail('resume_link', EMAIL_FIXTURES.resume_link, { ...brand, legalName: 'A\nB' }, ctx)).toThrow(/brand/);
    expect(() => renderEmail('resume_link', EMAIL_FIXTURES.resume_link, { ...brand, extra: 'x' } as never, ctx)).toThrow(/brand/);
    for (const kind of EMAIL_KINDS) expect(render(kind).subject, kind).not.toMatch(/[\r\n]/);
  });
});

describe('review S12: the guard does not trip on legitimate content', () => {
  it('order numbers with 7 to 9 digits and long exchange rates are not findings', () => {
    expect(findPassportData('Thank you. We received your payment for order DV-1048212 (Morocco).', 'x')).toEqual([]);
    expect(findPassportData('order DV-104821234', 'x')).toEqual([]);
    expect(findPassportData('converted at 3.7512345 on 30 November 2026', 'x')).toEqual([]);
    expect(findPassportData('https://example.test/resume/AB1234567?t=12345678', 'x')).toEqual([]);
    expect(findPassportData('order 1048212', 'x').map((f) => f.kind)).toEqual(['passport_number']);
  });

  it('a seven-digit order number renders in every email, and fxRate is capped at 6 decimals', () => {
    for (const kind of ['payment_received', 'action_needed', 'filed', 'decision_ready'] as const) {
      const email = render(kind, { orderPublicNo: 'DV-1048212' } as never);
      expect(email.text).toContain('DV-1048212');
      expect(findPassportData(email.text, kind)).toEqual([]);
    }
    const line = (fxRate: string) => [{ travelerNo: 1, amountMinor: 18250, original: { amountMinor: 5000, currency: 'USD', fxRate, fxDate: '2026-11-30' } }, { travelerNo: 2, amountMinor: 18250 }];
    expect(() => render('payment_received', { governmentFeeLines: line('3.7512345') })).toThrow(/Invalid/);
    expect(render('payment_received', { governmentFeeLines: line('3.751234') }).text).toContain('converted at 3.751234');
  });

  it('nit: a negative amount keeps its minus sign', async () => {
    const { formatMinor } = await import('./index');
    expect(formatMinor(-14900, 'ILS')).toBe('-₪149.00');
    expect(formatMinor(-5000, 'USD')).toBe('-USD 50.00');
  });
});

describe('Hebrew emails', () => {
  const NAMES: Record<string, string> = { Morocco: 'מרוקו', 'Sri Lanka': 'סרי לנקה' };
  const LABELS: Record<string, string> = { 'Passport photo page': 'עמוד התמונה בדרכון', 'Passport issue date': 'תאריך הנפקת הדרכון', 'Arrival date': 'תאריך ההגעה' };
  const heCtx = { ...ctx, destinationNames: [...Object.values(NAMES), 'וייטנאם'], fieldLabels: [...Object.values(LABELS), 'תאריך לידה'] };
  /** The English fixture with the names and labels a Hebrew caller passes. */
  function fixture<K extends EmailKind>(kind: K): EmailPayload<K> {
    return JSON.parse(JSON.stringify(EMAIL_FIXTURES[kind]), (_key, v: unknown) => (typeof v === 'string' ? (NAMES[v] ?? LABELS[v] ?? v) : v)) as EmailPayload<K>;
  }
  const he = <K extends EmailKind>(kind: K, overrides: Partial<EmailPayload<K>> = {}) => renderEmail(kind, { ...fixture(kind), ...overrides } as EmailPayload<K>, brand, heCtx, 'he');
  const HE = EMAIL_KINDS.map((kind) => [kind, he(kind)] as const);

  it.each(HE)('%s is right to left, in Hebrew, with no English wording left', (_kind, email) => {
    expect(email.locale).toBe('he');
    expect(email.html).toContain('<html lang="he" dir="rtl">');
    expect(email.subject).toMatch(/[א-ת]/);
    expect(email.html.match(/<h1/g)).toHaveLength(1);
    const rest = email.text.replace(/https?:\S+/g, '').replace(/Discovery Visas|\[[A-Z ]+\]|support@example\.test|USD|DV-\d+|MA-EV-\d+/g, '');
    expect(rest).not.toMatch(/[A-Za-z]/);
    expect(`${email.subject}${email.text}`).not.toMatch(/אנא|!|undefined/);
  });

  it.each(HE)('%s has the same blocks as the English', (kind, email) => {
    const tags = (html: string) => (html.replace(/<bdi[^>]*>|<\/bdi>/g, '').match(/<\/?[a-z0-9]+/g) ?? []).join(' ');
    expect(tags(email.html)).toBe(tags(render(kind).html));
    const numbers = (text: string) => (text.match(/\d+/g) ?? []).sort();
    expect(numbers(email.text)).toEqual(numbers(render(kind).text));
  });

  it.each(HE)('%s says we are a private service, with the company details', (_kind, email) => {
    for (const body of [email.text, visible(email.html)]) {
      expect(body).toContain('Discovery Visas הוא שירות פרטי, לא אתר ממשלתי.');
      expect(body).toContain('ממשלת היעד מחליטה בכל בקשה');
      expect(body).toContain('support@example.test');
    }
  });

  it.each(HE)('%s has no passport data and no invisible marks', (kind, email) => {
    for (const [where, text] of Object.entries(surfaces(email))) {
      expect(text, where).not.toMatch(/[\u2066-\u2069]/);
      if (kind !== 'sign_in_code') expect(findPassportData(text, where)).toEqual([]);
    }
    expect(email.html).not.toMatch(/[\u2066-\u2069]/);
  });

  it('keeps the two fees in two sections with their own totals', () => {
    const { html, text } = he('payment_received');
    expect(html.match(/data-fee-section=/g)).toHaveLength(2);
    expect(html).toContain('data-fee-section="אגרה ממשלתית"');
    expect(html).toContain('data-fee-section="דמי שירות"');
    expect(text).toContain('סך הכול אגרה ממשלתית: ₪365.00');
    expect(text).toContain('סך הכול דמי שירות: ₪298.00');
    expect(text).toContain('סך הכול שולם: ₪663.00');
    expect(text).toContain('ב-1 בדצמבר 2026');
  });

  it('isolates order numbers, amounts, references, codes and links in HTML', () => {
    expect(he('payment_received').html).toContain('<bdi dir="ltr">₪663.00</bdi>');
    const filed = he('filed');
    expect(filed.html).toContain('<li><bdi dir="ltr">MA-EV-55120</bdi></li>');
    expect(filed.html).toContain('(הזמנה <bdi dir="ltr">DV-10482</bdi>)');
    expect(filed.html).toContain('<bdi dir="ltr">https://example.test/trips/DV-10482</bdi>');
    expect(filed.text).toContain('- MA-EV-55120\n');
    expect(he('sign_in_code').html).toContain('<bdi dir="ltr">482913</bdi>');
    expect(he('sign_in_code').subject).not.toContain('482913');
  });

  it('joins names and counts the Hebrew way', () => {
    expect(he('filed', { destinationName: 'וייטנאם', travelerCount: 1 }).text).toContain('הבקשה שלכם לווייטנאם עבור נוסע אחד ב-2 בדצמבר 2026');
    expect(he('resume_link', { expiresInHours: 1 }).text).toContain('בעוד שעה אחת.');
    expect(renderEmail('decision_ready', EMAIL_FIXTURES.decision_ready, brand, ctx, 'he').text).toContain('בבקשה שלכם ל-Morocco');
  });

  it('keeps the guards: allow-lists, references, unknown locale', () => {
    expect(() => he('filed', { destinationName: 'Morocco' })).toThrow(EmailContentNotAllowedError);
    expect(() => he('filed', { governmentReferences: [{ reference: 'N1234567', checkedNotPassportNumber: true }] })).toThrow(PassportDataInEmailError);
    expect(he('action_needed', { items: [{ travelerNo: 1, fieldLabel: 'תאריך לידה' }] }).text).toContain('נוסע 1: תאריך לידה');
    expect(findPassportData('תאריך לידה 3 במרץ 1986', 'x').map((f) => f.kind)).toEqual(['date_of_birth']);
    expect(() => renderEmail('filed', EMAIL_FIXTURES.filed, brand, ctx, 'fr' as never)).toThrow(/locale/);
  });

  it('the .eml names the language and splits a long Hebrew subject into encoded words that decode back', async () => {
    const mailer = new MemoryMailer();
    const email = he('payment_received');
    await mailer.send({ ...email, to: 'a@example.test', from: 'b@example.test' });
    expect(mailer.last()?.locale).toBe('he');
    const eml = toEml({ ...email, to: 'a@example.test', from: 'b@example.test' }, 'id1', new Date(0));
    expect(eml).toContain('Content-Language: he');
    const words = [...eml.slice(0, eml.indexOf('MIME-Version')).matchAll(/=\?UTF-8\?B\?([^?]*)\?=/g)];
    expect(words.length).toBeGreaterThan(1);
    expect(words.every((w) => w[0].length <= 75)).toBe(true);
    expect(words.map((w) => Buffer.from(w[1]!, 'base64').toString('utf8')).join('')).toBe(email.subject);
  });
});
