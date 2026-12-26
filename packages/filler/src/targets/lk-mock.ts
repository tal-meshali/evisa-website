/**
 * Sri Lanka ETA: target for the LOCAL MOCK only (`/mnt/project-files/srilanka-eta-mock`, 127.0.0.1).
 * Selectors are the ones the existing filler's confirmed mock target uses; `api` names are the mock's JSON
 * fields. The mock is simpler than the live form: it takes ISO dates and codes, one home-address line, and
 * has a separate contact page. There is no live target in this package.
 */
import type { TargetInput } from '../target-schema';

export const lkMock: TargetInput = {
  id: 'lk-mock',
  country: 'LK',
  environment: 'mock',
  version: 1,
  configVersion: 1,
  startUrl: 'http://127.0.0.1:8094/',
  allowedHosts: ['127.0.0.1', 'localhost'],
  allowedApiPaths: ['/api/v1/applications', '/api/v1/applications/{id}/applicants/{n}', '/api/v1/applications/{id}/contact'],
  termsCheckedAt: null,
  verifiedAt: null,
  notes: 'Local mock only. The mock has no CAPTCHA page and no COVID-19 question.',
  steps: [
    { key: 'openApply', kind: 'navigate', configStep: 'openApply', ready: '#etaType option' },
    {
      key: 'chooseApplication',
      kind: 'fill',
      configStep: 'chooseApplication',
      constants: [
        {
          name: 'applicationType',
          control: 'select',
          selector: '#applicationType',
          api: 'applicationType',
          byTravelerCount: { one: 'individual', many: 'group' },
          reason: 'Individual for one traveler, group for two to ten',
        },
        {
          name: 'etaType',
          control: 'select',
          selector: '#etaType',
          api: 'etaType',
          byProduct: { 'tourist-eta-30': 'tourist' },
          reason: 'The product bought',
        },
      ],
      api: { method: 'POST', path: '/api/v1/applications' },
    },
    {
      key: 'acceptTerms',
      kind: 'terms',
      configStep: 'acceptTerms',
      instruction: 'Read the terms and conditions, tick the box yourself and press Start.',
      movedOn: { by: 'nextStepReady' },
    },
    {
      key: 'applicants',
      kind: 'fill',
      configStep: 'fillApplicants',
      appliesTo: 'eachTraveler',
      ready: '#step-applicant:not([hidden])',
      fields: [
        { key: 'title', control: 'select', selector: '#title', api: 'title' },
        { key: 'surname', control: 'text', selector: '#surname', api: 'surname' },
        { key: 'givenNames', control: 'text', selector: '#otherNames', api: 'otherNames' },
        { key: 'dateOfBirth', control: 'date', selector: '#dateOfBirth', api: 'dateOfBirth', override: { transform: 'dateYMD' } },
        { key: 'sex', control: 'select', selector: '#gender', api: 'gender', override: { transform: 'none' } },
        { key: 'nationality', control: 'select', selector: '#nationality', api: 'nationality' },
        { key: 'countryOfBirth', control: 'text', selector: '#countryOfBirth', api: 'countryOfBirth' },
        { key: 'passport.number', control: 'text', selector: '#passportNumber', api: 'passportNumber' },
        { key: 'passport.issueDate', control: 'date', selector: '#passportIssueDate', api: 'passportIssueDate', override: { transform: 'dateYMD' } },
        { key: 'passport.expiryDate', control: 'date', selector: '#passportExpiryDate', api: 'passportExpiryDate', override: { transform: 'dateYMD' } },
        { key: 'trip.purpose', control: 'select', selector: '#purpose', api: 'purpose', override: { transform: 'none' } },
        { key: 'trip.arrivalDate', control: 'date', selector: '#intendedArrivalDate', api: 'intendedArrivalDate', override: { transform: 'dateYMD' } },
        { key: 'trip.addressInSriLanka', control: 'text', selector: '#addressInSriLanka', api: 'addressInSriLanka' },
        // The mock has one box for the home address; its live form takes the parts.
        { key: 'home.line1', control: 'text', selector: '#homeAddress', api: 'homeAddress' },
      ],
      constants: [
        {
          name: 'occupation',
          control: 'text',
          selector: '#occupation',
          api: 'occupation',
          value: 'Tester',
          reason: 'Stand-in: only the mock requires it',
        },
      ],
      advance: '#btn-applicant',
      next: '#msg-applicant.ok',
      error: '#msg-applicant.err',
      api: { method: 'PUT', path: '/api/v1/applications/{id}/applicants/{n}' },
    },
    {
      key: 'contact',
      kind: 'fill',
      configStep: 'fillApplicants',
      ready: '#step-contact:not([hidden])',
      fields: [
        { key: '@agencyMailbox', control: 'text', selector: '#email', confirmSelector: '#confirmEmail', api: 'email', confirmApi: 'confirmEmail' },
        { key: 'mobile', control: 'text', selector: '#phone', api: 'phone' },
      ],
      // No advance: the confirm page that follows is the person's (review, declaration, final submit).
      error: '#msg-contact.err',
      api: { method: 'PUT', path: '/api/v1/applications/{id}/contact' },
    },
    {
      key: 'review',
      kind: 'review',
      configStep: 'review',
      instruction: 'Check every value on the confirm page against the passports.',
    },
    {
      key: 'confirmDetails',
      kind: 'declaration',
      configStep: 'confirmDetails',
      instruction: 'Tick the box that says the details are correct. Only a person may make this statement.',
    },
    {
      key: 'finalSubmit',
      kind: 'finalSubmit',
      configStep: 'finalSubmit',
      instruction: 'Press the confirm button yourself. This files the application and issues the reference number.',
      movedOn: { by: 'agentConfirms' },
    },
    {
      key: 'payment',
      kind: 'payment',
      configStep: 'payment',
      instruction: 'If a fee is shown, stop and handle it yourself on the gateway page. No program types card details.',
      movedOn: { by: 'agentConfirms' },
    },
  ],
};
