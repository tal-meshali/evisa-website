'use server';

/**
 * Step one before an order exists (DESIGN 2.6). This is the designed POST /apply/start, built as the form
 * action of /apply/new so that a refused form comes back with its values in the POST response and never in
 * a URL. On success it answers with a redirect, like a route handler would.
 */
import { cookies, headers } from 'next/headers';
import { redirect } from 'next/navigation';
import type { Answers } from '@evisa/core';
import { attempt, createDraftOrder, saveTripAnswers } from '@evisa/db';
import { countryStates, db, offeredCountry } from '@/lib/data';
import { readAnswers } from '@/lib/formData';
import { validateFields } from '@/lib/issues';
import { requirement } from '@/lib/requirements';
import { pendingEmailCookie, sessionFromHeaders, travelerActor } from '@/lib/session';
import { normaliseEmail, sendSignInCode } from '@/lib/signin';
import { tripSections } from '@/lib/tripForm';
import { formatDate, t, todayInIsrael } from '@/messages';

export interface StartState {
  /** Changes on every answer so the form re-initialises with the returned values. */
  attempt: number;
  values: Answers;
  errors: Record<string, string>;
  formError: string | null;
}

export async function startApplication(prev: StartState, form: FormData): Promise<StartState> {
  const h = await headers();
  const code = String(form.get('country') ?? '').toUpperCase();
  const config = offeredCountry(code);
  if (!config || (await countryStates())[code] !== 'live') redirect(config ? `/visa/${config.content.slug}?start=unavailable` : '/');
  const country = config.content.name.en;
  const session = await sessionFromHeaders(h);
  const { fields, allFields, dateKeys } = tripSections(config, { includeEmail: true });
  const { answers, dateProblems } = readAnswers(fields, form);
  const email = session?.email ?? normaliseEmail(answers.email);
  if (session) answers.email = session.email;
  const product = config.products.find((p) => p.code === form.get('product')) ?? config.products[0]!;
  const n = Number(form.get('n'));
  const travelerCount = Number.isInteger(n) && n >= 1 && n <= 10 ? n : 1;
  const today = todayInIsrael();
  const arrival = typeof answers[dateKeys.arrival] === 'string' ? (answers[dateKeys.arrival] as string) : null;
  const exit = typeof answers[dateKeys.exit] === 'string' ? (answers[dateKeys.exit] as string) : null;

  const errors: Record<string, string> = {};
  for (const e of validateFields(allFields, fields, { today, answers, tripAnswers: answers, arrivalDate: arrival ?? undefined, exitDate: exit ?? undefined })) errors[e.key] = e.message;
  for (const [key, problem] of Object.entries(dateProblems)) errors[key] = t(problem === 'incomplete' ? 'form.date.incomplete' : problem === 'yearDigits' ? 'form.date.yearDigits' : 'form.date.invalid');
  if (!email) errors.email = t(answers.email ? 'rule.email' : 'trip.email.required');
  if (arrival && !errors[dateKeys.arrival]) {
    const result = requirement(config, { productCode: product.code, passport: 'ISR', arrival, today });
    if (result?.kind === 'too_late') errors[dateKeys.arrival] = t('trip.window.late', { applyBy: formatDate(result.applyBy) });
  }
  const fail = (formError: string | null): StartState => ({ attempt: prev.attempt + 1, values: answers, errors, formError });
  if (Object.keys(errors).length > 0 || !email) return fail(null);

  let orderId: string;
  try {
    const actor = await travelerActor(email);
    const created = await attempt(() =>
      createDraftOrder(db(), actor, { countryCode: config.code, productCode: product.code, email, travelerCount, arrivalDate: arrival ?? undefined, exitDate: exit ?? undefined, nationality: 'ISR' }),
    );
    if (!created.ok) return fail(t('country.start.unavailable', { country }));
    orderId = created.value.orderId;
    const saved = await attempt(() => saveTripAnswers(db(), actor, { orderId, answers, expectedVersion: created.value.tripAnswersVersion }));
    if (!saved.ok) console.error('trip answers not saved at start', saved.code);
  } catch (error) {
    console.error('order start failed', error instanceof Error ? error.name : 'error');
    return fail(t('country.start.unavailable', { country }));
  }

  const next = `/apply/${orderId}/travelers`;
  if (session) redirect(next);
  const sent = await sendSignInCode(email, h);
  if (sent === 'limited') return fail(t('country.start.limit'));
  if (sent === 'failed') return fail(t('signin.sendFailed'));
  const [name, ...rest] = pendingEmailCookie(email).split(';')[0]!.split('=');
  (await cookies()).set(name!, decodeURIComponent(rest.join('=')), { httpOnly: true, sameSite: 'lax', path: '/', maxAge: 900, secure: (process.env.SITE_URL ?? '').startsWith('https://') });
  redirect(`/sign-in/code?next=${encodeURIComponent(next)}`);
}
