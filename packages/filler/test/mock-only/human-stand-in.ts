/**
 * MOCK-ONLY TEST CODE: stands in for the PERSON at a LOCAL MOCK. Never use against a real portal.
 *
 * On a government portal the steps below are done by a human agent and by nobody else (CONTRACTS ground
 * rule 3): accepting terms, solving a CAPTCHA, opening an emailed link, ticking sworn conditions. The
 * local mocks will not let a contract test reach the pages that hold the fields without them, so this
 * file performs them ON THE MOCK ONLY, using the mocks' documented test helpers (`/_mock/captcha/{id}`,
 * `/_mock/outbox`, `MOCK_CAPTCHA_BYPASS`) where they exist.
 *
 * Safety:
 *  - every request goes through `mockRequest`, which refuses any host but 127.0.0.1 / localhost;
 *  - this file lives under `test/`, is not exported by the package and nothing in `src` imports it;
 *  - no function here submits, confirms or pays for an application. The contract tests stop before those.
 */
import { mockRequest, type MockResponse } from './loopback-http';

const must = (r: MockResponse, status: number, what: string): MockResponse => {
  // Status and the mock's error code only: never a value from the response (ground rule 5 habit).
  if (r.status !== status) {
    const code = typeof r.json?.error === 'string' && /^[\w .:-]{1,60}$/.test(r.json.error) ? r.json.error : 'no error code';
    throw new Error(`mock stand-in: ${what} answered ${r.status} (${code})`);
  }
  return r;
};

/**
 * Sri Lanka mock, hand step "terms". The mock opens a draft only when the terms are accepted in the same
 * call that carries the application type and ETA type (both come from the target's constants).
 */
export async function lkMockAcceptTermsAndOpenDraft(
  baseUrl: string,
  choices: { applicationType: string; etaType: string },
): Promise<{ id: string; draftToken: string }> {
  const r = must(
    await mockRequest(`${baseUrl}/api/v1/applications`, { method: 'POST', json: { ...choices, termsAccepted: true } }),
    201,
    'open draft',
  );
  return { id: r.json.id, draftToken: r.json.draftToken };
}

/**
 * Morocco mock, hand step "captcha". Reads the answer from the mock's helper endpoint and sends the
 * email step. The address is the agency mailbox from the sheet; the eligibility token came from the
 * automated eligibility step.
 */
export async function maMockSolveCaptchaAndSendEmail(
  baseUrl: string,
  emailStep: { email: string; confirmEmail: string; eligibilityToken: string },
): Promise<void> {
  const captcha = must(await mockRequest(`${baseUrl}/api/v1/captcha`), 200, 'captcha');
  const answer = must(await mockRequest(`${baseUrl}/_mock/captcha/${captcha.json.captchaId}`), 200, 'captcha helper');
  must(
    await mockRequest(`${baseUrl}/api/v1/email-verifications`, {
      method: 'POST',
      json: { ...emailStep, captchaId: captcha.json.captchaId, captcha: answer.json.answer },
    }),
    202,
    'email step',
  );
}

/** Morocco mock, hand step "emailLink". Reads the fake email from the mock's outbox and opens its link. */
export async function maMockOpenEmailedLink(baseUrl: string, mailbox: string): Promise<{ applicationId: string; session: string }> {
  const outbox = must(await mockRequest(`${baseUrl}/_mock/outbox`), 200, 'outbox');
  const mail = [...(outbox.json.messages as Array<{ to: string; body: string }>)].reverse().find((m) => m.to === mailbox && m.body.includes('verify='));
  const token = mail?.body.match(/verify=([\w-]+)/)?.[1];
  if (!token) throw new Error('mock stand-in: no verification email in the mock outbox for the agency mailbox');
  const r = must(await mockRequest(`${baseUrl}/api/v1/email-verifications/${token}`), 201, 'open link');
  const cookie = ([] as string[]).concat(r.headers['set-cookie'] ?? []).join(';');
  const session = cookie.match(/MA_SESSION=([^;]+)/)?.[1];
  if (!session) throw new Error('mock stand-in: the mock set no session');
  return { applicationId: r.json.applicationId, session };
}

/** Morocco mock, hand step "declaration" (travel conditions). The mock refuses the applicant page without it. */
export async function maMockTickTravelConditions(baseUrl: string, session: string, applicationId: string): Promise<string[]> {
  const reference = must(await mockRequest(`${baseUrl}/api/v1/reference`), 200, 'reference');
  const conditions = reference.json.travelConditions as string[];
  must(
    await mockRequest(`${baseUrl}/api/v1/applications/${applicationId}/travel-conditions`, {
      method: 'PUT',
      headers: { 'X-Session': session },
      json: Object.fromEntries(conditions.map((c) => [c, true])),
    }),
    200,
    'travel conditions',
  );
  return conditions;
}

/**
 * Vietnam mock. Its API has one call for the whole form, and that call is also the declaration, the
 * CAPTCHA and the final submit. To have the mock CHECK every field without FILING anything, this sends
 * the form with the declaration unticked: the mock validates all fields and refuses with 422.
 * The CAPTCHA is passed with the mock's documented bypass answer. The declaration is forced to false here,
 * whatever the caller passes, and a 201 (an application was created) is an error.
 */
export async function vnMockValidateWithoutFiling(baseUrl: string, form: Record<string, unknown>, captchaBypass: string): Promise<MockResponse> {
  const r = await mockRequest(`${baseUrl}/api/v1/applications`, {
    method: 'POST',
    json: { ...form, declaration: false, captchaId: 'not-used', captchaAnswer: captchaBypass },
  });
  if (r.status === 201) throw new Error('mock stand-in: the Vietnam mock filed an application; this must never happen');
  return r;
}
