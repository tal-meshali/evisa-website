import { describe, expect, it } from 'vitest';
import { consentBasis, stepModes, type AutomationContext, type StepLike } from './step-automation';

const steps: StepLike[] = [
  { key: 'fill', kind: 'fill', byHand: false },
  { key: 'terms', kind: 'terms', byHand: true },
  { key: 'captcha', kind: 'captcha', byHand: true },
  { key: 'link', kind: 'emailLink', byHand: true },
  { key: 'code', kind: 'otp', byHand: true },
  { key: 'decl', kind: 'declaration', byHand: true },
  { key: 'review', kind: 'review', byHand: true },
  { key: 'submit', kind: 'finalSubmit', byHand: true },
  { key: 'pay', kind: 'payment', byHand: true },
  { key: 'bank', kind: 'otp', byHand: true },
  { key: 'ref', kind: 'navigate', byHand: true },
  { key: 'open', kind: 'navigate', byHand: false },
];
const gov = [{ key: 'g1', version: 1 }];
const v2 = [{ key: 'submitToGovernment', version: 2 }, { key: 'agencyMailbox', version: 2 }, { key: 'g1', version: 1 }];

describe('stepModes (Tal 2026-12-03: only the CAPTCHA and the payment by hand)', () => {
  it('with edition-2 consent: consent and mailbox steps are automatic', () => {
    expect(stepModes(steps, { consents: v2, governmentDeclarations: gov })).toEqual(
      ['guide', 'consent', 'person', 'mailbox', 'mailbox', 'consent', 'consent', 'consent', 'person', 'withPayment', 'reference', 'guide'],
    );
  });
  it('older consent wording: the uncovered steps stay with a person', () => {
    const old: AutomationContext = { consents: [{ key: 'submitToGovernment', version: 1 }, { key: 'agencyMailbox', version: 1 }, { key: 'g1', version: 1 }], governmentDeclarations: gov };
    expect(stepModes(steps, old).slice(1, 9)).toEqual(['person', 'person', 'person', 'person', 'person', 'person', 'person', 'person']);
  });
  it('a declaration not accepted at its version keeps the declaration step with a person', () => {
    const ctx: AutomationContext = { consents: v2, governmentDeclarations: [{ key: 'g1', version: 2 }] };
    expect(stepModes(steps, ctx)[5]).toBe('person');
    expect(stepModes(steps, ctx)[1]).toBe('consent');
  });
  it('mailbox consent alone does not cover the declarations, and the other way round', () => {
    expect(stepModes(steps, { consents: [{ key: 'agencyMailbox', version: 2 }], governmentDeclarations: [] }).slice(1, 8)).toEqual(['person', 'person', 'mailbox', 'mailbox', 'person', 'person', 'person']);
    expect(stepModes(steps, { consents: [{ key: 'submitToGovernment', version: 3 }], governmentDeclarations: [] }).slice(1, 8)).toEqual(['consent', 'person', 'person', 'person', 'consent', 'consent', 'consent']);
  });
  it('the basis names the consents it rests on', () => {
    const ctx = { consents: v2, governmentDeclarations: gov };
    expect(consentBasis('terms', ctx)).toBe('consent:submitToGovernment@2');
    expect(consentBasis('declaration', ctx)).toBe('consent:submitToGovernment@2,g1@1');
  });
});
