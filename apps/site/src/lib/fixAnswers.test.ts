import { describe, expect, it } from 'vitest';
import { fixAnswers, requestedFixFields } from './fixAnswers';

const answers = {
  givenNames: 'NOA',
  surname: 'TESTER',
  dateOfBirth: '1990-03-15',
  'passport.number': 'ZZ1000030',
  'passport.issueDate': '2022-01-10',
  'passport.expiryDate': '2032-01-09',
  occupation: 'Engineer',
  employer: 'Test Ltd',
};

describe('fix page answers (review S3)', () => {
  it('sends only the requested answers', () => {
    expect(fixAnswers(answers, [{ key: 'givenNames' }])).toEqual({ givenNames: 'NOA' });
  });
  it('adds what a requested field reads, but never the passport number or the date of birth', () => {
    const out = fixAnswers(answers, [
      { key: 'passport.expiryDate', rules: [{ params: { field: 'passport.issueDate' } }, { params: { field: 'dateOfBirth' } }] },
      { key: 'employer', when: { field: 'occupation' } },
    ]);
    expect(out).toEqual({ 'passport.expiryDate': '2032-01-09', 'passport.issueDate': '2022-01-10', employer: 'Test Ltd', occupation: 'Engineer' });
  });
  it('a requested passport number starts empty', () => {
    const out = fixAnswers(answers, [{ key: 'passport.number' }, { key: 'dateOfBirth' }]);
    expect(out).toEqual({ 'passport.number': null, dateOfBirth: null });
    expect(JSON.stringify(out)).not.toMatch(/ZZ1000030|1990-03-15/);
  });
  it('picks the traveler-level fields an info request names', () => {
    const fields = [
      { key: 'givenNames', level: 'traveler' },
      { key: 'arrivalDate', level: 'trip' },
      { key: 'surname', level: 'traveler' },
    ];
    expect(requestedFixFields({ fields }, [{ type: 'field', key: 'givenNames' }, { type: 'document', key: 'surname' }, { type: 'field', key: 'arrivalDate' }]).map((f) => f.key)).toEqual(['givenNames']);
  });
});
