import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { REFUND_REASONS, REPORT_KINDS } from '@/lib/mapping';
import { boldParts, en, t, tn } from '@/messages/en';

const root = join(__dirname, '..');
function sources(dir: string): string[] {
  return readdirSync(dir).flatMap((n) => {
    if (['node_modules', '.next', '.next-e2e', 'tests', 'e2e'].includes(n)) return [];
    const p = join(dir, n);
    return statSync(p).isDirectory() ? sources(p) : /\.(ts|tsx)$/.test(n) ? [p] : [];
  });
}

describe('messages', () => {
  it('has every key built from a template string', () => {
    const keys = new Set(Object.keys(en));
    const needed = [
      ...Object.keys(REFUND_REASONS).map((k) => `refund.reason.${k}`),
      ...Object.keys(REPORT_KINDS).map((k) => `report.kind.${k}`),
      ...['single', 'double', 'multiple'].map((k) => `detail.entries.${k}`),
      ...['light', 'dark', 'system'].map((k) => `account.theme.${k}`),
    ];
    for (const k of needed) expect(keys, k).toContain(k);
  });
  it('has both plural forms for every tn() base used', () => {
    const bases = new Set<string>();
    for (const f of sources(root)) for (const m of readFileSync(f, 'utf8').matchAll(/\btn\('([\w.]+)'/g)) bases.add(m[1]!);
    for (const b of bases) {
      expect(en, `${b}.one`).toHaveProperty([`${b}.one`]);
      expect(en, `${b}.other`).toHaveProperty([`${b}.other`]);
    }
  });
  it('fills parameters and leaves a missing one visible', () => {
    expect(t('refund.tooMuch', { left: '₪10.00' })).toBe('Only ₪10.00 is left on this line.');
    expect(t('refund.tooMuch')).toContain('{left}');
    expect(tn('due.overdueDays', 1)).not.toBe(tn('due.overdueDays', 2));
  });
  it('splits one bold part', () => {
    expect(boldParts('a **b** c')).toEqual(['a ', 'b', ' c']);
    expect(boldParts('plain')).toEqual(['plain', '', '']);
  });
  it('has no empty message and no passport-shaped example value', () => {
    for (const [k, v] of Object.entries(en)) {
      expect(v.trim(), k).not.toBe('');
      expect(v, k).not.toMatch(/\b[A-Z]{1,2}\d{6,9}\b/);
    }
  });
  it('no inline style attribute anywhere in the app (strict CSP)', () => {
    for (const f of sources(root)) expect(readFileSync(f, 'utf8'), f).not.toMatch(/\sstyle=\{/);
  });
});
