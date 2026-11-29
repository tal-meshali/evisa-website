import { describe, expect, it } from 'vitest';
import { assertNoForbiddenAutomation, findForbiddenAutomation, forbiddenCategory, ForbiddenAutomationError, tokens } from './forbidden';
import { parseTarget, type TargetInput } from './target-schema';

const target = (step: Record<string, unknown>) =>
  parseTarget({
    id: 'lk-mock',
    country: 'LK',
    environment: 'mock',
    version: 1,
    configVersion: 1,
    startUrl: 'http://127.0.0.1:8094/',
    allowedHosts: ['127.0.0.1'],
    termsCheckedAt: null,
    verifiedAt: null,
    steps: [step, { key: 'send', kind: 'finalSubmit', instruction: 'Press the last button yourself.' }],
  } as TargetInput);
const fill = (field: Record<string, unknown>) => target({ key: 'page', kind: 'fill', fields: [{ control: 'text', ...field }] });

describe('forbiddenCategory', () => {
  it.each([
    ['#g-recaptcha-response', 'captcha'],
    ['#captchaAnswer', 'captcha'],
    ['iframe[title="reCAPTCHA"]', 'captcha'],
    ['.h-captcha', 'captcha'],
    ['I am not a robot', 'captcha'],
    ['#otp', 'oneTimeCode'],
    ['input[name="one-time-code"]', 'oneTimeCode'],
    ['#verificationCode', 'oneTimeCode'],
    ['#sms_code', 'oneTimeCode'],
    ['#3ds-code', 'oneTimeCode'],
    ['#cardNumber', 'card'],
    ['input[autocomplete="cc-number"] .card', 'card'],
    ['#cvv', 'card'],
    ['Credit card number', 'card'],
    ['#declaration', 'declaration'],
    ['#conds input', 'declaration'],
    ['input[name="travelConditions"]', 'declaration'],
    ['#terms', 'declaration'],
    ['#agree', 'declaration'],
    ['label:has-text("I confirm")', 'declaration'],
    ['#btn-pay', 'payment'],
    ['#payment-form', 'payment'],
    ['#btn-submit', 'finalSubmit'],
    ['button.validate', 'finalSubmit'],
  ])('%s looks like a %s control', (text, category) => {
    expect(forbiddenCategory(text)).toBe(category);
  });

  it.each([
    '#surname',
    '#passportExpiryDate',
    '#confirmEmail',
    '#step-confirm:not([hidden])',
    '#btn-applicant',
    '#f-passport_bio',
    'section[data-step="2"]:not(.hidden)',
    '#idCardNumber',
    'ID card number',
    '#company',
    '#occupation',
    '#s-review.on',
    'Intended border gate of entry',
    '#paid-by', // "paid" is not "pay"
  ])('%s is harmless', (text) => {
    expect(forbiddenCategory(text)).toBeNull();
  });

  it('splits camelCase and punctuation into words', () => {
    expect(tokens('#btnSubmit_final.x')).toEqual(['btn', 'submit', 'final', 'x']);
  });
});

describe('assertNoForbiddenAutomation', () => {
  it('passes a clean target', () => {
    expect(() => assertNoForbiddenAutomation(fill({ key: 'surname', selector: '#surname' }))).not.toThrow();
  });

  it('refuses a forbidden selector, confirm selector, API name, override label, advance, ready, next or file input', () => {
    const cases = [
      fill({ key: 'surname', selector: '#captcha' }),
      fill({ key: 'surname', selector: '#email', confirmSelector: '#otp' }),
      fill({ key: 'surname', api: 'cardNumber' }),
      fill({ key: 'surname', selector: '#x', override: { name: 'Declaration box' } }),
      target({ key: 'page', kind: 'navigate', advance: '#btn-submit' }),
      target({ key: 'page', kind: 'navigate', ready: '#terms' }),
      target({ key: 'page', kind: 'navigate', next: '#payment' }),
      target({ key: 'page', kind: 'upload', files: [{ documentKind: 'photo', selector: '#captcha-image' }] }),
      target({ key: 'page', kind: 'fill', constants: [{ name: 'agree', control: 'radio', value: 'yes', reason: 'always' }] }),
      target({ key: 'page', kind: 'fill', constants: [{ name: 'box', control: 'radio', selector: '#x', value: 'I agree', reason: 'always' }] }),
      target({ key: 'tickTerms', kind: 'navigate' }),
    ];
    for (const t of cases) expect(() => assertNoForbiddenAutomation(t)).toThrow(ForbiddenAutomationError);
  });

  it('names the step, the place and the category of every finding', () => {
    const t = target({
      key: 'page',
      kind: 'fill',
      fields: [
        { key: 'surname', control: 'text', selector: '#surname' },
        { key: 'givenNames', control: 'text', selector: '#captchaAnswer' },
        { key: 'occupation', control: 'checkbox', selector: '#declaration' },
      ],
      advance: '#btn-pay',
    });
    expect(findForbiddenAutomation(t).map((f) => [f.stepKey, f.path, f.category])).toEqual([
      ['page', 'fields.1.selector', 'captcha'],
      ['page', 'fields.2.selector', 'declaration'],
      ['page', 'advance', 'payment'],
    ]);
    expect(() => assertNoForbiddenAutomation(t)).toThrow(/step page, fields\.1\.selector: "#captchaAnswer" looks like a captcha control/);
  });

  it('does not read hand-off steps: their instructions may name the control the person uses', () => {
    const t = parseTarget({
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
        { key: 'captcha', kind: 'captcha', instruction: 'Solve the CAPTCHA yourself.' },
        { key: 'pay', kind: 'payment', instruction: 'Type the card number, expiry and CVV yourself.' },
        { key: 'send', kind: 'finalSubmit', instruction: 'Press Submit yourself.' },
      ],
    });
    expect(findForbiddenAutomation(t)).toEqual([]);
  });
});
