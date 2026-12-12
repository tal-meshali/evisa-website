import { describe, expect, it } from 'vitest';
import { deadlineView } from '@/lib/deadline';
import { formatMoney, israelDate, parseAmount } from '@/lib/format';
import { NextRequest } from 'next/server';
import { proxy } from '@/proxy';
import { classifySearch } from '@/lib/search';
import { decisionRefusal, genericRefusal, readyRefusal, submitRefusal } from '@/lib/refusals';
import { t } from '@/messages/en';

const now = new Date('2026-11-29T08:00:00Z'); // 10:00 in Israel

describe('deadline cell', () => {
  const base = { fileByAt: null, lastSafeFilingDate: null, filedAt: null, decidedOn: null };
  it('decided, filed, waiting', () => {
    expect(deadlineView({ ...base, statuses: ['approved', 'rejected'], decidedOn: '2026-11-20' }, now).rule).toBe(1);
    expect(deadlineView({ ...base, statuses: ['submitted', 'approved'], filedAt: now }, now).rule).toBe(2);
    const w = deadlineView({ ...base, statuses: ['needs_fixes', 'draft'], lastSafeFilingDate: '2026-11-28' }, now);
    expect(w.rule).toBe(3);
    expect(w.sub?.urgency).toBe('overdue');
  });
  it('overdue, today, tomorrow, later', () => {
    expect(deadlineView({ ...base, statuses: ['draft'], fileByAt: new Date('2026-11-29T05:00:00Z') }, now)).toMatchObject({ rule: 4, urgency: 'overdue' });
    expect(deadlineView({ ...base, statuses: ['draft'], fileByAt: new Date('2026-11-29T15:00:00Z') }, now)).toMatchObject({ rule: 5, urgency: 'today' });
    expect(deadlineView({ ...base, statuses: ['draft'], fileByAt: new Date('2026-11-30T10:00:00Z') }, now).rule).toBe(6);
    expect(deadlineView({ ...base, statuses: ['draft'], fileByAt: new Date('2026-12-04T10:00:00Z') }, now).rule).toBe(7);
  });
});

describe('search terms in the address bar', () => {
  it('never puts a passport-like term in the URL', () => {
    expect(classifySearch('ZZ1234567')).toMatchObject({ kind: 'sensitive', urlSafe: false });
    expect(classifySearch(' dv10001 ')).toMatchObject({ kind: 'order', term: 'DV-10001', urlSafe: true });
    expect(classifySearch('Tester')).toMatchObject({ kind: 'name', urlSafe: true });
    // A government reference has digits too: it is searched by POST and never shown in the address bar.
    expect(classifySearch('LK-ETA-0001')).toMatchObject({ kind: 'sensitive', urlSafe: false });
  });
  it('the proxy drops a passport-shaped ?q= with 303 before anything renders (review S6)', () => {
    for (const cookie of ['', 'bo_session=x']) {
      const req = new NextRequest('http://localhost:3001/applications?status=draft&q=ZZ1000020', { headers: cookie ? { cookie } : {} });
      const res = proxy(req);
      expect(res.status).toBe(303);
      const to = new URL(res.headers.get('location')!);
      expect(to.pathname).toBe('/applications');
      expect(to.search).toBe('?status=draft');
      expect(res.headers.get('location')).not.toMatch(/ZZ\d/);
      // The breadcrumb's return cookie never stores it either.
      expect(res.headers.get('set-cookie') ?? '').not.toMatch(/ZZ\d/);
    }
  });
  it('the proxy lets an order number or a name through', () => {
    for (const q of ['DV-20001', 'TESTER']) {
      const res = proxy(new NextRequest(`http://localhost:3001/applications?q=${q}`, { headers: { cookie: 'bo_session=x' } }));
      expect(res.status).toBe(200);
    }
  });
});

describe('money and dates', () => {
  it('parses and formats amounts in minor units', () => {
    expect(parseAmount('99.50', 'ILS')).toBe(9950);
    expect(parseAmount('-1', 'ILS')).toBeNull();
    expect(formatMoney(9950, 'ILS')).toContain('99.50');
  });
  it('uses the Israel calendar date', () => {
    expect(israelDate(new Date('2026-11-29T22:30:00Z'))).toBe('2026-11-30');
  });
});

describe('refusal messages', () => {
  const nameOf = () => 'TESTER, FAKE A';
  it('gives each Mark-as-submitted refusal its own sentence and target', () => {
    expect(submitRefusal({ code: 'reference_missing', details: {} }, { nameOf })).toEqual({ message: t('sub.refused.reference'), target: { kind: 'reference' } });
    expect(submitRefusal({ code: 'step_not_ticked', details: { stepKey: 'captcha', label: 'CAPTCHA' } }, { nameOf }).target).toEqual({ kind: 'step', stepKey: 'captcha' });
    expect(submitRefusal({ code: 'gov_fee_not_recorded', details: {} }, { nameOf }).target).toEqual({ kind: 'payment' });
    expect(submitRefusal({ code: 'checks_stale', details: { applicationId: 'a' } }, { nameOf }).message).toContain('TESTER, FAKE A');
    expect(submitRefusal({ code: 'mfa_required', details: {} }, { nameOf }).target).toEqual({ kind: 'stepUp' });
  });
  it('maps the codes added after the backend review', () => {
    expect(readyRefusal({ code: 'checks_stale', details: {} })).toBe(t('ready.refused.other'));
    expect(genericRefusal({ code: 'config_version_unavailable', details: {} })).toBe(t('error.configVersion'));
    expect(genericRefusal({ code: 'database_error', details: {} })).toBe(t('error.generic'));
    expect(decisionRefusal({ code: 'invalid_input', details: { field: 'decisionDate' } })).toEqual({ message: t('rd.date.range'), field: 'date' });
  });
  it('never shows the service code itself', () => {
    for (const code of ['weird_code', 'database_error', 'not_found']) {
      expect(genericRefusal({ code, details: {} })).not.toContain(code);
      expect(submitRefusal({ code, details: {} }, { nameOf }).message).not.toContain(code);
    }
  });
});
