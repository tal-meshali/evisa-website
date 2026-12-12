/**
 * A filing as the portal runner takes it (`@evisa/portal-runner` RunInput), from the back office's filing view.
 * Pure: no I/O. The files are given as local paths prepared by the caller (`files` map, by document id).
 */
import { AUTOMATION_CONSENT } from '@evisa/core';
import { defaultOccupation, type RunInput, type RunTraveler } from '@evisa/portal-runner';

type Answer = string | number | boolean | null | undefined;
export interface FilingLike {
  filingId: string;
  tripAnswers: Record<string, Answer>;
  travelers: ReadonlyArray<{
    applicationId: string;
    answers: Record<string, Answer>;
    documents: ReadonlyArray<{ documentId: string; kind: string; source: string; mime: string; superseded: boolean; deleted: boolean }>;
  }>;
  consents: ReadonlyArray<{ key: string; version: number }>;
}

export class FilingInputError extends Error {
  constructor(readonly problems: string[]) {
    super(problems.join('; '));
    this.name = 'FilingInputError';
  }
}

const text = (v: Answer): string => (v === null || v === undefined ? '' : String(v).trim());

/** The document the portal gets for a traveler: the prepared (derived) version, else the traveler's upload. */
export function portalDocument(docs: FilingLike['travelers'][number]['documents'], kind: string) {
  const live = docs.filter((d) => d.kind === kind && !d.superseded && !d.deleted);
  return live.find((d) => d.source === 'derived') ?? live.find((d) => d.source === 'traveler') ?? null;
}

const hasConsent = (f: FilingLike, c: { key: string; minVersion: number }) => f.consents.some((x) => x.key === c.key && x.version >= c.minVersion);

export function toRunInput(
  f: FilingLike,
  opts: { product: RunInput['product']; mailbox: string; files: ReadonlyMap<string, string> },
): RunInput {
  const problems: string[] = [];
  // No occupation given: Employee from 18 on the arrival date, Unemployed under 18 (owner's rule, 2026-12-12).
  const ageDate = text(f.tripAnswers['trip.arrivalDate']) || new Date().toISOString().slice(0, 10);
  const travelers: RunTraveler[] = f.travelers.map((tr, i) => {
    const a = tr.answers;
    const photo = portalDocument(tr.documents, 'photo');
    const page = portalDocument(tr.documents, 'passportPage');
    const sex = text(a['sex']).toUpperCase();
    for (const key of ['surname', 'givenNames', 'dateOfBirth', 'placeOfBirth', 'nationality', 'passport.number', 'passport.issueDate', 'passport.expiryDate'])
      if (!text(a[key])) problems.push(`traveler ${i + 1}: ${key} is missing`);
    return {
      ref: tr.applicationId,
      role: i === 0 ? 'applicant' : 'beneficiary',
      surname: text(a['surname']),
      givenNames: text(a['givenNames']),
      dateOfBirth: text(a['dateOfBirth']),
      placeOfBirth: text(a['placeOfBirth']),
      sex: sex === 'F' || sex === 'M' ? sex : null,
      nationality: text(a['nationality']).toUpperCase(),
      residence: text(a['home.country']).toUpperCase() || null,
      occupation: text(a['occupation']) || defaultOccupation(text(a['dateOfBirth']), ageDate) || '',
      mobile: text(a['mobile']),
      passport: {
        type: text(a['passport.type']) || 'ordinary',
        number: text(a['passport.number']),
        issuingCountry: text(a['passport.issuingCountry']).toUpperCase() || null,
        issuingAuthority: text(a['passport.issuingAuthority']) || null,
        issueDate: text(a['passport.issueDate']),
        expiryDate: text(a['passport.expiryDate']),
      },
      files: {
        ...(photo && opts.files.get(photo.documentId) ? { photo: opts.files.get(photo.documentId)! } : {}),
        ...(page && opts.files.get(page.documentId) ? { passportPage: opts.files.get(page.documentId)! } : {}),
      },
    };
  });
  const purpose = text(f.tripAnswers['trip.purpose']) || 'tourism';
  if (purpose !== 'tourism' && purpose !== 'business') problems.push('trip.purpose is not tourism or business');
  for (const key of ['trip.arrivalDate', 'trip.departureDate']) if (!text(f.tripAnswers[key])) problems.push(`${key} is missing`);
  if (problems.length) throw new FilingInputError(problems);
  return {
    filingId: f.filingId,
    product: opts.product,
    mailbox: opts.mailbox.trim().toLowerCase(),
    trip: {
      purpose: purpose as 'tourism' | 'business',
      arrivalDate: text(f.tripAnswers['trip.arrivalDate']),
      departureDate: text(f.tripAnswers['trip.departureDate']),
      addressInMorocco: text(f.tripAnswers['trip.addressInMorocco']),
    },
    travelers,
    consent: { submitToGovernment: hasConsent(f, AUTOMATION_CONSENT.portalActs), agencyMailbox: hasConsent(f, AUTOMATION_CONSENT.mailbox) },
  };
}
