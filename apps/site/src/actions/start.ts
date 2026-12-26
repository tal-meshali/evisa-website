'use server';

/**
 * Step one before an order exists (DESIGN 2.6). This is the designed POST /apply/start, built as the form
 * action of /apply/new so that a refused form comes back with its values in the POST response and never in
 * a URL. On success it answers with a redirect, like a route handler would.
 *
 * Review B1: without a session nothing reaches the database here; see lib/pendingStart.ts.
 */
import { cookies, headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { orderTravelerCount, type Answers } from '@evisa/core';
import { selectableProducts } from '@evisa/countries';
import { authSecret } from '@/lib/auth';
import { countryStates, offeredCountry } from '@/lib/data';
import { SITE_IS_HTTPS } from '@/lib/env';
import { PENDING_START_COOKIE, PENDING_START_MAX_CHARS, PENDING_START_PATH, PENDING_START_SECONDS, sealPendingStart, tripOnly } from '@/lib/pendingStart';
import { createStartedOrder } from '@/lib/startOrder';
import { readAnswers } from '@/lib/formData';
import { validateFields } from '@/lib/issues';
import { requirement } from '@/lib/requirements';
import { PENDING_EMAIL_COOKIE, sessionFromHeaders } from '@/lib/session';
import { normaliseEmail, sendSignInCode } from '@/lib/signin';
import { tripSections } from '@/lib/tripForm';
import { ssoNames } from '@/lib/ssoText';
import { getMessages } from '@/messages/server';
import { todayInIsrael } from '@/messages';

export interface StartState {
  /** Changes on every answer so the form re-initialises with the returned values. */
  attempt: number;
  values: Answers;
  errors: Record<string, string>;
  formError: string | null;
}

export async function startApplication(prev: StartState, form: FormData): Promise<StartState> {
  const m = await getMessages();
  const { loc, t, formatDate } = m;
  const h = await headers();
  const code = String(form.get('country') ?? '').toUpperCase();
  const config = offeredCountry(code);
  if (!config || (await countryStates())[code] !== 'live') redirect(config ? `/visa/${config.content.slug}?start=unavailable` : '/');
  const country = loc(config.content.name);
  const session = await sessionFromHeaders(h);
  const { fields, allFields, dateKeys } = tripSections(config, { includeEmail: true });
  const { answers, dateProblems } = readAnswers(fields, form);
  const email = session?.email ?? normaliseEmail(answers.email);
  if (session) answers.email = session.email;
  const choices = selectableProducts(config.products);
  const product = choices.find((p) => p.code === form.get('product')) ?? choices[0]!;
  const n = Number(form.get('n'));
  const travelerCount = orderTravelerCount(n);
  const today = todayInIsrael();
  const arrival = typeof answers[dateKeys.arrival] === 'string' ? (answers[dateKeys.arrival] as string) : null;
  const exit = typeof answers[dateKeys.exit] === 'string' ? (answers[dateKeys.exit] as string) : null;

  const errors: Record<string, string> = {};
  for (const e of validateFields(m, allFields, fields, { today, answers, tripAnswers: answers, arrivalDate: arrival ?? undefined, exitDate: exit ?? undefined })) errors[e.key] = e.message;
  for (const [key, problem] of Object.entries(dateProblems)) errors[key] = t(problem === 'incomplete' ? 'form.date.incomplete' : problem === 'yearDigits' ? 'form.date.yearDigits' : 'form.date.invalid');
  if (!email) errors.email = t(answers.email ? 'rule.email' : 'trip.email.required');
  if (arrival && !errors[dateKeys.arrival]) {
    const result = requirement(config, { productCode: product.code, passport: 'ISR', arrival, today });
    if (result?.kind === 'too_late') errors[dateKeys.arrival] = t('trip.window.late', { applyBy: formatDate(result.applyBy) });
  }
  const fail = (formError: string | null): StartState => ({ attempt: prev.attempt + 1, values: answers, errors, formError });
  if (Object.keys(errors).length > 0 || !email) return fail(null);

  // Signed in: the address is already proved, so the order is created now.
  if (session) {
    const orderId = await createStartedOrder({ email, country: config.code, product: product.code, travelers: travelerCount, answers });
    if (!orderId) return fail(t('country.start.unavailable', { country }));
    redirect(`/apply/${orderId}/travelers`);
  }

  // Not signed in (review B1): nothing is written to the database before the code is verified. The rate
  // limit comes first (in sendSignInCode); the answers wait in a sealed cookie that only /sign-in/verify
  // reads, and the order is created there once the code is right.
  const sealed = sealPendingStart(
    { email, country: config.code, product: product.code, travelers: travelerCount, answers: tripOnly(answers, fields.map((f) => f.key)), exp: Date.now() + PENDING_START_SECONDS * 1000 },
    authSecret(),
  );
  if (sealed.length > PENDING_START_MAX_CHARS) return fail(t('country.start.tooLong'));
  const sent = await sendSignInCode(email, h);
  if (sent === 'limited') return fail(t('country.start.limit'));
  if (sent === 'locked') {
    const providers = ssoNames(m);
    return fail(providers ? t('country.start.locked.sso', { providers }) : t('country.start.locked'));
  }
  if (sent === 'failed') return fail(t('signin.sendFailed'));
  const jar = await cookies();
  jar.set(PENDING_EMAIL_COOKIE, email, { httpOnly: true, sameSite: 'lax', path: '/', maxAge: PENDING_START_SECONDS, secure: SITE_IS_HTTPS });
  jar.set(PENDING_START_COOKIE, sealed, { httpOnly: true, sameSite: 'lax', path: PENDING_START_PATH, maxAge: PENDING_START_SECONDS, secure: SITE_IS_HTTPS });
  redirect(`/sign-in/code?next=${encodeURIComponent(startNext(config.code, product.code, travelerCount))}`);
}

/** Where the code page sends a verified traveler; /sign-in/verify creates the order when it sees this path. */
function startNext(country: string, product: string, travelers: number): string {
  return `/apply/new?${new URLSearchParams({ country, product, n: String(travelers) }).toString()}`;
}
