import { describe, expect, it } from 'vitest';
import { getOffered, HAND_STEP_KINDS } from '@evisa/countries';
import { findForbiddenAutomation } from '../forbidden';
import { assertLoopbackUrl, isLoopbackHost, isPublicDnsName } from '../loopback';
import { checkTargetAgainstConfig, mappingFindings, targetOverrides } from '../target-check';
import { isAutomatedStep, isHandoffStep, parseTarget, Target } from '../target-schema';
import { getMockTarget, listTargets } from './index';
import { lkMock } from './lk-mock';
import { maMock } from './ma-mock';
import { vnMock } from './vn-mock';

describe('registered targets', () => {
  it('there are exactly three, all mocks: LK, MA, VN. No live target exists in this package', () => {
    expect(listTargets().map((t) => t.id)).toEqual(['lk-mock', 'ma-mock', 'vn-mock']);
    expect(listTargets().every((t) => t.environment === 'mock')).toBe(true);
    expect(getMockTarget('ma')?.id).toBe('ma-mock');
    expect(getMockTarget('TZ')).toBeUndefined();
  });

  it('every host of every target is loopback (127.0.0.1 or localhost)', () => {
    for (const t of listTargets()) {
      expect(t.allowedHosts.length).toBeGreaterThan(0);
      for (const h of t.allowedHosts) expect(['127.0.0.1', 'localhost'], `${t.id}: ${h}`).toContain(h);
      expect(() => assertLoopbackUrl(t.startUrl)).not.toThrow();
      expect(JSON.stringify(t)).not.toMatch(/https:\/\/|\.gov|\.ma\b|\.vn\b|\.lk\b/);
    }
  });

  it('every target is plain data, passes the schema and the static guard', () => {
    for (const raw of [lkMock, maMock, vnMock]) {
      expect(JSON.parse(JSON.stringify(raw))).toEqual(raw);
      expect(Target.safeParse(raw).success).toBe(true);
      expect(findForbiddenAutomation(parseTarget(raw))).toEqual([]);
    }
  });

  it('every hand kind is a hand-off with words only, and each target hands off the final submit and the payment', () => {
    const hand = new Set<string>(HAND_STEP_KINDS);
    for (const t of listTargets()) {
      for (const s of t.steps) {
        expect(isHandoffStep(s)).toBe(hand.has(s.kind));
        if (isHandoffStep(s)) expect(Object.keys(s).sort()).toEqual(Object.keys(s).filter((k) => ['key', 'kind', 'configStep', 'instruction', 'movedOn'].includes(k)).sort());
      }
      const kinds = t.steps.map((s) => s.kind);
      expect(kinds).toContain('finalSubmit');
      expect(kinds).toContain('payment');
      expect(kinds).toContain('review');
      expect(kinds).toContain('declaration');
    }
    expect(getMockTarget('MA')!.steps.map((s) => s.kind)).toEqual(expect.arrayContaining(['captcha', 'emailLink', 'otp']));
    expect(getMockTarget('VN')!.steps.map((s) => s.kind)).toEqual(expect.arrayContaining(['captcha', 'otp']));
    expect(getMockTarget('LK')!.steps.map((s) => s.kind)).toContain('terms');
  });

  it('every target agrees with its country config', () => {
    for (const t of listTargets()) expect({ id: t.id, issues: checkTargetAgainstConfig(t, getOffered(t.country)) }).toEqual({ id: t.id, issues: [] });
  });

  it('checkTargetAgainstConfig catches an automated step that points at a by-hand step, and unknown fields', () => {
    const raw = structuredClone(lkMock) as { steps: Array<Record<string, unknown>> };
    raw.steps[0]!['configStep'] = 'acceptTerms';
    (raw.steps[3]!['fields'] as unknown[]).push({ key: 'shoeSize', control: 'text', selector: '#shoe' });
    const issues = checkTargetAgainstConfig(parseTarget(raw), getOffered('LK'));
    expect(issues.join('\n')).toMatch(/"openApply" is automated but the config's step "acceptTerms" is done by hand/);
    expect(issues.join('\n')).toMatch(/no field "shoeSize"/);
    expect(checkTargetAgainstConfig(parseTarget(lkMock), getOffered('MA'))[0]).toMatch(/Target is for LK/);
  });

  it('checkTargetAgainstConfig: every automated step names an automatable, not-by-hand config step (review B1, S5)', () => {
    const lk = getOffered('LK');
    // the reviewer's (C) row: no configStep at all (the schema also refuses it; the check stands on its own)
    const raw = parseTarget(lkMock);
    const noStep = { ...raw, steps: raw.steps.map((s, i) => (i === 0 ? { ...s, configStep: undefined } : s)) } as unknown as Target;
    expect(checkTargetAgainstConfig(noStep, lk).join('\n')).toMatch(/"openApply" is automated but names no config portal step/);
    // a config step of a kind that is not automatable, even when marked byHand: false
    const odd = structuredClone(lk);
    odd.portal.steps.find((s) => s.key === 'openApply')!.kind = 'review';
    (odd.portal.steps.find((s) => s.key === 'openApply') as { byHand: boolean }).byHand = false;
    expect(checkTargetAgainstConfig(raw, odd).join('\n')).toMatch(/kind review, which is not automatable|done by hand/);
  });

  it('checkTargetAgainstConfig: a checkbox only for a boolean config field (review B1)', () => {
    // the reviewer's (C) row: a declaration checkbox through the "countryOfBirth" field
    const t = structuredClone(lkMock) as { steps: Array<Record<string, unknown>> };
    (t.steps.find((s) => s['key'] === 'applicants')!['fields'] as unknown[]).push({ key: 'countryOfBirth', control: 'checkbox', selector: '#chkAgreed' });
    expect(checkTargetAgainstConfig(parseTarget(t), getOffered('LK')).join('\n')).toMatch(/"countryOfBirth" is a \w+, so it may not be ticked/);
    const ok = structuredClone(lkMock) as { steps: Array<Record<string, unknown>> };
    (ok.steps.find((s) => s['key'] === 'applicants')!['fields'] as unknown[]).push({ key: 'covidVaccinated', control: 'checkbox', selector: '#covidVaccinated' });
    expect(checkTargetAgainstConfig(parseTarget(ok), getOffered('LK'))).toEqual([]);
  });

  it('a live target missing a hand-off of its config is an error; for a mock it is a finding (review S5)', () => {
    const lk = getOffered('LK');
    // the reviewer's reproduction: the LK target has no captcha hand-off
    expect(checkTargetAgainstConfig(getMockTarget('LK')!, lk)).toEqual([]);
    expect(mappingFindings(getMockTarget('LK')!, lk)).toContainEqual(expect.objectContaining({ kind: 'handStepNotInTarget', key: 'captcha' }));
    const live = parseTarget({
      ...structuredClone(lkMock),
      id: 'lk-live',
      environment: 'live',
      startUrl: 'https://eta.example-portal.org/',
      allowedHosts: ['eta.example-portal.org'],
      termsCheckedAt: '2026-11-27',
      verifiedAt: '2026-11-28',
    });
    const issues = checkTargetAgainstConfig(live, lk).join('\n');
    expect(issues).toMatch(/Live target: the config's hand step "captcha" \(captcha\) has no hand-off/);
    expect(issues).toMatch(/Live target: the config's hand step "covidQuestion" \(declaration\) has no hand-off/);
    // adding them, in config order, makes it consistent
    const fixed = structuredClone(live) as Target;
    const at = (key: string) => fixed.steps.findIndex((s) => s.key === key);
    fixed.steps.splice(at('review'), 0, { key: 'captcha', kind: 'captcha', configStep: 'captcha', instruction: 'Solve the picture puzzle yourself.' });
    fixed.steps.splice(at('confirmDetails') + 1, 0, { key: 'covid', kind: 'declaration', configStep: 'covidQuestion', instruction: 'Answer the health question yourself.' });
    const after = checkTargetAgainstConfig(fixed, lk);
    expect(after.filter((i) => /has no hand-off/.test(i))).toEqual([]);
  });

  it('overrides: one format per field across a target', () => {
    for (const t of listTargets()) expect(() => targetOverrides(t)).not.toThrow();
    expect(targetOverrides(getMockTarget('LK')!)['dateOfBirth']).toEqual({ transform: 'dateYMD' });
    const raw = structuredClone(maMock) as { steps: Array<{ key: string; fields?: Array<Record<string, unknown>> }> };
    raw.steps.find((s) => s.key === 'familyMembers')!.fields!.find((f) => f['key'] === 'dateOfBirth')!['override'] = { transform: 'dateDMY' };
    expect(() => targetOverrides(parseTarget(raw))).toThrow(/two different overrides/);
  });

  it('mapping findings list every format difference and every mapped field the mock has no place for', () => {
    for (const t of listTargets()) {
      const config = getOffered(t.country);
      const findings = mappingFindings(t, config);
      const used = new Set(t.steps.filter(isAutomatedStep).flatMap((s) => s.fields.map((f) => f.key)));
      for (const f of config.fields) {
        if (f.official && !used.has(f.key)) expect(findings).toContainEqual(expect.objectContaining({ kind: 'notInTarget', key: f.key }));
        if (!f.official && used.has(f.key)) expect(findings).toContainEqual(expect.objectContaining({ kind: 'notMappedInConfig', key: f.key }));
      }
      expect(findings.filter((f) => f.kind === 'formatDiffers').length).toBeGreaterThan(0);
    }
  });
});

describe('loopback', () => {
  it('accepts only http on 127.0.0.1 or localhost', () => {
    expect(isLoopbackHost('127.0.0.1')).toBe(true);
    expect(isLoopbackHost('LOCALHOST')).toBe(true);
    for (const h of ['0.0.0.0', '127.0.0.1.example.com', 'localhost.example.com', '10.0.0.5', 'evisa.example.gov', '']) expect(isLoopbackHost(h)).toBe(false);
    expect(assertLoopbackUrl('http://127.0.0.1:8094/api').port).toBe('8094');
    for (const u of ['https://127.0.0.1/', 'http://example.com/', 'http://127.0.0.1@example.com/', 'http://user:pw@127.0.0.1/', 'ftp://localhost/', 'not a url'])
      expect(() => assertLoopbackUrl(u), u).toThrow(/Refusing/);
  });

  it('isPublicDnsName: plain public names only (review S4)', () => {
    for (const ok of ['evisa.gov.lk', 'www.acces-maroc.ma', 'portal.example-portal.org', 'xn--80ak6aa92e.com']) expect(isPublicDnsName(ok), ok).toBe(true);
    for (const bad of [
      '127.0.0.2', '0.0.0.0', '127.0.0.1.nip.io', 'localtest.me', 'foo.localhost', 'localhost.localdomain', 'ip6-localhost',
      '10.0.0.1', '169.254.169.254', '127.1', '2130706433', '0x7f.0.0.1', '0x7f000001', '[::1]', '::1', 'localhost', 'LOCALHOST.example.org',
      'app.127-0-0-1.sslip.io', 'x.lvh.me', 'a.10.0.0.1.example.org', 'portal.internal', 'portal.local', 'portal.test', 'portal.example',
      'portal..org', '-x.org', 'portal.org.', 'portal', 'portal.123', 'localhost-portal.org',
    ])
      expect(isPublicDnsName(bad), bad).toBe(false);
  });
});
