/**
 * Morocco eVisa: target for the LOCAL MOCK only (`/mnt/project-files/morocco-evisa-mock`, 127.0.0.1).
 * The mock takes ISO dates and codes (ISR, ordinary, tourism, F/M) where the live form takes dd/MM/yyyy and
 * option texts, and it keeps one set of attachments per file. There is no live target in this package.
 */
import type { TargetInput } from '../target-schema';

const ISO = { transform: 'dateYMD' } as const;
const RAW = { transform: 'none' } as const;
// The mock's free-text "issuing authority" takes the country that issued the passport (ISR): the live form has
// a country list there, and we do not ask the traveler for the authority.
// The mock also wants a sex and an address in Morocco. The live form asks for neither, so we do not have them.
const SEX = { name: 'sex', control: 'select', api: 'sex', value: 'F', reason: 'Stand-in: only the mock asks for it' } as const;

export const maMock: TargetInput = {
  id: 'ma-mock',
  country: 'MA',
  environment: 'mock',
  version: 1,
  configVersion: 1,
  startUrl: 'http://127.0.0.1:8212/',
  allowedHosts: ['127.0.0.1', 'localhost'],
  allowedApiPaths: [
    '/api/v1/eligibility',
    '/api/v1/applications/{id}/applicant',
    '/api/v1/applications/{id}/trip',
    '/api/v1/applications/{id}/beneficiaries',
    '/api/v1/applications/{id}/documents',
  ],
  termsCheckedAt: null,
  verifiedAt: null,
  notes: 'Local mock only. The mock sends one emailed link and no 6-digit code; its bank page asks for a code.',
  steps: [
    {
      key: 'eligibilityCheck',
      kind: 'fill',
      configStep: 'eligibilityCheck',
      appliesTo: 'lead',
      ready: '#nationality option',
      fields: [
        { key: 'nationality', control: 'select', selector: '#nationality', api: 'nationality', override: RAW },
        { key: 'passport.type', control: 'select', selector: '#passportType', api: 'passportType', override: RAW },
        { key: 'trip.purpose', control: 'select', selector: '#purposeE', api: 'purpose', override: RAW },
      ],
      advance: '#btn-elig',
      next: '#s-email.on',
      error: '#msg-elig:not(.ok)',
      api: { method: 'POST', path: '/api/v1/eligibility' },
    },
    {
      key: 'enterEmail',
      kind: 'fill',
      configStep: 'enterEmail',
      fields: [
        { key: '@agencyMailbox', control: 'text', selector: '#email', confirmSelector: '#confirmEmail', api: 'email', confirmApi: 'confirmEmail' },
      ],
      // No api and no advance: the mock's email call carries the CAPTCHA answer, so the person sends it.
    },
    {
      key: 'captcha',
      kind: 'captcha',
      configStep: 'captcha',
      instruction: 'Type the security code shown in the picture and press Send yourself.',
      movedOn: { by: 'agentConfirms' },
    },
    {
      key: 'openEmailLink',
      kind: 'emailLink',
      configStep: 'openEmailLink',
      instruction: 'Open the agency mailbox and follow the link the portal sent. It opens the application form.',
      movedOn: { by: 'agentConfirms' },
    },
    {
      key: 'travelConditions',
      kind: 'declaration',
      configStep: 'travelConditions',
      instruction: 'Tick each travel condition yourself, only after checking the traveler accepted all of them on our site.',
      movedOn: { by: 'nextStepReady' },
    },
    {
      key: 'personalInformation',
      kind: 'fill',
      configStep: 'personalInformation',
      appliesTo: 'lead',
      ready: '#s-app.on',
      fields: [
        { key: 'surname', control: 'text', selector: '#surname', api: 'surname' },
        { key: 'givenNames', control: 'text', selector: '#givenNames', api: 'givenNames' },
        { key: 'dateOfBirth', control: 'date', selector: '#dateOfBirth', api: 'dateOfBirth', override: ISO },
        { key: 'placeOfBirth', control: 'text', selector: '#placeOfBirth', api: 'placeOfBirth' },
        { key: 'occupation', control: 'text', selector: '#occupation', api: 'occupation' },
        { key: 'mobile', control: 'text', selector: '#mobile', api: 'mobile' },
        { key: 'passport.number', control: 'text', selector: '#passportNumber', api: 'passportNumber' },
        { key: 'passport.issuingCountry', control: 'text', selector: '#passportIssuingAuthority', api: 'passportIssuingAuthority', override: RAW },
        { key: 'passport.issueDate', control: 'date', selector: '#passportIssueDate', api: 'passportIssueDate', override: ISO },
        { key: 'passport.expiryDate', control: 'date', selector: '#passportExpiryDate', api: 'passportExpiryDate', override: ISO },
        // Not asked again on the mock's page; its API wants them in the same body.
        { key: 'nationality', control: 'select', api: 'nationality', override: RAW },
        { key: 'passport.type', control: 'select', api: 'passportType', override: RAW },
      ],
      constants: [{ ...SEX, selector: '#sex' }],
      advance: '#btn-app',
      next: '#s-trip.on',
      error: '#msg-app:not(.ok)',
      api: { method: 'PUT', path: '/api/v1/applications/{id}/applicant' },
    },
    {
      key: 'tripDetails',
      kind: 'fill',
      configStep: 'furtherInformation',
      ready: '#s-trip.on',
      fields: [
        { key: 'trip.purpose', control: 'select', selector: '#purpose', api: 'purpose', override: RAW },
        { key: 'trip.arrivalDate', control: 'date', selector: '#arrivalDate', api: 'arrivalDate', override: ISO },
        { key: 'trip.departureDate', control: 'date', selector: '#departureDate', api: 'departureDate', override: ISO },
      ],
      constants: [
        {
          name: 'addressInMorocco',
          control: 'text',
          selector: '#addressInMorocco',
          api: 'addressInMorocco',
          value: 'Fake Riad, Fes',
          reason: 'Stand-in: only the mock asks for it',
        },
        {
          name: 'processing',
          control: 'select',
          selector: '#processing',
          api: 'processing',
          byProduct: { 'evisa-standard': 'standard', 'evisa-express': 'express' },
          reason: 'Processing speed of the product bought',
        },
      ],
      error: '#msg-trip:not(.ok)',
      api: { method: 'PUT', path: '/api/v1/applications/{id}/trip' },
    },
    {
      key: 'familyMembers',
      kind: 'fill',
      configStep: 'furtherInformation',
      appliesTo: 'others',
      fields: [
        { key: 'surname', control: 'text', selector: '#bSurname', api: 'surname' },
        { key: 'givenNames', control: 'text', selector: '#bGiven', api: 'givenNames' },
        { key: 'dateOfBirth', control: 'date', selector: '#bDob', api: 'dateOfBirth', override: ISO },
        { key: 'passport.number', control: 'text', selector: '#bPassport', api: 'passportNumber' },
        // The mock's page has only the four inputs above; its API takes the full person.
        { key: 'placeOfBirth', control: 'text', api: 'placeOfBirth' },
        { key: 'occupation', control: 'text', api: 'occupation' },
        { key: 'mobile', control: 'text', api: 'mobile' },
        { key: 'nationality', control: 'select', api: 'nationality', override: RAW },
        { key: 'passport.type', control: 'select', api: 'passportType', override: RAW },
        { key: 'passport.issuingCountry', control: 'text', api: 'passportIssuingAuthority', override: RAW },
        { key: 'passport.issueDate', control: 'date', api: 'passportIssueDate', override: ISO },
        { key: 'passport.expiryDate', control: 'date', api: 'passportExpiryDate', override: ISO },
      ],
      constants: [SEX],
      advance: '#btn-ben',
      next: '#benList.ok',
      error: '#benList:not(.ok)',
      api: { method: 'POST', path: '/api/v1/applications/{id}/beneficiaries' },
    },
    { key: 'toAttachments', kind: 'navigate', configStep: 'furtherInformation', advance: '#btn-trip', next: '#s-docs.on' },
    {
      key: 'attachments',
      kind: 'upload',
      configStep: 'attachments',
      appliesTo: 'lead',
      ready: '#s-docs.on',
      files: [
        { documentKind: 'passportPage', selector: '#f-passport_bio', api: 'passport_bio' },
        { documentKind: 'photo', selector: '#f-photo', api: 'photo' },
      ],
      // No advance: the review page that follows is the person's.
      error: '#msg-docs:not(.ok)',
      api: { method: 'POST', path: '/api/v1/applications/{id}/documents' },
    },
    {
      key: 'review',
      kind: 'review',
      configStep: 'review',
      instruction: 'Check every value on the review page against the passports. The fee is not refunded.',
    },
    {
      key: 'reviewDeclaration',
      kind: 'declaration',
      instruction: 'Tick the box under the review yourself. Only a person may make this statement.',
    },
    {
      key: 'finalSubmit',
      kind: 'finalSubmit',
      configStep: 'finalSubmit',
      instruction: 'Press the last button yourself. This files the application.',
      movedOn: { by: 'agentConfirms' },
    },
    {
      key: 'payment',
      kind: 'payment',
      configStep: 'payment',
      instruction: 'Enter the company card on the gateway page yourself. No program types card details.',
      movedOn: { by: 'agentConfirms' },
    },
    {
      key: 'bankCode',
      kind: 'otp',
      instruction: 'Type the code the bank sent for this card purchase yourself.',
      movedOn: { by: 'agentConfirms' },
    },
  ],
};
