import { describe, expect, it } from 'vitest';
import { findTd3InText } from '@evisa/core';
import { answersFromMrz } from '@/components/FormRenderer';
import { findMrzBoxes, flattenLight } from './mrzLocate';

describe('answersFromMrz', () => {
  const read = (l1: string, l2: string) => findTd3InText(`${l1}\n${l2}`, { currentYear: 2026 })!;
  it('maps the MRZ to field keys', () => {
    const r = read('P<UTOERIKSSON<<ANNA<MARIA<<<<<<<<<<<<<<<<<<<', 'L898902C36UTO7408122F1204159ZE184226B<<<<<10');
    expect(answersFromMrz(r)).toEqual({
      surname: 'ERIKSSON',
      givenNames: 'ANNA MARIA',
      'passport.number': 'L898902C3',
      nationality: 'UTO',
      'passport.issuingCountry': 'UTO',
      dateOfBirth: '1974-08-12',
      'passport.expiryDate': '2012-04-15',
      sex: 'F',
      'passport.type': 'ordinary',
    });
  });
});

/** A white picture with two rows of dark "characters", like an MRZ, and some short text above. */
function page(): { data: Uint8ClampedArray; width: number; height: number } {
  const width = 800, height = 500;
  const data = new Uint8ClampedArray(width * height).fill(235);
  const block = (x: number, y: number, w: number, h: number) => {
    for (let yy = y; yy < y + h; yy++) for (let xx = x; xx < x + w; xx++) data[yy * width + xx] = 20;
  };
  for (const y of [400, 440]) for (let i = 0; i < 44; i++) block(40 + i * 16, y, 9, 22);
  for (let i = 0; i < 8; i++) block(300 + i * 14, 100, 8, 16);
  return { data, width, height };
}

describe('findMrzBoxes', () => {
  it('finds the two MRZ lines as one box and ignores short text', () => {
    const [box] = findMrzBoxes(page());
    expect(box).toBeDefined();
    expect(box!.y).toBeGreaterThan(350);
    expect(box!.y + box!.height).toBeGreaterThan(455);
    expect(box!.width).toBeGreaterThan(600);
  });
  it('finds nothing on a blank picture', () => {
    expect(findMrzBoxes({ data: new Uint8ClampedArray(400 * 300).fill(200), width: 400, height: 300 })).toEqual([]);
  });
});

describe('flattenLight', () => {
  it('brings ink on dim paper to the same contrast as on bright paper', () => {
    const width = 20, height = 1;
    const data = new Uint8ClampedArray([...Array(10).fill(100), 50, ...Array(9).fill(100)]);
    const flat = flattenLight({ data, width, height }, 7);
    expect(flat[0]).toBe(255);
    expect(flat[10]).toBeLessThan(130);
  });
});
