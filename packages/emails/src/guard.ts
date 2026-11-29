/**
 * Shapes that must never appear in an email (ground rule 5). Used at render time on free-text payload
 * fields and in the guard test on complete renders.
 */

/** One or two optional letters followed by 7 to 9 digits, or any bare run of 7 to 9 digits. */
export const PASSPORT_NUMBER_SHAPE = /(?<![A-Za-z0-9])[A-Za-z]{0,2}\d{7,9}(?![A-Za-z0-9])/;
/** A machine-readable-zone line: a run of 20 or more MRZ characters with a `<` filler, or a name field such as `P<UTOSURNAME<<GIVEN`. Scan text, not raw HTML. */
export const MRZ_SHAPE = /(?=[A-Z0-9<]{20,})[A-Z0-9]*<[A-Z0-9<]*|[PVIAC][A-Z<]<?[A-Z]{3}[A-Z]+<<[A-Z<]+/;
/** A date-of-birth label in any common wording. */
export const DOB_LABEL_SHAPE = /\b(?:date\s+of\s+birth|birth\s*date|birthday|d\.?o\.?b\.?|born(?:\s+on)?)\b/i;
/** Anything that reads as a calendar date. */
export const DATE_VALUE_SHAPE = /\b\d{4}[-/.]\d{1,2}[-/.]\d{1,2}\b|\b\d{1,2}[-/.]\d{1,2}[-/.]\d{2,4}\b|\b\d{1,2}\s+(?:jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\.?\s+\d{2,4}\b/i;
/** A date-of-birth label followed by a value on the same line. */
export const DOB_WITH_VALUE_SHAPE = new RegExp(`${DOB_LABEL_SHAPE.source}[^\\n]{0,20}?(?:[:=]|${DATE_VALUE_SHAPE.source})`, 'i');

export interface PassportDataFinding {
  kind: 'passport_number' | 'mrz' | 'date_of_birth';
  /** Where it was found. The matched text itself is deliberately not included, so it cannot reach a log. */
  where: string;
}

/** Scans free text for passport-number, MRZ and date-of-birth-with-value shapes. */
export function findPassportData(text: string, where: string): PassportDataFinding[] {
  const findings: PassportDataFinding[] = [];
  if (PASSPORT_NUMBER_SHAPE.test(text)) findings.push({ kind: 'passport_number', where });
  if (MRZ_SHAPE.test(text)) findings.push({ kind: 'mrz', where });
  if (DOB_WITH_VALUE_SHAPE.test(text)) findings.push({ kind: 'date_of_birth', where });
  return findings;
}

export class PassportDataInEmailError extends Error {
  readonly findings: PassportDataFinding[];
  constructor(findings: PassportDataFinding[]) {
    super(`Email payload refused: ${findings.map((f) => `${f.kind} shape in ${f.where}`).join('; ')}`);
    this.name = 'PassportDataInEmailError';
    this.findings = findings;
  }
}
