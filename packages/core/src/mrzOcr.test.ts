import { describe, expect, it } from 'vitest';
import { cleanMrzLine, findTd3InText, mrzNamesMayBeTruncated } from './mrz';

// ICAO 9303 specimen (a fictional person and state).
const L1 = 'P<UTOERIKSSON<<ANNA<MARIA<<<<<<<<<<<<<<<<<<<';
const L2 = 'L898902C36UTO7408122F1204159ZE184226B<<<<<10';
const opts = { currentYear: 2026 };

describe('findTd3InText (reading OCR output)', () => {
  it('finds a clean MRZ among other text', () => {
    const r = findTd3InText(`PASSPORT\nSurname ERIKSSON\n${L1}\n${L2}\n`, opts);
    expect(r?.lines).toEqual([L1, L2]);
    expect(r?.mrz).toMatchObject({ surname: 'ERIKSSON', givenNames: 'ANNA MARIA', passportNumber: 'L898902C3', dateOfBirth: '1974-08-12', expiryDate: '2012-04-15', sex: 'F' });
  });

  it('repairs look-alike characters by position', () => {
    // O for 0 in dates, 5 for S in the name, I for 1, a lower-case line and spaces.
    const l1 = 'P<UT0ERIK55ON<<ANNA<MARIA<<<<<<<<<<<<<<<<<<<';
    const l2 = 'L898902C36UT074O8I22F12O4159ZE184226B<<<<<1O';
    const r = findTd3InText(`${l1.toLowerCase()}\n${l2.slice(0, 20)} ${l2.slice(20)}`, opts);
    expect(r?.lines).toEqual([L1, L2]);
  });

  it('repairs a passport number with a misread character using its check digit', () => {
    const r = findTd3InText(`${L1}\nL8989O2C36UTO7408122F1204159ZE184226B<<<<<10`, opts);
    expect(r?.mrz.passportNumber).toBe('L898902C3');
  });

  it('adds a dropped filler and removes an extra one', () => {
    expect(findTd3InText(`${L1}\nL898902C36UTO7408122F1204159ZE184226B<<<<10`, opts)?.lines[1]).toBe(L2);
    expect(findTd3InText(`${L1}\nL898902C36UTO7408122F1204159ZE184226B<<<<<<10`, opts)?.lines[1]).toBe(L2);
  });

  it('pads a short first line and maps « to <<', () => {
    expect(findTd3InText(`P<UTOERIKSSON«ANNA<MARIA<<<<<<\n${L2}`, opts)?.lines[0]).toBe(L1);
  });

  it('never takes a heading for line 1', () => {
    expect(findTd3InText(`PASSPORTSPECIMENNOTAREALDOCUMENT\n${L2}`, opts)).toBeNull();
    expect(findTd3InText(`PASSPORTSPECIMENNOTAREALDOCUMENT\n${L1}\n${L2}`, opts)?.lines).toEqual([L1, L2]);
  });

  it('refuses a reading whose check digits fail', () => {
    expect(findTd3InText(`${L1}\nL898902C36UTO7408122F1204159ZE184226B<<<<<19`, opts)).toBeNull();
    expect(findTd3InText('nothing here', opts)).toBeNull();
  });

  it('cleans a raw OCR line', () => {
    expect(cleanMrzLine(' p<uto «x ')).toBe('P<UTO<<X');
  });

  it('flags a name that fills line 1', () => {
    expect(mrzNamesMayBeTruncated(L1)).toBe(false);
    expect(mrzNamesMayBeTruncated('P<UTOVERYLONGSURNAMEXXXXXXXXX<<GIVENNAMESXXX')).toBe(true);
  });
});
