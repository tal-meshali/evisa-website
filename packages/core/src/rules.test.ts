import { describe, expect, it } from 'vitest';
import { getOffered } from '@evisa/countries';
import { fixtureAnswers, fixtureFamily } from './fixtures';
import { compileValidator, RULES, RULE_NAMES, unknownRules, validateField, type RuleContext } from './rules';
import { checkApplyWindow, checkPassportValidity, ageOn, isIsoDate } from './timing';

const ctx = (answers = {}, over: Partial<RuleContext> = {}): RuleContext => ({ today: '2026-11-29', arrivalDate: '2027-01-10', answers, ...over });
const run = (name: string, value: unknown, params: Record<string, unknown> = {}, c = ctx()) => RULES[name]!(value as never, params, c);

describe('named rules', () => {
  it('latinOnly and latinName', () => {
    expect(run('latinOnly', '12 Herzl St., Apt 4')).toBeNull();
    expect(run('latinOnly', 'רחוב הרצל')).toBe('not_latin');
    expect(run('latinOnly', 'José')).toBe('not_latin');
    expect(run('latinName', "O'NEIL-BEN DAVID")).toBeNull();
    expect(run('latinName', 'ANNA2')).toBe('not_latin_name');
  });
  it('length rules', () => {
    expect(run('maxLength', 'abcd', { max: 4 })).toBeNull();
    expect(run('maxLength', 'abcde', { max: 4 })).toBe('too_long');
    expect(run('maxLength', 'abcde', { value: 4 })).toBe('too_long');
    expect(run('minLength', ' a ', { min: 2 })).toBe('too_short');
    expect(run('exactLength', '123456789', { length: 9 })).toBeNull();
  });
  it('pattern matches the whole value', () => {
    expect(run('pattern', 'AB123', { regex: '[A-Z]{2}\\d{3}' })).toBeNull();
    expect(run('pattern', 'xAB123', { regex: '^[A-Z]{2}\\d{3}$' })).toBe('pattern_mismatch');
    expect(run('pattern', 'ab123', { regex: '[A-Z]{2}\\d{3}', flags: 'i' })).toBeNull();
  });
  it('date rules', () => {
    expect(run('notFuture', '2026-11-29')).toBeNull();
    expect(run('notFuture', '2026-11-30')).toBe('in_future');
    expect(run('notPast', '2026-11-28')).toBe('in_past');
    expect(run('notPast', '2026-11-29')).toBeNull();
    expect(run('notFuture', '29/11/2026')).toBe('not_a_date');
    expect(run('minAgeYears', '2008-11-29', { years: 18 })).toBeNull();
    expect(run('minAgeYears', '2008-11-30', { years: 18 })).toBe('too_young');
    expect(run('minAgeYears', '2009-01-10', { years: 18, on: 'arrival' })).toBeNull();
    expect(run('maxAgeYears', '1940-01-01', { years: 80 })).toBe('too_old');
    expect(run('minDaysAfter', '2027-07-09', { days: 180, on: 'arrival' })).toBeNull();
    expect(run('minDaysAfter', '2027-07-08', { days: 180, on: 'arrival' })).toBe('too_soon');
    expect(run('afterField', '2027-01-20', { field: 'arrivalDate' })).toBeNull();
    expect(run('afterField', '2027-01-10', { field: 'arrivalDate' })).toBe('not_after_field');
    expect(run('beforeField', '2020-01-01', { field: 'x' }, ctx({ x: '2019-01-01' }))).toBe('not_before_field');
  });
  it('format rules', () => {
    expect(run('email', 'a@b.test')).toBeNull();
    expect(run('email', 'a@b')).toBe('not_email');
    expect(run('phone', '+972 50-123-4567')).toBeNull();
    expect(run('phone', '12ab')).toBe('not_phone');
    expect(run('passportNumber', 'ZZ1234567')).toBeNull();
    expect(run('passportNumber', 'ZZ-123')).toBe('not_passport_number');
    expect(run('oneOf', 'x', { values: ['a', 'b'] })).toBe('not_allowed');
    expect(run('digitsOnly', '0123')).toBeNull();
    expect(run('min', 3, { min: 5 })).toBe('too_small');
    expect(run('mustBeTrue', false)).toBe('must_be_true');
  });
  it('lists its names', () => {
    for (const n of ['latinOnly', 'maxLength', 'minLength', 'pattern', 'notFuture', 'notPast', 'minAgeYears']) expect(RULE_NAMES).toContain(n);
  });
});

describe('compiled validator', () => {
  const v = compileValidator(fixtureFamily.fields, { strict: true });

  it('passes valid answers', () => {
    expect(v.validate(ctx(fixtureAnswers()))).toEqual([]);
  });
  it('reports required, type and rule failures by field key, never the value', () => {
    const issues = v.validate(ctx(fixtureAnswers(1, { surname: 'כהן', givenNames: '', dateOfBirth: '2030-01-01', sex: 'Q', 'passport.number': 'bad number!' })));
    const got = Object.fromEntries(issues.map((i) => [i.fieldKey, `${i.rule}:${i.code}`]));
    expect(got).toEqual({
      surname: 'type:not_latin',
      givenNames: 'required:required',
      dateOfBirth: 'notFuture:in_future',
      sex: 'type:not_an_option',
      'passport.number': 'passportNumber:not_passport_number',
    });
    expect(JSON.stringify(issues)).not.toContain('bad number');
  });
  it('honours `when`: a conditional field is required only when its condition holds', () => {
    expect(v.validate(ctx(fixtureAnswers(1, { hasOtherNames: false })))).toEqual([]);
    expect(v.validate(ctx(fixtureAnswers(1, { hasOtherNames: true }))).map((i) => i.fieldKey)).toEqual(['otherNames']);
    expect(v.validate(ctx(fixtureAnswers(1, { hasOtherNames: true, otherNames: 'OLDNAME' })))).toEqual([]);
  });
  it('validates trip-level fields separately', () => {
    expect(v.validate(ctx({}, { tripAnswers: {} }), 'trip').map((i) => i.fieldKey)).toEqual(['contact.phone']);
    expect(v.validate(ctx({}, { tripAnswers: { 'contact.phone': '+972501234567' } }), 'trip')).toEqual([]);
  });
  it('single field validation and unknown keys', () => {
    expect(v.validateField('surname', 'OK', ctx())).toEqual([]);
    expect(v.validateField('nope', 'x', ctx())[0]!.rule).toBe('unknownField');
  });
  it('unknown rule names are reported, and refused in strict mode', () => {
    const fields = [{ key: 'a', type: 'text' as const, required: true, level: 'traveler' as const, rules: [{ name: 'doesNotExist' }] }];
    expect(unknownRules(fields)).toEqual(['doesNotExist']);
    expect(() => compileValidator(fields, { strict: true })).toThrow(/doesNotExist/);
    expect(validateField(fields[0]!, 'x', ctx())[0]).toMatchObject({ rule: 'unknownRule' });
  });
});

describe('timing rules', () => {
  const timing = { earliestDaysBeforeArrival: 90, latestDaysBeforeArrival: 7 };
  it('apply window', () => {
    expect(checkApplyWindow(timing, '2027-03-01', '2026-11-30')).toMatchObject({ state: 'too_early', earliestApplyDate: '2026-12-01' });
    expect(checkApplyWindow(timing, '2027-03-01', '2026-12-01').state).toBe('open');
    expect(checkApplyWindow(timing, '2027-03-01', '2027-02-22')).toMatchObject({ state: 'open', lastSafeApplyDate: '2027-02-22' });
    expect(checkApplyWindow(timing, '2027-03-01', '2027-02-23').state).toBe('too_late');
  });
  it('passport validity counted from arrival or exit', () => {
    const a = { passportValidDays: 180, passportValidFrom: 'arrival' as const };
    expect(checkPassportValidity(a, { passportExpiry: '2027-07-09', arrivalDate: '2027-01-10' })).toEqual({ ok: true, requiredUntil: '2027-07-09' });
    expect(checkPassportValidity(a, { passportExpiry: '2027-07-08', arrivalDate: '2027-01-10' })).toMatchObject({ ok: false, reason: 'expires_too_soon' });
    const e = { passportValidDays: 30, passportValidFrom: 'exit' as const };
    expect(checkPassportValidity(e, { passportExpiry: '2027-03-01', arrivalDate: '2027-01-10', exitDate: '2027-01-30' }).ok).toBe(true);
    expect(checkPassportValidity(e, { passportExpiry: '2027-02-28', arrivalDate: '2027-01-10', exitDate: '2027-01-30' }).ok).toBe(false);
    expect(checkPassportValidity(e, { passportExpiry: '2030-01-01', arrivalDate: '2027-01-10' })).toMatchObject({ ok: false, reason: 'exit_date_missing' });
  });
  it('Morocco: passport valid more than 90 days after exit (the live portal refuses 90 or fewer)', () => {
    const ma = getOffered('MA').timing;
    const trip = { arrivalDate: '2027-03-01', exitDate: '2027-03-14' };
    // Exit + 91 days: just over 90, passes.
    expect(checkPassportValidity(ma, { ...trip, passportExpiry: '2027-06-13' })).toEqual({ ok: true, requiredUntil: '2027-06-13' });
    // Exactly 90 days after exit, and under: refused.
    expect(checkPassportValidity(ma, { ...trip, passportExpiry: '2027-06-12' })).toMatchObject({ ok: false, reason: 'expires_too_soon', requiredUntil: '2027-06-13' });
    expect(checkPassportValidity(ma, { ...trip, passportExpiry: '2027-06-11' }).ok).toBe(false);
    // Like the case the portal refused on 2026-12-12: expiry 10 days after exit.
    expect(checkPassportValidity(ma, { ...trip, passportExpiry: '2027-03-24' }).ok).toBe(false);
    // No exit date yet: not passed.
    expect(checkPassportValidity(ma, { arrivalDate: '2027-03-01', passportExpiry: '2030-01-01' })).toMatchObject({ ok: false, reason: 'exit_date_missing' });
  });
  it('age and date helpers', () => {
    expect(ageOn('2000-02-29', '2026-02-28')).toBe(25);
    expect(ageOn('2000-02-29', '2026-03-01')).toBe(26);
    expect(isIsoDate('2026-02-30')).toBe(false);
  });
});
