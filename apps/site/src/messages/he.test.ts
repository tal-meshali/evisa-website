import { describe, expect, it } from 'vitest';
import { en } from './en';
import { he } from './he';
import { messagesFor } from './index';

const holes = (text: string) => [...new Set(text.match(/\{\w+\}/g) ?? [])].sort();
const tags = (text: string) => (text.match(/<\/?\w+>/g) ?? []).sort();
const hebrew = he as Record<string, string>;

describe('Hebrew messages', () => {
  it('has every English message and nothing else (but the dual forms)', () => {
    expect(Object.keys(en).filter((k) => !hebrew[k])).toEqual([]);
    expect(Object.keys(he).filter((k) => !(k in en) && !(k.endsWith('.two') && `${k.slice(0, -4)}.other` in en))).toEqual([]);
  });

  it('keeps the placeholders and the links of the English', () => {
    for (const [key, text] of Object.entries(en)) {
      const own = holes(hebrew[key]!);
      // Hebrew writes "one day" in words, so the singular may leave the number out.
      const wanted = key.endsWith('.one') ? holes(text).filter((h) => h !== '{count}' || own.includes(h)) : holes(text);
      expect(own, key).toEqual(wanted);
      expect(tags(hebrew[key]!), key).toEqual(tags(text));
    }
  });

  it('follows the tone rules: no exclamation marks, no dashes as punctuation', () => {
    for (const [key, text] of Object.entries(he)) expect(/!|\u2014/.test(text), key).toBe(false);
  });

  it('formats for a Hebrew reader', () => {
    const m = messagesFor('he');
    expect(m.dir).toBe('rtl');
    expect(m.formatDate('2027-05-12')).toBe('12 במאי 2027');
    expect(m.formatMoney(28400, 'ILS')).toContain('284.00');
    expect(m.t('footer.private', { brand: 'X' })).toMatch(/לא אתר ממשלתי|אינו אתר ממשלתי|אינה אתר ממשלתי/);
  });

  it('keeps Latin values together inside a Hebrew sentence', () => {
    const m = messagesFor('he');
    expect(m.t('fix.order', { country: 'מרוקו', product: 'ויזה', orderNo: 'DV-100001' })).toContain('\u2068DV-100001\u2069');
    expect(m.t('fix.order', { country: 'מרוקו', product: 'ויזה', orderNo: 'DV-100001' })).not.toContain('\u2068מרוקו');
  });

  it('falls back to English only for a config text with no Hebrew', () => {
    expect(messagesFor('he').loc({ en: 'White' })).toBe('White');
    expect(messagesFor('he').loc({ en: 'White', he: 'לבן' })).toBe('לבן');
  });
});
