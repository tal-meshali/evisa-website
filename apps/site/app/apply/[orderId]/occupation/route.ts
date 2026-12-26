import { OCCUPATIONS } from '@evisa/core';
import { attempt, saveAnswers } from '@evisa/db';
import { db } from '@/lib/data';
import { seeOther } from '@/lib/env';
import { ownedOrderForPost } from '@/lib/handler';

/** The traveler changes the occupation we filled in, on Review. Saved like any answer; back to that traveler. */
export async function POST(request: Request, { params }: { params: Promise<{ orderId: string }> }) {
  const { orderId } = await params;
  const back = `/apply/${orderId}/review`;
  const owned = await ownedOrderForPost(request, orderId, back);
  if (owned instanceof Response) return owned;
  const { actor, order, config } = owned;
  if (order.paidAt) return seeOther(`/apply/${orderId}/confirmation`);
  const form = await request.formData();
  const app = order.applications.find((a) => a.applicationId === form.get('applicationId'));
  const occupation = OCCUPATIONS.find((o) => o === form.get('occupation'));
  if (!app || !config.fields.some((f) => f.derived?.kind === 'occupationByAge')) return seeOther(back);
  // Anything else is the unchanged value an older draft already holds.
  if (occupation) {
    const saved = await attempt(() => saveAnswers(db(), actor, { applicationId: app.applicationId, expectedVersion: app.answersVersion, answers: { occupation } }));
    if (!saved.ok) return seeOther(`${back}?occupation=failed#review-${app.applicationId}`);
  }
  return seeOther(`${back}#review-${app.applicationId}`);
}
