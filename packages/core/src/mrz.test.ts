import { describe, expect, it } from 'vitest';
import { checkDocuments, checkMrzAgainstAnswers, runApplicationChecks } from './checks';
import { fixtureAnswers, fixtureFamily, fixturePerson } from './fixtures';
import { mrzCheckDigit, parseMrzTd3 } from './mrz';

// ICAO 9303 specimen (a fictional person and state).
const L1 = 'P<UTOERIKSSON<<ANNA<MARIA<<<<<<<<<<<<<<<<<<<';
const L2 = 'L898902C36UTO7408122F1204159ZE184226B<<<<<10';

/** Build a fake TD3 MRZ with correct check digits. */
export function fakeMrz(o: { surname: string; given: string; number: string; nationality: string; dob: string; sex: string; expiry: string }): string {
  const pad = (s: string, n: number) => s.padEnd(n, '<').slice(0, n);
  const l1 = pad(`P<${o.nationality}${o.surname.replace(/ /g, '<')}<<${o.given.replace(/ /g, '<')}`, 44);
  const num = pad(o.number, 9), personal = pad('', 14);
  const a = num + mrzCheckDigit(num), b = o.dob + mrzCheckDigit(o.dob), c = o.expiry + mrzCheckDigit(o.expiry), d = personal + '<';
  const composite = mrzCheckDigit(a + b + c + personal + '0');
  void d;
  return `${l1}\n${a}${o.nationality}${b}${o.sex}${c}${personal}0${composite}`;
}

describe('MRZ check digits', () => {
  it('computes ICAO check digits', () => {
    expect(mrzCheckDigit('L898902C3')).toBe(6);
    expect(mrzCheckDigit('740812')).toBe(2);
    expect(mrzCheckDigit('120415')).toBe(9);
    expect(mrzCheckDigit('ZE184226B<<<<<')).toBe(1);
    expect(mrzCheckDigit('AB2134<<<')).toBe(5);
  });
  it('parses the ICAO specimen', () => {
    const r = parseMrzTd3([L1, L2], { currentYear: 2026 });
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.mrz).toMatchObject({
      valid: true,
      surname: 'ERIKSSON',
      givenNames: 'ANNA MARIA',
      passportNumber: 'L898902C3',
      issuingState: 'UTO',
      nationality: 'UTO',
      dateOfBirth: '1974-08-12',
      sex: 'F',
      expiryDate: '2012-04-15',
      personalNumber: 'ZE184226B',
    });
    expect(Object.values(r.mrz.checks).every(Boolean)).toBe(true);
  });
  it('accepts one string with a line break, lower case and stray spaces', () => {
    const r = parseMrzTd3(`${L1.toLowerCase()} \n ${L2}\n`, { currentYear: 2026 });
    expect(r.ok && r.mrz.valid).toBe(true);
  });
  it.each([
    ['passport number', 0, 'passportNumber'],
    ['date of birth', 13, 'dateOfBirth'],
    ['expiry date', 21, 'expiryDate'],
    ['personal number', 28, 'personalNumber'],
  ] as const)('detects a changed character in the %s', (_n, pos, check) => {
    const ch = L2[pos] === '9' ? '8' : '9';
    const bad = L2.slice(0, pos) + ch + L2.slice(pos + 1);
    const r = parseMrzTd3([L1, bad], { currentYear: 2026 });
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.mrz.valid).toBe(false);
    expect(r.mrz.checks[check]).toBe(false);
    expect(r.mrz.checks.composite).toBe(false);
  });
  it('detects a wrong composite digit alone', () => {
    const r = parseMrzTd3([L1, L2.slice(0, 43) + '1'], { currentYear: 2026 });
    expect(r.ok && !r.mrz.valid && r.mrz.checks.passportNumber && !r.mrz.checks.composite).toBe(true);
  });
  it('refuses wrong shapes', () => {
    expect(parseMrzTd3(L1)).toEqual({ ok: false, reason: 'wrong_line_count' });
    expect(parseMrzTd3([L1, L2.slice(1)])).toEqual({ ok: false, reason: 'wrong_length' });
    expect(parseMrzTd3([L1, L2.slice(0, 43) + '!'])).toEqual({ ok: false, reason: 'invalid_characters' });
    expect(parseMrzTd3(['I' + L1.slice(1), L2])).toEqual({ ok: false, reason: 'not_a_passport' });
  });
  it('reads centuries sensibly', () => {
    const r = parseMrzTd3(fakeMrz({ surname: 'TESTER', given: 'FAKE', number: 'ZZ1234567', nationality: 'ISR', dob: '150111', sex: 'M', expiry: '320101' }), { currentYear: 2026 });
    expect(r.ok && r.mrz.valid && r.mrz.dateOfBirth).toBe('2015-01-11');
    expect(r.ok && r.mrz.expiryDate).toBe('2032-01-01');
  });
});

describe('checks', () => {
  const answers = fixtureAnswers(0);
  const mrz = fakeMrz({ surname: 'TESTER', given: 'FAKE A', number: 'ZZ1234567', nationality: 'ISR', dob: '900315', sex: 'F', expiry: '320101' });

  it('without an MRZ, passport fields are unverified ("typed by traveler"), not failed', () => {
    const r = checkMrzAgainstAnswers(answers, null);
    expect(r.map((x) => x.fieldKey).sort()).toEqual(['dateOfBirth', 'givenNames', 'nationality', 'passport.expiryDate', 'passport.number', 'surname']);
    expect(r.every((x) => x.result === 'unverified' && x.detail === 'typed_by_traveler')).toBe(true);
  });
  it('with a matching MRZ they pass; a mismatch fails without leaking either value', () => {
    expect(checkMrzAgainstAnswers(answers, mrz, { currentYear: 2026 }).every((x) => x.result === 'pass')).toBe(true);
    const r = checkMrzAgainstAnswers({ ...answers, 'passport.number': 'ZZ7654321' }, mrz, { currentYear: 2026 });
    const bad = r.filter((x) => x.result === 'fail');
    expect(bad).toEqual([{ fieldKey: 'passport.number', rule: 'mrzMatch', result: 'fail', detail: 'differs_from_passport' }]);
    expect(JSON.stringify(r)).not.toMatch(/ZZ\d{7}/);
  });
  it('an MRZ with a bad check digit verifies nothing', () => {
    const broken = mrz.replace('ZZ1234567', 'ZZ1234568');
    expect(checkMrzAgainstAnswers(answers, broken, { currentYear: 2026 }).every((x) => x.result === 'unverified' && x.detail === 'mrz_unreadable')).toBe(true);
  });
  it('required documents', () => {
    expect(checkDocuments(fixtureFamily, [{ id: 'd1', kind: 'photo' }])).toEqual([
      { fieldKey: 'document.passportPage', rule: 'documentRequired', result: 'fail', detail: 'missing' },
      { documentId: 'd1', rule: 'documentPresent', result: 'unverified', detail: 'uploaded_not_reviewed' },
    ]);
  });
  it('full run: results carry field keys and rule names, never values', () => {
    const r = runApplicationChecks({
      config: fixturePerson,
      travelerAnswers: { ...answers, 'passport.expiryDate': '2027-02-01', 'passport.mrz': mrz },
      tripAnswers: { 'contact.phone': '+972501234567' },
      today: '2026-12-20',
      arrivalDate: '2027-01-10',
      exitDate: '2027-01-30',
    });
    const fails = r.filter((x) => x.result === 'fail').map((x) => `${x.fieldKey}:${x.rule}`);
    // Expiry is before exit + 30 days, and differs from the MRZ.
    expect(fails.sort()).toEqual(['passport.expiryDate:mrzMatch', 'passport.expiryDate:passportValidity']);
    expect(r.find((x) => x.rule === 'applyWindow')).toMatchObject({ result: 'pass' });
    expect(r.every((x) => (x.fieldKey ? !x.documentId : !!x.documentId))).toBe(true);
    const text = JSON.stringify(r);
    for (const v of ['ZZ1234567', 'TESTER', '1990-03-15', '+972501234567']) expect(text).not.toContain(v);
  });
  it('too late to apply is a failure, too early is not', () => {
    const base = { config: fixturePerson, travelerAnswers: answers, tripAnswers: { 'contact.phone': '+972501234567' }, arrivalDate: '2027-01-10', exitDate: '2027-01-30' };
    expect(runApplicationChecks({ ...base, today: '2027-01-05' }).find((x) => x.rule === 'applyWindow')!.result).toBe('fail');
    expect(runApplicationChecks({ ...base, today: '2026-10-01' }).find((x) => x.rule === 'applyWindow')!.result).toBe('unverified');
  });
});
