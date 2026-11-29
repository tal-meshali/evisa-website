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
  FileMailer,
  MRZ_SHAPE,
  MemoryMailer,
  PASSPORT_NUMBER_SHAPE,
  PassportDataInEmailError,
  createMailer,
  emailSchemas,
  findPassportData,
  renderEmail,
  type EmailKind,
  type EmailPayload,
  type RenderedEmail,
} from './index';

const brand = FIXTURE_BRAND;

function render<K extends EmailKind>(kind: K, overrides: Partial<EmailPayload<K>> = {}): RenderedEmail {
  return renderEmail(kind, { ...EMAIL_FIXTURES[kind], ...overrides } as EmailPayload<K>, brand);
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
    const email = renderEmail('decision_ready', EMAIL_FIXTURES.decision_ready, other);
    expect(email.text).toContain('Other Name is a private service');
    expect(email.text).toContain('Other Legal Ltd, company number C-1, 1 Test Street');
    expect(email.text).not.toContain('Discovery Visas');
    expect(() => renderEmail('decision_ready', EMAIL_FIXTURES.decision_ready, undefined as never)).toThrow(/brand/);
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
    for (const sample of ['DV-10482', '₪1,234,567.89', '2026-12-03', '482913', 'MA-EV-55120']) {
      expect(PASSPORT_NUMBER_SHAPE.test(sample), sample).toBe(false);
    }
    expect(MRZ_SHAPE.test('P<UTOERIKSSON<<ANNA<MARIA<<<<<<<<<<<<<<<<<<<')).toBe(true);
    expect(MRZ_SHAPE.test('L898902C36UTO7408122F1204159ZE184226B<<<<<10')).toBe(true);
    expect(MRZ_SHAPE.test('P<UTOERIKSSON<<ANNA')).toBe(true);
    expect(MRZ_SHAPE.test('GOVERNMENT FEE and SERVICE FEE for ACCOUNTANT')).toBe(false);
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

  it('refuses free-text payload fields that look like passport data, without echoing them', () => {
    const attempts: (() => unknown)[] = [
      () => render('action_needed', { items: [{ fieldLabel: 'Passport number 12345678' }] }),
      () => render('action_needed', { items: [{ fieldLabel: 'Date of birth: 12 Aug 1974' }] }),
      () => render('action_needed', { items: [{ fieldLabel: 'Date of birth 12/08/74' }] }),
      () => render('action_needed', { items: [{ fieldLabel: 'P<UTOERIKSSON<<ANNA' }] }),
      () => render('decision_ready', { destinationName: 'Morocco 12345678' }),
      () => render('filed', { destinationName: 'P<UTOERIKSSON<<ANNA' }),
    ];
    for (const attempt of attempts) {
      let error: unknown;
      try {
        attempt();
      } catch (e) {
        error = e;
      }
      expect(error).toBeInstanceOf(Error);
      expect(String((error as Error).message)).not.toMatch(/12345678|ERIKSSON|1974|12\/08/);
    }
    expect(() => render('decision_ready', { destinationName: 'Morocco 12345678' })).toThrow(PassportDataInEmailError);
  });

  it('allows a bare field label, which reveals nothing', () => {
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
      for (const key of keys) expect(forbidden.test(key), `${kind}.${key}`).toBe(false);
      expect(() => renderEmail(kind, { ...EMAIL_FIXTURES[kind], passportNumber: '12345678' } as never, brand), kind).toThrow(/Invalid/);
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
    expect(email.text).toMatch(/2\. One of our agents files the application by hand on the official Morocco government portal\. We aim to file by 3 December 2026\./);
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
    expect(() => renderEmail('payment_received', noGov as never, brand)).toThrow(/Invalid/);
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
    for (const fieldLabel of ['Passport issue date: 2020-01-01', 'Surname = COHEN', 'Phone 0541234', '<b>Name</b>', '']) {
      expect(() => render('action_needed', { items: [{ fieldLabel }] }), fieldLabel).toThrow();
    }
    expect(() => render('action_needed', { items: [] })).toThrow(/Invalid/);
    expect(() => render('action_needed', { items: [{ fieldLabel: 'Photo', note: 'free text' } as never] })).toThrow(/Invalid/);
  });
});

describe('filed', () => {
  it('says it was filed with the government on the date and may show the government reference', () => {
    const email = render('filed');
    expect(email.text).toContain('We filed your Morocco application for 2 travelers with the government on 2 December 2026 (order DV-10482).');
    expect(email.text).toContain('Government reference:\n\n- MA-EV-55120');
    expect(email.text).toContain('The government now reviews the application and makes the decision.');
  });

  it('works without a reference and with several', () => {
    const none = render('filed', { governmentReferences: [], travelerCount: 1 });
    expect(none.text).not.toContain('Government reference');
    expect(none.text).toContain('for 1 traveler with');
    const { governmentReferences: _gone, ...omitted } = EMAIL_FIXTURES.filed;
    expect(renderEmail('filed', omitted, brand).text).not.toContain('Government reference');
    expect(render('filed', { governmentReferences: ['VN-A1', 'VN-A2'] }).text).toContain('Government references:\n\n- VN-A1\n- VN-A2');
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
    expect(Object.keys(email).sort()).toEqual(['html', 'subject', 'text']);
  });

  it('refuses outcome, reference or file keys', () => {
    for (const extra of [{ outcome: 'approved' }, { governmentReference: 'X1' }, { fileUrl: 'https://example.test/f.pdf' }, { attachment: 'x' }]) {
      expect(() => render('decision_ready', extra as never), JSON.stringify(extra)).toThrow(/Invalid/);
    }
    expect(() => render('decision_ready', { signInUrl: 'ftp://example.test/x' })).toThrow(/Invalid/);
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
    expect(renderEmail('resume_link', { resumeUrl: 'https://example.test/r/t' }, brand).subject).toBe('Continue your application');
  });

  it('escapes HTML in every dynamic string', () => {
    const email = renderEmail('resume_link', { resumeUrl: 'https://example.test/r?a=1&b="2"', destinationName: 'A & <b>B</b>' }, { ...brand, name: 'Brand <x>' });
    expect(email.html).not.toContain('<b>B</b>');
    expect(email.html).not.toContain('<x>');
    expect(email.html).toContain('A &amp; &lt;b&gt;B&lt;/b&gt;');
    expect(email.html).toContain('href="https://example.test/r?a=1&amp;b=&quot;2&quot;"');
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
      const mailer = new FileMailer(join(dir, 'nested', 'outbox'), () => new Date('2026-12-01T10:00:00.000Z'));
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
    await new ConsoleMailer((line) => lines.push(line)).send(message);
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
    expect(createMailer({})).toBeInstanceOf(FileMailer);
    expect(createMailer({ MAIL_TRANSPORT: 'file', MAIL_OUTBOX_DIR: '/tmp/x' })).toBeInstanceOf(FileMailer);
    expect(createMailer({ MAIL_TRANSPORT: 'console' })).toBeInstanceOf(ConsoleMailer);
    expect(createMailer({ MAIL_TRANSPORT: 'memory' })).toBeInstanceOf(MemoryMailer);
    expect(() => createMailer({ MAIL_TRANSPORT: 'smtp' })).toThrow(/not configured: the email provider is not chosen/);
  });
});
