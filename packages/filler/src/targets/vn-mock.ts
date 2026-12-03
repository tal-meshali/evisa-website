/**
 * Vietnam e-visa: target for the LOCAL MOCK only (`/mnt/project-files/vietnam-evisa-mock`, 127.0.0.1).
 * One application per traveler. The mock takes ISO dates and codes (F/M, ISR, ordinary, tourism, port ids)
 * where the live form takes dd/mm/yyyy and option texts. Its API has ONE call for the whole form, and that
 * call is also the declaration, the CAPTCHA and the final submit, so the fill steps carry no `api`.
 * There is no live target in this package.
 */
import type { TargetInput } from '../target-schema';

const ISO = { transform: 'dateYMD' } as const;
const RAW = { transform: 'none' } as const;

export const vnMock: TargetInput = {
  id: 'vn-mock',
  country: 'VN',
  environment: 'mock',
  version: 1,
  configVersion: 1,
  startUrl: 'http://127.0.0.1:8089/',
  allowedHosts: ['127.0.0.1', 'localhost'],
  allowedApiPaths: ['/api/v1/uploads/{kind}'],
  termsCheckedAt: null,
  verifiedAt: null,
  notes: 'Local mock only. The mock does not read the passport picture and has none of the live-only sections.',
  steps: [
    // startUrl is the apply page. No navigate step here: the notice that follows is the person's.
    {
      key: 'noticeDeclaration',
      kind: 'declaration',
      configStep: 'noticeDeclaration',
      instruction: 'Read the note and tick the box yourself, only after checking the traveler accepted it on our site.',
      movedOn: { by: 'nextStepReady' },
    },
    {
      key: 'uploads',
      kind: 'upload',
      configStep: 'uploads',
      ready: 'section[data-step="1"]:not(.hidden)',
      files: [
        { documentKind: 'photo', selector: '#photo', api: 'photo' },
        { documentKind: 'passportPage', selector: '#ppimg', api: 'passport' },
      ],
      // No advance: the prefill check that follows is the person's; they press Next.
      error: '#e1',
      api: { method: 'POST', path: '/api/v1/uploads/{kind}' },
    },
    {
      key: 'checkPrefill',
      kind: 'review',
      configStep: 'checkPrefill',
      instruction: 'If the site filled anything in from the passport picture, check each value against the passport.',
    },
    {
      key: 'personal',
      kind: 'fill',
      configStep: 'fillForm',
      ready: 'section[data-step="2"]:not(.hidden)',
      fields: [
        { key: 'surname', control: 'text', selector: '#surname', api: 'personal.surname' },
        { key: 'givenNames', control: 'text', selector: '#givenNames', api: 'personal.givenNames' },
        { key: 'sex', control: 'select', selector: '#sex', api: 'personal.sex', override: RAW },
        { key: 'dateOfBirth', control: 'date', selector: '#dateOfBirth', api: 'personal.dateOfBirth', override: ISO },
        { key: 'nationality', control: 'select', selector: '#nationality', api: 'personal.nationality', override: RAW },
        { key: 'placeOfBirth', control: 'text', selector: '#placeOfBirth', api: 'personal.placeOfBirth' },
        { key: 'religion', control: 'text', selector: '#religion', api: 'personal.religion' },
        { key: 'occupation', control: 'text', selector: '#occupation', api: 'personal.occupation' },
        { key: '@agencyMailbox', control: 'text', selector: '#email', confirmSelector: '#confirmEmail', api: 'personal.email', confirmApi: 'confirmEmail' },
        { key: 'mobile', control: 'text', selector: '#phone', api: 'personal.phone' },
        { key: 'passport.number', control: 'text', selector: '#ppNumber', api: 'passport.number' },
        { key: 'passport.type', control: 'select', selector: '#ppKind', api: 'passport.kind', override: RAW },
        { key: 'passport.issuingAuthority', control: 'text', selector: '#ppAuthority', api: 'passport.issuingAuthority' },
        { key: 'passport.issueDate', control: 'date', selector: '#ppIssue', api: 'passport.issueDate', override: ISO },
        { key: 'passport.expiryDate', control: 'date', selector: '#ppExpiry', api: 'passport.expiryDate', override: ISO },
      ],
      advance: '#b2',
      next: 'section[data-step="3"]:not(.hidden)',
    },
    {
      key: 'trip',
      kind: 'fill',
      configStep: 'fillForm',
      ready: 'section[data-step="3"]:not(.hidden)',
      fields: [
        { key: 'trip.purpose', control: 'select', selector: '#purpose', api: 'trip.purpose', override: RAW },
        { key: 'trip.validFrom', control: 'date', selector: '#validFrom', api: 'trip.validFrom', override: ISO },
        { key: 'trip.validTo', control: 'date', selector: '#validTo', api: 'trip.validTo', override: ISO },
        { key: 'trip.entryPort', control: 'select', selector: '#entryPort', api: 'trip.entryPort', override: RAW },
        { key: 'trip.exitPort', control: 'select', selector: '#exitPort', api: 'trip.exitPort', override: RAW },
        { key: 'trip.addressInVietnam', control: 'text', selector: '#address', api: 'trip.addressInVietnam' },
        { key: 'trip.province', control: 'select', selector: '#province', api: 'trip.province' },
      ],
      constants: [
        {
          name: 'entryType',
          control: 'select',
          selector: '#entryType',
          api: 'trip.entryType',
          byProduct: { 'evisa-single': 'single', 'evisa-multiple': 'multiple' },
          reason: 'Single or multiple entry, as the product bought',
        },
      ],
      // No advance: the review page that follows is the person's.
    },
    {
      key: 'review',
      kind: 'review',
      configStep: 'review',
      instruction: 'Check every value on the review page against the passport. The fee is not refunded.',
    },
    {
      key: 'reviewDeclaration',
      kind: 'declaration',
      instruction: 'Tick the box under the review yourself. Only a person may make this statement.',
    },
    {
      key: 'captcha',
      kind: 'captcha',
      configStep: 'captcha',
      instruction: 'Type the letters shown in the picture yourself.',
    },
    {
      key: 'finalSubmit',
      kind: 'finalSubmit',
      configStep: 'finalSubmit',
      instruction: 'Press the last button yourself. This files the application and shows the registration code.',
      movedOn: { by: 'agentConfirms' },
    },
    {
      key: 'payment',
      kind: 'payment',
      configStep: 'payment',
      instruction: 'Enter the company card yourself. No program types card details.',
      movedOn: { by: 'agentConfirms' },
    },
    {
      key: 'paymentCode',
      kind: 'otp',
      configStep: 'paymentCode',
      instruction: 'Type the code the bank sent for this card purchase yourself.',
      movedOn: { by: 'agentConfirms' },
    },
  ],
};
