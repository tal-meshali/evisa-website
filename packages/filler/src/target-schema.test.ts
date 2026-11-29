import { describe, expect, it } from 'vitest';
import { HAND_STEP_KINDS } from '@evisa/countries';
import { ACTION_SELECTOR, parseTarget, Target, WATCH_SELECTOR, type TargetInput } from './target-schema';

/** A minimal valid mock target. Each test breaks exactly one thing. */
const base = (): TargetInput => ({
  id: 'lk-mock',
  country: 'LK',
  environment: 'mock',
  version: 1,
  configVersion: 1,
  startUrl: 'http://127.0.0.1:8094/',
  allowedHosts: ['127.0.0.1'],
  allowedApiPaths: ['/api/v1/person'],
  termsCheckedAt: null,
  verifiedAt: null,
  steps: [
    { key: 'open', kind: 'navigate', configStep: 'openApply' },
    {
      key: 'person',
      kind: 'fill',
      configStep: 'fillApplicants',
      ready: '#form',
      fields: [{ key: 'surname', control: 'text', selector: '#surname' }],
      advance: '#next',
      api: { method: 'PUT', path: '/api/v1/person' },
    },
    { key: 'files', kind: 'upload', configStep: 'fillApplicants', files: [{ documentKind: 'photo', selector: '#photo' }] },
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
    // next automated step "person" has ready (the only issue left is the navigate step right before it)
    expect(messages(withStep(handoff, 1)).join()).not.toMatch(/no "ready" element/);
    expect(messages(withStep(handoff, 1)).join()).toMatch(/"open" navigates right before the hand-off/);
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

  it('nothing automated comes after the final submit: no fill, upload or navigate (review B1)', () => {
    for (const late of [
      { key: 'late', kind: 'fill', configStep: 'fillApplicants', fields: [{ key: 'surname', control: 'text', selector: '#s' }] },
      { key: 'late', kind: 'upload', configStep: 'fillApplicants', files: [{ documentKind: 'photo', selector: '#p' }] },
      { key: 'late', kind: 'navigate', configStep: 'openApply', advance: '#continue' }, // the reviewer's payment-page case
      { key: 'late', kind: 'navigate', configStep: 'openApply' },
    ]) {
      const t = base() as { steps: unknown[] };
      t.steps.push(late);
      expect(messages(t).join(), late.kind).toMatch(/after the final submit/);
    }
  });

  it('every automated step names its config step (review B1, S5)', () => {
    const m = messages(withStep({ key: 'go', kind: 'navigate', advance: '#envoyer' }, 1)).join();
    expect(m).toMatch(/configStep/);
  });

  it('the step right before a hand-off may not navigate or press a button (review B1)', () => {
    // the reviewer's reproductions: navigate + advance straight into the final submit
    for (const step of [
      { key: 'go', kind: 'navigate', configStep: 'openApply', advance: '#btnConfirm' },
      { key: 'go', kind: 'navigate', configStep: 'openApply' },
      { key: 'go', kind: 'upload', configStep: 'fillApplicants', files: [{ documentKind: 'photo', selector: '#photo' }], advance: '#btnEnvoyer' },
      { key: 'go', kind: 'fill', configStep: 'fillApplicants', fields: [{ key: 'surname', control: 'text', selector: '#s' }], advance: '#next2' },
    ]) {
      const t = base() as { steps: unknown[] };
      t.steps.splice(4, 0, step); // right before the finalSubmit hand-off
      expect(messages(t).join(), JSON.stringify(step)).toMatch(/right before the hand-off "send": the person moves the page on/);
    }
    // the same steps are fine when an automated step follows
    expect(messages(withStep({ key: 'go', kind: 'navigate', configStep: 'openApply', advance: '#more' }, 1))).toEqual([]);
  });

  it('api paths must be on the target allow-list, without "..", "//" or a host (review B1)', () => {
    const at = (path: string) => withStep({ key: 'go', kind: 'navigate', configStep: 'openApply', api: { method: 'POST', path } }, 1);
    // the reviewer's reproduction: the mock's confirm call
    expect(messages(at('/api/v1/applications/{id}/confirm')).join()).toMatch(/not on allowedApiPaths/);
    expect(messages(at('/api/v1/person'))).toEqual([]);
    expect(messages(at('https://elsewhere.example/api')).length).toBeGreaterThan(0);
    expect(messages({ ...base(), allowedApiPaths: ['/api/v1/../confirm'] }).join()).toMatch(/\.\./);
    expect(messages({ ...base(), allowedApiPaths: ['/api//x'] }).join()).toMatch(/\/\//);
  });

  it('automated steps: kinds, unknown keys, empty steps', () => {
    const cs = { configStep: 'fillApplicants' };
    expect(messages(withStep({ key: 'x', kind: 'fill', ...cs })).join()).toMatch(/nothing to fill/);
    expect(messages(withStep({ key: 'x', kind: 'upload', ...cs })).join()).toMatch(/no files/);
    expect(messages(withStep({ key: 'x', kind: 'navigate', ...cs, fields: [{ key: 'surname', control: 'text' }] })).join()).toMatch(/may not fill/);
    expect(messages(withStep({ key: 'x', kind: 'navigate', ...cs, script: 'go()' })).join()).toMatch(/Unrecognized key/);
    expect(messages(withStep({ key: 'x', kind: 'click', ...cs })).length).toBeGreaterThan(0);
    expect(messages(withStep({ key: 'person', kind: 'navigate', ...cs }, 1)).join()).toMatch(/Duplicate step key/);
    expect(messages(withStep({ key: 'x', kind: 'fill', ...cs, fields: [{ key: 'surname', control: 'text', evaluate: 'x' }] })).join()).toMatch(/Unrecognized key/);
  });

  it('constants may not be radios or checkboxes (review B1: terms through a constant)', () => {
    // the reviewer's reproductions
    const acceptance = { name: 'acceptance', control: 'radio', selector: '#chkAccepte', value: 'on', reason: 'mock default' };
    const camDoan = { name: 'oui', control: 'radio', selector: '#rdoCamDoan', value: 'Yes', reason: 'always yes' };
    for (const c of [acceptance, camDoan, { ...acceptance, control: 'checkbox' }])
      expect(messages(withStep({ key: 'pg', kind: 'fill', configStep: 'fillApplicants', constants: [c] }, 1)).join()).toMatch(/constants\.0\.control/);
  });

  it('constants need exactly one source of their value', () => {
    const c = (extra: object) => withStep({ key: 'x', kind: 'fill', configStep: 'fillApplicants', constants: [{ name: 'speed', control: 'select', reason: 'product', ...extra }] }, 1);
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

  it('a live target needs https, public DNS names only, and both dates', () => {
    const live = { ...base(), id: 'lk-live', environment: 'live', startUrl: 'https://portal.example.gov/apply', allowedHosts: ['portal.example.gov'] };
    const m = messages(live).join('\n');
    expect(m).toMatch(/terms were read/);
    expect(m).toMatch(/watched real filing/);
    const dated = { ...live, termsCheckedAt: '2026-11-27', verifiedAt: '2026-11-28' };
    expect(messages(dated)).toEqual([]);
    expect(messages({ ...dated, startUrl: 'http://portal.example.gov/' }).join()).toMatch(/https/);
    expect(messages({ ...dated, allowedHosts: ['portal.example.gov', 'localhost'] }).join()).toMatch(/public DNS names/);
  });

  it('a live target refuses IPs, localhost names and loopback aliases (review S4)', () => {
    const dated = { ...base(), id: 'lk-live', environment: 'live', termsCheckedAt: '2026-11-27', verifiedAt: '2026-11-28' };
    // the reviewer's reproductions, plus more notations of the same thing
    for (const h of [
      '127.0.0.2', '0.0.0.0', '127.0.0.1.nip.io', 'localtest.me', 'foo.localhost', 'localhost.localdomain', 'ip6-localhost',
      '10.0.0.1', '169.254.169.254', '127.1', '2130706433', '0x7f.0.0.1', '0177.0.0.1', 'app.127-0-0-1.sslip.io', 'a.lvh.me',
      'x.10.0.0.1.example.org', 'portal.internal', 'portal.local', 'portal.test', 'localhost', 'portal.example',
    ]) {
      expect(messages({ ...dated, startUrl: `https://${h}/`, allowedHosts: [h] }).join(), h).toMatch(/public DNS names|public DNS name|host name only|not on allowedHosts/);
      expect(messages({ ...dated, startUrl: 'https://portal.example.gov/', allowedHosts: ['portal.example.gov', h] }).join(), `second host ${h}`).toMatch(/public DNS names|host name only/);
    }
    expect(messages({ ...dated, startUrl: 'https://[::1]/', allowedHosts: ['::1'] }).length).toBeGreaterThan(0);
    expect(messages({ ...dated, startUrl: 'https://evisa.gov.lk/', allowedHosts: ['evisa.gov.lk'] })).toEqual([]);
  });

  it('selector grammar: ids, names and plain attribute values only (review B1)', () => {
    const fieldAt = (selector: string) =>
      withStep({ key: 'pg', kind: 'fill', configStep: 'fillApplicants', fields: [{ key: 'surname', control: 'text', selector }] }, 1);
    for (const ok of ['#surname', 'input[name="surname"]', 'select#title', '#f-passport_bio', 'input[type="text"][name="given-name"]'])
      expect(messages(fieldAt(ok)), ok).toEqual([]);
    // the reviewer's reproductions and their relatives
    for (const bad of [
      '#\\73 ubmit', '#de\\63 laration', 'form button:last-child', 'button:nth-of-type(3)', 'input[name*=capt][name$=cha]',
      '[id^=sub][id$=mit]', '[id*=capt][id*=cha]', 'text=Envoyer', 'xpath=//button[last()]', '#déclaration', '#chk dcl',
      'form button', 'button', '.btn-primary', '#a:has(#b)', '#a >> #b', "input[name='x']", 'input[name=x]', '#x, #submit',
      'a[href*="verify="]', '#a > #b', '#a + #b', '#a ~ #b', '[name="x\\"]', '*', '#a:first-of-type', '#a:only-child',
    ]) {
      expect(ACTION_SELECTOR.test(bad), bad).toBe(false);
      expect(messages(fieldAt(bad)).length, bad).toBeGreaterThan(0);
    }
    for (const ok of ['section[data-step="1"]:not(.hidden)', '#etaType option', '#msg-elig:not(.ok)', '#s-docs.on', '#step-applicant:not([hidden])'])
      expect(WATCH_SELECTOR.test(ok), ok).toBe(true);
    for (const bad of ['form button:last-child', '#\\73 ubmit', 'li:nth-child(2)', '[id^=sub]', 'a b c d', 'text=Done', '#a > #b'])
      expect(WATCH_SELECTOR.test(bad), bad).toBe(false);
  });

  it('id says country and environment; unknown top-level keys are refused', () => {
    expect(messages({ ...base(), id: 'ma-mock' }).join()).toMatch(/id must be "lk-mock"/);
    expect(messages({ ...base(), id: 'lk-live' }).join()).toMatch(/id must be "lk-mock"/);
    expect(messages({ ...base(), headless: true }).join()).toMatch(/Unrecognized key/);
  });
});
