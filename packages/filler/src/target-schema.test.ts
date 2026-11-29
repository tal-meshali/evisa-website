import { describe, expect, it } from 'vitest';
import { HAND_STEP_KINDS } from '@evisa/countries';
import { parseTarget, Target, type TargetInput } from './target-schema';

/** A minimal valid mock target. Each test breaks exactly one thing. */
const base = (): TargetInput => ({
  id: 'lk-mock',
  country: 'LK',
  environment: 'mock',
  version: 1,
  configVersion: 1,
  startUrl: 'http://127.0.0.1:8094/',
  allowedHosts: ['127.0.0.1'],
  termsCheckedAt: null,
  verifiedAt: null,
  steps: [
    { key: 'open', kind: 'navigate' },
    { key: 'person', kind: 'fill', ready: '#form', fields: [{ key: 'surname', control: 'text', selector: '#surname' }], advance: '#next' },
    { key: 'files', kind: 'upload', files: [{ documentKind: 'photo', selector: '#photo' }] },
    { key: 'check', kind: 'review', instruction: 'Check every value against the passport.' },
    { key: 'send', kind: 'finalSubmit', instruction: 'Press the last button yourself.', movedOn: { by: 'agentConfirms' } },
  ],
});
const messages = (input: unknown): string[] => {
  const r = Target.safeParse(input);
  return r.success ? [] : r.error.issues.map((i) => `${i.path.join('.')}: ${i.message}`);
};
const withStep = (step: Record<string, unknown>, at = 3): unknown => {
  const t = base() as { steps: unknown[] };
  t.steps.splice(at, 0, step);
  return t;
};

describe('target schema', () => {
  it('accepts the minimal target', () => {
    expect(messages(base())).toEqual([]);
    expect(parseTarget(base()).steps[1]).toMatchObject({ appliesTo: 'filing', constants: [], files: [] });
  });

  it.each(HAND_STEP_KINDS.map((k) => [k]))('a %s hand-off holds an instruction and nothing a program could act on', (kind) => {
    const ok = { key: 'byHand', kind, instruction: 'Do this yourself, on the portal page.' };
    expect(messages(withStep(ok))).toEqual([]);
    for (const extra of [
      { selector: '#box' },
      { click: '#box' },
      { value: 'yes' },
      { script: 'tick()' },
      { advance: '#go' },
      { ready: '#box' },
      { next: '#done' },
      { fields: [{ key: 'surname', control: 'text', selector: '#x' }] },
      { constants: [] },
      { files: [] },
      { api: { method: 'POST', path: '/x' } },
      { answer: '123456' },
    ]) {
      const m = messages(withStep({ ...ok, ...extra }));
      expect(m.join('\n'), `${kind} with ${Object.keys(extra)[0]}`).toMatch(/Unrecognized key/);
    }
  });

  it('a hand-off needs an instruction in plain words', () => {
    expect(messages(withStep({ key: 'byHand', kind: 'captcha' })).join()).toMatch(/instruction/);
    expect(messages(withStep({ key: 'byHand', kind: 'captcha', instruction: "document.querySelector('#c').click()" })).join()).toMatch(/plain words/);
    expect(messages(withStep({ key: 'byHand', kind: 'terms', instruction: '<script>agree()</script> tick it' })).join()).toMatch(/plain words/);
  });

  it('movedOn only observes: no selector, click or value fits in it', () => {
    const step = (movedOn: unknown) => withStep({ key: 'byHand', kind: 'otp', instruction: 'Type the code from the email yourself.', movedOn });
    expect(messages(step({ by: 'agentConfirms' }))).toEqual([]);
    expect(messages(step({ by: 'pathChanged', pathIncludes: '/form/step-2' }))).toEqual([]);
    expect(messages(step({ by: 'nextStepReady', selector: '#next' })).join()).toMatch(/Unrecognized key/);
    expect(messages(step({ by: 'agentConfirms', click: '#ok' })).join()).toMatch(/Unrecognized key/);
    expect(messages(step({ by: 'visible', selector: '#done' })).length).toBeGreaterThan(0);
    expect(messages(step({ by: 'pathChanged', pathIncludes: 'https://elsewhere.example/x' })).length).toBeGreaterThan(0);
  });

  it('nextStepReady needs a later automated step with a ready element', () => {
    const handoff = { key: 'byHand', kind: 'terms', instruction: 'Read the terms and tick the box yourself.', movedOn: { by: 'nextStepReady' } };
    expect(messages(withStep(handoff, 1))).toEqual([]); // next automated step "person" has ready
    expect(messages(withStep(handoff, 2)).join()).toMatch(/no "ready" element/); // next is "files", no ready
    expect(messages(withStep(handoff, 4)).join()).toMatch(/no "ready" element/); // nothing automated after it
  });

  it('a target without a finalSubmit hand-off fails', () => {
    const t = base();
    t.steps = t.steps.slice(0, 4);
    expect(messages(t).join()).toMatch(/finalSubmit hand-off step is required/);
    expect(() => parseTarget(t)).toThrow(/Invalid target "lk-mock"[\s\S]*finalSubmit/);
  });

  it('finalSubmit cannot be an automated step', () => {
    const t = base();
    t.steps[4] = { key: 'send', kind: 'finalSubmit', advance: '#go' } as never;
    expect(messages(t).join()).toMatch(/Unrecognized key|instruction/);
  });

  it('nothing is filled or uploaded after the final submit', () => {
    const t = base() as { steps: unknown[] };
    t.steps.push({ key: 'late', kind: 'fill', fields: [{ key: 'surname', control: 'text', selector: '#s' }] });
    expect(messages(t).join()).toMatch(/after the final submit/);
  });

  it('automated steps: kinds, unknown keys, empty steps', () => {
    expect(messages(withStep({ key: 'x', kind: 'fill' })).join()).toMatch(/nothing to fill/);
    expect(messages(withStep({ key: 'x', kind: 'upload' })).join()).toMatch(/no files/);
    expect(messages(withStep({ key: 'x', kind: 'navigate', fields: [{ key: 'surname', control: 'text' }] })).join()).toMatch(/may not fill/);
    expect(messages(withStep({ key: 'x', kind: 'navigate', script: 'go()' })).join()).toMatch(/Unrecognized key/);
    expect(messages(withStep({ key: 'x', kind: 'click' })).length).toBeGreaterThan(0);
    expect(messages(withStep({ key: 'person', kind: 'navigate' })).join()).toMatch(/Duplicate step key/);
    expect(messages(withStep({ key: 'x', kind: 'fill', fields: [{ key: 'surname', control: 'text', evaluate: 'x' }] })).join()).toMatch(/Unrecognized key/);
    expect(messages(withStep({ key: 'x', kind: 'navigate', api: { method: 'POST', path: 'https://elsewhere.example/api' } })).length).toBeGreaterThan(0);
  });

  it('constants need exactly one source of their value', () => {
    const c = (extra: object) => withStep({ key: 'x', kind: 'fill', constants: [{ name: 'speed', control: 'select', reason: 'product', ...extra }] });
    expect(messages(c({ value: 'standard' }))).toEqual([]);
    expect(messages(c({})).join()).toMatch(/exactly one/);
    expect(messages(c({ value: 'a', byProduct: { p: 'a' } })).join()).toMatch(/exactly one/);
  });

  it('hosts: a mock target names loopback hosts only, and the start page is on the list', () => {
    expect(messages({ ...base(), allowedHosts: ['127.0.0.1', 'evisa.example.gov'] }).join()).toMatch(/may only name 127\.0\.0\.1 or localhost/);
    expect(messages({ ...base(), startUrl: 'http://localhost:8094/' }).join()).toMatch(/not on allowedHosts/);
    expect(messages({ ...base(), startUrl: 'https://portal.example.gov/', allowedHosts: ['127.0.0.1'] }).join()).toMatch(/not on allowedHosts/);
    expect(messages({ ...base(), allowedHosts: ['http://127.0.0.1:8094'] }).join()).toMatch(/host name only/);
    expect(messages({ ...base(), allowedHosts: [] }).length).toBeGreaterThan(0);
    expect(messages({ ...base(), allowedHosts: ['127.0.0.1.example.com'] }).join()).toMatch(/may only name/);
  });

  it('a live target needs https, no loopback host, and both dates', () => {
    const live = { ...base(), id: 'lk-live', environment: 'live', startUrl: 'https://portal.example.gov/apply', allowedHosts: ['portal.example.gov'] };
    const m = messages(live).join('\n');
    expect(m).toMatch(/terms were read/);
    expect(m).toMatch(/watched real filing/);
    expect(messages({ ...live, termsCheckedAt: '2026-11-27', verifiedAt: '2026-11-28' })).toEqual([]);
    expect(messages({ ...live, termsCheckedAt: '2026-11-27', verifiedAt: '2026-11-28', startUrl: 'http://portal.example.gov/' }).join()).toMatch(/https/);
    expect(messages({ ...live, termsCheckedAt: '2026-11-27', verifiedAt: '2026-11-28', allowedHosts: ['portal.example.gov', 'localhost'] }).join()).toMatch(/loopback/);
  });

  it('id says country and environment; unknown top-level keys are refused', () => {
    expect(messages({ ...base(), id: 'ma-mock' }).join()).toMatch(/id must be "lk-mock"/);
    expect(messages({ ...base(), id: 'lk-live' }).join()).toMatch(/id must be "lk-mock"/);
    expect(messages({ ...base(), headless: true }).join()).toMatch(/Unrecognized key/);
  });
});
