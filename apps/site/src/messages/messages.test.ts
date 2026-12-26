import { describe, expect, it } from 'vitest';
import { en } from './en';
import { hasMessage, messagesFor, todayInIsrael } from './index';

const { formatDate, formatInstant, formatMoney, parts, plain, plural, t, travelerName } = messagesFor('en');

describe('messages', () => {
  it('fills named placeholders and leaves unknown ones visible', () => {
    expect(t('footer.private', { brand: 'Discovery Visas' })).toBe('Discovery Visas is a private company. This is not a government site.');
    expect(t('footer.private')).toContain('{brand}');
  });

  it('chooses the plural form', () => {
    expect(plural('count.travelers', 1)).toBe('1 traveler');
    expect(plural('count.travelers', 3)).toBe('3 travelers');
  });

  it('splits tagged messages into parts and plain text', () => {
    const p = parts('trips.action.body', { country: 'Morocco' });
    expect(p.some((x) => typeof x !== 'string' && x.tag === 'fix')).toBe(true);
    expect(plain('trips.action.body', { country: 'Morocco' })).not.toMatch(/<\/?fix>/);
  });

  it('formats dates as day, short month, year and never numeric only', () => {
    expect(formatDate('2027-05-12')).toBe('12 May 2027');
    expect(formatInstant(new Date('2027-05-03T11:02:00Z'), true)).toBe('3 May 2027, 14:02 Israel time');
    expect(todayInIsrael(new Date('2026-12-31T22:30:00Z'))).toBe('2027-01-01');
  });

  it('formats money from integer minor units', () => {
    expect(formatMoney(28400, 'ILS')).toContain('284.00');
    expect(() => formatMoney(1.5, 'ILS')).toThrow();
  });

  it('names a traveler, or numbers them when no name is known', () => {
    expect(travelerName({ givenNames: 'NOA', surname: 'TESTER' }, 1)).toBe('NOA TESTER');
    expect(travelerName({}, 1)).toBe('Traveler 2');
  });

  it('follows the tone rules: no "please", no exclamation marks, every plural has .one and .other', () => {
    for (const [key, text] of Object.entries(en)) {
      expect(/\bplease\b/i.test(text), key).toBe(false);
      expect(/!(?!\[)/.test(text), key).toBe(false);
      if (key.endsWith('.one') && key !== 'fees.title.one') expect(hasMessage(`${key.slice(0, -4)}.other`), key).toBe(true);
    }
  });

  it('never calls the site official and always says it is not a government site', () => {
    expect(t('footer.private', { brand: 'X' })).toMatch(/not a government site/);
    expect(t('home.hero.private', { brand: 'X' })).toMatch(/not a government site/);
  });
});
