import { describe, expect, it } from 'vitest';
import { classifyStatusEmail, decisionFile, findReference, isPortalSender, parseSenders, PORTAL_EMAIL_FORMATS, referenceSuffix, travelersBySuffix } from '../lib/status-watcher/classify';

const mail = (subject: string, text = '') => ({ subject, text, html: null });

describe('status watcher: who sent it', () => {
  it('accepts the portal host and its subdomains only', () => {
    expect(isPortalSender('noreply@acces-maroc.ma', ['acces-maroc.ma'])).toBe(true);
    expect(isPortalSender('NoReply@mail.acces-maroc.ma', ['acces-maroc.ma'])).toBe(true);
    expect(isPortalSender('noreply@acces-maroc.ma.evil.example', ['acces-maroc.ma'])).toBe(false);
    expect(isPortalSender('noreply@notacces-maroc.ma', ['acces-maroc.ma'])).toBe(false);
    expect(isPortalSender('no address', ['acces-maroc.ma'])).toBe(false);
  });
  it('accepts listed extra senders (an address or a host)', () => {
    const extra = parseSenders(' Visa@Gov-Mail.example , notices.example, not a host ');
    expect(extra).toEqual(['visa@gov-mail.example', 'notices.example']);
    expect(isPortalSender('visa@gov-mail.example', [], extra)).toBe(true);
    expect(isPortalSender('other@gov-mail.example', [], extra)).toBe(false);
    expect(isPortalSender('a@sub.notices.example', [], extra)).toBe(true);
  });
});

describe('status watcher: which request', () => {
  const filings = [{ reference: 'ISR-26-000111' }, { reference: 'ISR-26-000112' }];
  it('finds the one reference named as a whole token', () => {
    expect(findReference(mail('Application isr-26-000111 update'), filings)).toBe(filings[0]);
    expect(findReference(mail('Update', 'Your request ISR-26-000112.'), filings)).toBe(filings[1]);
  });
  it('matches nothing for a longer token, two references, or none', () => {
    expect(findReference(mail('Application ISR-26-0001119'), filings)).toBeNull();
    expect(findReference(mail('ISR-26-000111 and ISR-26-000112'), filings)).toBeNull();
    expect(findReference(mail('Your application'), filings)).toBeNull();
  });
});

describe('status watcher: what it says', () => {
  it.each([
    ['Your application has been received', 'received'],
    ['Payment received for your eVisa', 'received'],
    ['Your application is under review', 'in_process'],
    ['Votre demande est en cours de traitement', 'in_process'],
    ['Your eVisa has been approved', 'approved'],
    ['Votre e-visa a été accordée', 'approved'],
    ['Your application was rejected', 'rejected'],
    ['Your visa application has been refused', 'rejected'],
    ['Additional documents are needed for your application', 'correction'],
    ['Your application is incomplete', 'correction'],
    ['Newsletter: travel tips', 'unrecognised'],
    ['Your verification code is 123456', 'unrecognised'],
  ])('%s → %s', (subject, kind) => {
    expect(classifyStatusEmail(mail(subject))).toBe(kind);
  });
  it('lets a decision win over quoted history, and refuses to pick between two decisions', () => {
    expect(classifyStatusEmail(mail('Decision', 'Your application was received on 1 May and has now been approved.'))).toBe('approved');
    expect(classifyStatusEmail(mail('Decision', 'It was not approved. Additional documents were missing.'))).toBe('unrecognised');
    expect(classifyStatusEmail(mail('Status', 'Applications are either approved or rejected within 72 hours.'))).toBe('unrecognised');
  });
});

describe('status watcher: the visa file', () => {
  const pdf = { filename: 'evisa.pdf', mime: 'application/pdf', bytes: new Uint8Array([1, 2, 3]) };
  const png = { filename: 'logo.png', mime: 'image/png', bytes: new Uint8Array([1]) };
  it('takes the only PDF, or the only image when there is no PDF', () => {
    expect(decisionFile([pdf, png])).toEqual({ bytes: pdf.bytes, mime: 'application/pdf' });
    expect(decisionFile([png])).toEqual({ bytes: png.bytes, mime: 'image/png' });
  });
  it('takes none when it cannot tell', () => {
    expect(decisionFile([pdf, pdf])).toBeNull();
    expect(decisionFile([png, png])).toBeNull();
    expect(decisionFile([])).toBeNull();
    expect(decisionFile([{ filename: 'x.zip', mime: 'application/zip', bytes: new Uint8Array([1]) }])).toBeNull();
  });
});

describe('status watcher: the Morocco approval email (real format, fake numbers)', () => {
  const real = {
    subject: 'Issuance of eVisa - ISR-26-000111',
    text: 'Hello Miss, Sir\n\nYour eVisa application N° *ISR-26-000111-05* is accepted, please\ndownload electronic visa in attachment.\n\nBonjour Madame/Monsieur\n\nVotre demande eVisa N° *ISR-26-000111-05* est acceptée, veuillez\ntélécharger votre visa électronique en pj.',
    html: null,
  };
  it('comes from the ministry host', () => {
    expect(isPortalSender('noreply@maec.gov.ma', PORTAL_EMAIL_FORMATS.MA!.senderHosts)).toBe(true);
  });
  it('names the request even with the traveler suffix', () => {
    const filings = [{ reference: 'ISR-26-000111' }, { reference: 'ISR-26-000112' }];
    expect(findReference(real, filings)).toBe(filings[0]);
  });
  it('is an approval for Morocco, by subject or by body', () => {
    expect(classifyStatusEmail(real, 'MA')).toBe('approved');
    expect(classifyStatusEmail({ ...real, subject: 'eVisa' }, 'MA')).toBe('approved');
    expect(classifyStatusEmail({ subject: real.subject, text: '', html: null }, 'MA')).toBe('approved');
  });
  it('is not read that way for another country, and a refusal next to it stays unclear', () => {
    expect(classifyStatusEmail(real, 'VN')).toBe('unrecognised');
    expect(classifyStatusEmail({ ...real, text: `${real.text}\nYour other application was rejected.` }, 'MA')).toBe('unrecognised');
  });
  it('keeps the attached PDF as the visa', () => {
    const pdf = { filename: 'EVISA_ISR-26-000111-05.pdf', mime: 'application/pdf', bytes: new Uint8Array([37, 80, 68, 70]) };
    expect(decisionFile([pdf])).toEqual({ bytes: pdf.bytes, mime: 'application/pdf' });
  });
});

describe('status watcher: a family, one approval email per traveler', () => {
  const m = (n: string) => ({ subject: 'Issuance of eVisa - ISR-26-000111', text: `Your eVisa application N° *ISR-26-000111-${n}* is accepted`, html: null });
  it('reads the traveler number after the reference', () => {
    expect(referenceSuffix(m('05'), 'ISR-26-000111')).toBe(5);
    expect(referenceSuffix({ subject: 'Issuance of eVisa - ISR-26-000111', text: '', html: null }, 'ISR-26-000111')).toBeNull();
    expect(referenceSuffix({ subject: '', text: 'ISR-26-000111-01 and ISR-26-000111-02', html: null }, 'ISR-26-000111')).toBeNull();
  });
  it('maps the whole set in order, wherever the numbering starts', () => {
    expect([...travelersBySuffix([2, 1, 3], ['a', 'b', 'c'])!]).toEqual([[1, 'a'], [2, 'b'], [3, 'c']]);
    expect([...travelersBySuffix([1, 0], ['a', 'b'])!]).toEqual([[0, 'a'], [1, 'b']]);
  });
  it('maps nothing until every traveler has an email, or when a number repeats', () => {
    expect(travelersBySuffix([1, 2], ['a', 'b', 'c'])).toBeNull();
    expect(travelersBySuffix([1, 1, 2], ['a', 'b', 'c'])).toBeNull();
    expect(travelersBySuffix([1], ['a'])).toBeNull();
  });
});
