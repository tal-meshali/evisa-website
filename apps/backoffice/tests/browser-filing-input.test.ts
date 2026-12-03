/** The filing → portal-runner input mapping (lib/browser-filing/input.ts). Fake data only. */
import { describe, expect, it } from 'vitest';
import { FilingInputError, portalDocument, toRunInput, type FilingLike } from '@/lib/browser-filing/input';

const doc = (documentId: string, kind: string, source = 'traveler', extra: Partial<{ superseded: boolean; deleted: boolean }> = {}) =>
  ({ documentId, kind, source, mime: kind === 'photo' ? 'image/jpeg' : 'application/pdf', superseded: false, deleted: false, ...extra });

const answers = (n: number) => ({
  surname: 'Tester', givenNames: `Fake ${n}`, dateOfBirth: '1990-03-15', placeOfBirth: 'Fake City', sex: 'f', nationality: 'isr', 'home.country': 'ISR',
  occupation: 'Employee', mobile: '+972500000000', 'passport.number': `ZZ000000${n}`, 'passport.type': 'ordinary', 'passport.issuingCountry': 'ISR',
  'passport.issueDate': '2022-01-10', 'passport.expiryDate': '2032-01-09',
});

const filing = (consents: FilingLike['consents']): FilingLike => ({
  filingId: 'f-1',
  tripAnswers: { 'trip.purpose': 'tourism', 'trip.arrivalDate': '2027-01-10', 'trip.departureDate': '2027-01-20', 'trip.addressInMorocco': 'Fake Riad' },
  travelers: [
    { applicationId: 'a-1', answers: answers(1), documents: [doc('p1', 'photo'), doc('p1d', 'photo', 'derived'), doc('pp1', 'passportPage')] },
    { applicationId: 'a-2', answers: answers(2), documents: [doc('p2', 'photo'), doc('pp2', 'passportPage', 'traveler', { deleted: true })] },
  ],
  consents,
});

const files = new Map([['p1d', '/tmp/x/1-photo.jpg'], ['pp1', '/tmp/x/2-page.pdf'], ['p2', '/tmp/x/3-photo.jpg']]);

describe('toRunInput', () => {
  it('maps the filing: roles in order, our formats kept, prepared files by document', () => {
    const r = toRunInput(filing([{ key: 'submitToGovernment', version: 2 }, { key: 'agencyMailbox', version: 2 }]), { product: 'evisa-express', mailbox: ' Filings@Agency.Example.Test ', files });
    expect(r.product).toBe('evisa-express');
    expect(r.mailbox).toBe('filings@agency.example.test');
    expect(r.travelers.map((t) => t.role)).toEqual(['applicant', 'beneficiary']);
    expect(r.travelers[0]).toMatchObject({ sex: 'F', nationality: 'ISR', residence: 'ISR', passport: { number: 'ZZ0000001', issueDate: '2022-01-10' } });
    expect(r.travelers[0]!.files).toEqual({ photo: '/tmp/x/1-photo.jpg', passportPage: '/tmp/x/2-page.pdf' });
    expect(r.travelers[1]!.files).toEqual({ photo: '/tmp/x/3-photo.jpg' }); // the deleted page is not used
    expect(r.consent).toEqual({ submitToGovernment: true, agencyMailbox: true });
  });
  it('consent edition 1 covers neither the portal acts nor the mailbox', () => {
    const r = toRunInput(filing([{ key: 'submitToGovernment', version: 1 }, { key: 'agencyMailbox', version: 1 }]), { product: 'evisa-standard', mailbox: 'x@y.test', files });
    expect(r.consent).toEqual({ submitToGovernment: false, agencyMailbox: false });
  });
  it('refuses a filing with a missing answer, naming the field and never a value', () => {
    const f = filing([]);
    delete (f.travelers[1]!.answers as Record<string, unknown>)['passport.number'];
    expect(() => toRunInput(f, { product: 'evisa-standard', mailbox: 'x@y.test', files })).toThrow(FilingInputError);
    expect(() => toRunInput(f, { product: 'evisa-standard', mailbox: 'x@y.test', files })).toThrow('traveler 2: passport.number is missing');
  });
  it('prefers the prepared version of a document', () => {
    expect(portalDocument([doc('a', 'photo'), doc('b', 'photo', 'derived')], 'photo')?.documentId).toBe('b');
    expect(portalDocument([doc('a', 'photo', 'derived', { superseded: true }), doc('c', 'photo')], 'photo')?.documentId).toBe('c');
  });
});
