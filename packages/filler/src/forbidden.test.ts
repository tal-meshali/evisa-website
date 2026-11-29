import { describe, expect, it } from 'vitest';
import { getOffered } from '@evisa/countries';
import {
  assertNoForbiddenAutomation,
  decodeCssEscapes,
  findForbiddenAutomation,
  forbiddenCategory,
  ForbiddenAutomationError,
  normalise,
  tokens,
} from './forbidden';
import { checkTargetAgainstConfig } from './target-check';
import { parseTarget, Target, type TargetInput } from './target-schema';

const base = (steps: unknown[]): TargetInput =>
  ({
    id: 'lk-mock',
    country: 'LK',
    environment: 'mock',
    version: 1,
    configVersion: 1,
    startUrl: 'http://127.0.0.1:8094/',
    allowedHosts: ['127.0.0.1'],
    termsCheckedAt: null,
    verifiedAt: null,
    steps,
  }) as TargetInput;
const SEND = { key: 'send', kind: 'finalSubmit', instruction: 'Press the last button yourself.' };
/** An automated step that keeps the step under test away from the hand-off (the person moves into hand-offs). */
const TAIL = { key: 'tail', kind: 'fill', configStep: 'fillApplicants', fields: [{ key: 'surname', control: 'text', selector: '#surname' }] };
const target = (step: Record<string, unknown>) => parseTarget(base([{ configStep: 'fillApplicants', ...step }, TAIL, SEND]));
const fill = (field: Record<string, unknown>) => target({ key: 'page', kind: 'fill', fields: [{ control: 'text', ...field }] });

describe('forbiddenCategory: every word the reviewer listed is refused (review B1, S7)', () => {
  const groups: Record<string, string[]> = {
    finalSubmit: ['#envoyer', '#confirm', '#btnConfirm', '#send', '#btnSend', '#finish', '#complete', 'formsubmit', '#dosubmit', '#onsubmit', '#submission'],
    declaration: [
      "j'accepte", '#accepte', '#jaccepte', '#agreed', '#chkAgreed', '#isAgreed', '#agreeing', '#acceptance', '#accepted', '#consented',
      '#certify', 'I certify that', '#oath', '#affirm', '#acknowledge', 'déclaration', '#déclaration', "Déclaration sur l'honneur", 'CGU',
      'xác nhận', 'Tôi xin cam đoan', 'cam doan', '#camDoan', 'Lời khai', 'සහතික කරමි', 'මම එකඟ වෙමි',
      'J’accepte les conditions générales',
    ],
    captcha: ['#cf-chl-widget', '#challenge', '[id*=capt][id*=cha]'],
    oneTimeCode: [
      '#code', '#codeVerification', '#verifyCode', '#pin', '#token', '#smsToken', 'mã xác nhận', '#maXacNhan', '#activate',
      "a[href*='verify=']", '#magicLink', '#emailLink',
    ],
    payment: ['#paynow', '#paiement', '#thanhtoan', '#purchase', '#buy', '#cc-csc', '#cc-exp', '#ccExp', '#cardholder', '#expiry', '#securityNumber', '#cvc2'],
    review: ['#review', '#btnReview', '#preview'],
    structure: ['#\\73 ubmit', '#de\\63 laration', '[id^=sub][id$=mit]', 'button:nth-of-type(3)', 'text=Envoyer', 'xpath=//button[last()]'],
  };
  for (const [group, words] of Object.entries(groups))
    it.each(words)(`${group}: %s is refused`, (text) => {
      expect(forbiddenCategory(text)).not.toBeNull();
    });

  it.each([
    // English, plain
    ['#g-recaptcha-response', 'captcha'],
    ['I am not a robot', 'captcha'],
    ['#otp', 'oneTimeCode'],
    ['input[name="one-time-code"]', 'oneTimeCode'],
    ['#sms_code', 'oneTimeCode'],
    ['#cardNumber', 'card'],
    ['#cvv', 'card'],
    ['#terms', 'declaration'],
    ['#btn-pay', 'payment'],
    ['#btn-submit', 'finalSubmit'],
    ['#btnReview', 'review'],
    // French
    ['#btnEnvoyer', 'finalSubmit'],
    ['Valider ma demande', 'finalSubmit'],
    ['Soumettre', 'finalSubmit'],
    ["J'ai lu et j'accepte les CGU", 'declaration'],
    ["Déclaration sur l'honneur", 'declaration'],
    ['#paiement', 'payment'],
    ['Payer maintenant', 'payment'],
    ['Numéro de carte', 'card'],
    ['Récapitulatif', 'review'],
    ['Code de vérification', 'oneTimeCode'],
    // Vietnamese
    ['Tôi xin cam đoan', 'declaration'],
    ['Đồng ý', 'declaration'],
    ['Thanh toán', 'payment'],
    ['Gửi hồ sơ', 'finalSubmit'],
    ['Nộp hồ sơ', 'finalSubmit'],
    ['Mã xác nhận', 'oneTimeCode'],
    ['Kiểm tra lại', 'review'],
    ['Mã bảo mật', 'captcha'],
    // another script: unreadable, so refused
    ['මම එකඟ වෙමි', 'unreadable'],
    ['#提交', 'unreadable'],
    ['تأكيد', 'unreadable'],
    // escapes and positions
    ['#\\73 ubmit', 'finalSubmit'], // decoded before matching (the selector grammar refuses the escape itself)
    ['form button:last-child', 'positional'],
    ['input[name*=capt]', 'positional'],
  ])('%s looks like a %s control', (text, category) => {
    expect(forbiddenCategory(text)).toBe(category);
  });

  it('case, whitespace and camelCase tricks are still caught', () => {
    for (const t of ['#SUBMIT', '#btnSUBMIT', ' #submit ', '#SuBmIt', '#BTN_ENVOYER', '#Re-View']) expect(forbiddenCategory(t), t).not.toBeNull();
  });

  it.each([
    '#surname',
    '#passportExpiryDate',
    '#ppExpiry',
    '#confirmEmail',
    'confirmEmail',
    '#btn-applicant',
    '#f-passport_bio',
    'section[data-step="2"]:not(.hidden)',
    '#idCardNumber',
    'ID card number',
    '#company',
    '#occupation',
    'Intended border gate of entry',
    '#paid-by', // "paid" is not "pay"
    '#postalCode',
    '#countryCode',
    'Pays de naissance', // French "pays": country
    '#validFrom',
    'trip.validTo',
    '#dateOfBirth',
    'input[autocomplete="given-name"]',
    'Processing speed of the product bought',
  ])('%s is harmless', (text) => {
    expect(forbiddenCategory(text)).toBeNull();
  });

  it('normalises: CSS escapes decoded, accents stripped, đ folded, camelCase split', () => {
    expect(decodeCssEscapes('#\\73 ubmit')).toBe('#submit');
    expect(decodeCssEscapes('#de\\63 laration')).toBe('#declaration');
    expect(normalise('Tôi xin cam đoan').flat).toBe('toixincamdoan');
    expect(normalise('#déclaration').words).toEqual(['declaration']);
    expect(normalise('මම').foreign).toBe(true);
    expect(tokens('#btnSubmit_final.x')).toEqual(['btn', 'submit', 'final', 'x']);
  });
});

describe('assertNoForbiddenAutomation', () => {
  it('passes a clean target', () => {
    expect(() => assertNoForbiddenAutomation(fill({ key: 'surname', selector: '#surname' }))).not.toThrow();
  });

  it('refuses a forbidden selector, confirm selector, API name, override label, advance, ready, next, file input, constant or step key', () => {
    const cases = [
      fill({ key: 'surname', selector: '#captcha' }),
      fill({ key: 'surname', selector: '#email', confirmSelector: '#otp' }),
      fill({ key: 'surname', api: 'cardNumber' }),
      fill({ key: 'surname', selector: '#x', override: { name: 'Declaration box' } }),
      fill({ key: 'surname', selector: '#x', override: { name: 'Déclaration sur l’honneur' } }),
      target({ key: 'page', kind: 'navigate', advance: '#btn-submit' }),
      target({ key: 'page', kind: 'navigate', ready: '#terms' }),
      target({ key: 'page', kind: 'navigate', next: '#payment' }),
      target({ key: 'page', kind: 'upload', files: [{ documentKind: 'photo', selector: '#captcha-image' }] }),
      target({ key: 'page', kind: 'fill', constants: [{ name: 'agree', control: 'select', value: 'yes', reason: 'always' }] }),
      target({ key: 'page', kind: 'fill', constants: [{ name: 'box', control: 'select', selector: '#x', value: 'I agree', reason: 'always' }] }),
      target({ key: 'page', kind: 'fill', constants: [{ name: 'box', control: 'select', selector: '#x', value: 'Đồng ý', reason: 'luôn luôn' }] }),
      target({ key: 'tickTerms', kind: 'navigate' }),
    ];
    for (const t of cases) expect(() => assertNoForbiddenAutomation(t)).toThrow(ForbiddenAutomationError);
  });

  it('reads the API allow-list too', () => {
    const t = parseTarget({ ...base([TAIL, SEND]), allowedApiPaths: ['/api/v1/applications/{id}/confirm'] });
    expect(findForbiddenAutomation(t)).toEqual([expect.objectContaining({ stepKey: '(target)', path: 'allowedApiPaths.0' })]);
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
    });
    expect(findForbiddenAutomation(t).map((f) => [f.stepKey, f.path, f.category])).toEqual([
      ['page', 'fields.1.selector', 'captcha'],
      ['page', 'fields.2.selector', 'declaration'],
    ]);
    expect(() => assertNoForbiddenAutomation(t)).toThrow(/step page, fields\.1\.selector: "#captchaAnswer" looks like a captcha control/);
  });

  it('does not read hand-off steps: their instructions may name the control the person uses', () => {
    const t = parseTarget(
      base([
        { key: 'captcha', kind: 'captcha', instruction: 'Solve the CAPTCHA yourself.' },
        { key: 'pay', kind: 'payment', instruction: 'Type the card number, expiry and CVV yourself.' },
        SEND,
      ]),
    );
    expect(findForbiddenAutomation(t)).toEqual([]);
  });
});

describe('every B1 reproduction is refused by the structural rules or the word guard (review B1)', () => {
  // The reviewer's table, verbatim. Each step sits before the finalSubmit hand-off, as in the review.
  // The third column says whether the structural rules alone can see it. "#code" on a text field is
  // structurally an ordinary text box: only the word guard (and the person reviewing a live target) can tell.
  const rows: Array<[string, Record<string, unknown>, boolean?]> = [
    ['final submit, CSS escape', { key: 'go', kind: 'navigate', advance: '#\\73 ubmit' }],
    ['final submit, Sri Lanka confirm', { key: 'go', kind: 'navigate', advance: '#btnConfirm' }],
    ['final submit through the mock API', { key: 'go', kind: 'navigate', api: { method: 'POST', path: '/api/v1/applications/{id}/confirm' } }],
    ['final submit, French, no configStep', { key: 'go', kind: 'navigate', advance: '#envoyer' }],
    ['final submit by position', { key: 'go', kind: 'navigate', advance: 'form button:last-child' }],
    ['terms through a constant', { key: 'pg', kind: 'fill', constants: [{ name: 'acceptance', control: 'radio', selector: '#chkAccepte', value: 'on', reason: 'mock default' }] }],
    ['Vietnamese declaration', { key: 'pg', kind: 'fill', constants: [{ name: 'oui', control: 'radio', selector: '#rdoCamDoan', value: 'Yes', reason: 'always yes' }] }],
    ['declaration checkbox via a config field', { key: 'pg', kind: 'fill', fields: [{ key: 'occupation', control: 'checkbox', selector: '#chkAgreed' }] }],
    ['one-time code typed', { key: 'pg', kind: 'fill', fields: [{ key: 'occupation', control: 'text', selector: '#code' }] }, false],
    ['CAPTCHA typed, substring selector', { key: 'pg', kind: 'fill', fields: [{ key: 'occupation', control: 'text', selector: 'input[name*=capt][name$=cha]' }] }],
    ['declaration in an upload, then send', { key: 'up', kind: 'upload', files: [{ documentKind: 'photo', selector: '#chk-dcl' }], advance: '#btnEnvoyer' }],
    ['payment, CSS escape', { key: 'up', kind: 'upload', files: [{ documentKind: 'photo', selector: '#photo' }], advance: '#\\70 ay' }],
  ];

  const layers = (step: Record<string, unknown>, withConfigStep: boolean) => {
    const raw = base([withConfigStep ? { configStep: 'fillApplicants', ...step } : step, SEND]);
    const parsed = Target.safeParse(raw);
    const words = findForbiddenAutomation(raw as unknown as Target);
    const config = parsed.success ? checkTargetAgainstConfig(parsed.data, getOffered('LK')) : [];
    return { schema: parsed.success ? [] : parsed.error.issues.map((i) => i.message), words, config };
  };

  it.each(rows)('%s', (_name, step, structural = true) => {
    // as written by the reviewer (most have no configStep), and again with a valid configStep added
    for (const withConfigStep of [false, true]) {
      const { schema, words, config } = layers(step, withConfigStep);
      expect(schema.length + words.length + config.length, `configStep added: ${withConfigStep}`).toBeGreaterThan(0);
      // structural rules alone catch each one once a configStep is present
      if (withConfigStep && structural) expect(schema.length + config.length, 'structural').toBeGreaterThan(0);
      if (!structural) expect(words.length, 'word guard').toBeGreaterThan(0);
    }
  });

  it('something after the final submit (a payment page) is refused by the schema', () => {
    const r = Target.safeParse(base([SEND, { key: 'go', kind: 'navigate', configStep: 'openApply', advance: '#continue' }]));
    expect(r.success).toBe(false);
  });
});
