/**
 * Creating the draft order of a Trip step. Called only for a proved address: a signed-in session, or the
 * sign-in code route right after the code was verified (review B1). Never for an unverified email.
 */
import 'server-only';
import { orderTravelerCount, type Answers } from '@evisa/core';
import { attempt, createDraftOrder, saveTripAnswers } from '@evisa/db';
import { countryStates, db, offeredCountry } from './data';
import { travelerActor } from './session';
import { localeDecision } from '@/messages/server';
import { tripDateKeys } from '@evisa/countries';

export interface StartInput {
  email: string;
  country: string;
  product: string;
  travelers: number;
  answers: Answers;
}

/** The new order's id, or null when the country is not open or the service refused. */
export async function createStartedOrder(input: StartInput): Promise<string | null> {
  const config = offeredCountry(input.country);
  if (!config || (await countryStates())[config.code] !== 'live') return null;
  const product = config.products.find((p) => p.code === input.product) ?? config.products[0]!;
  const dateKeys = tripDateKeys(config);
  const date = (key: string) => (typeof input.answers[key] === 'string' ? (input.answers[key] as string) : undefined);
  const travelerCount = orderTravelerCount(input.travelers);
  try {
    const actor = await travelerActor(input.email);
    // Emails about the order are written in the language the visitor uses the site in.
    const { locale } = await localeDecision();
    const created = await attempt(() =>
      createDraftOrder(db(), actor, { countryCode: config.code, productCode: product.code, email: input.email, travelerCount, arrivalDate: date(dateKeys.arrival), exitDate: date(dateKeys.exit), nationality: 'ISR', locale }),
    );
    if (!created.ok) return null;
    const orderId = created.value.orderId;
    const saved = await attempt(() => saveTripAnswers(db(), actor, { orderId, answers: { ...input.answers, email: input.email }, expectedVersion: created.value.tripAnswersVersion }));
    if (!saved.ok) console.error('trip answers not saved at start', saved.code);
    return orderId;
  } catch (error) {
    console.error('order start failed', error instanceof Error ? error.name : 'error');
    return null;
  }
}
