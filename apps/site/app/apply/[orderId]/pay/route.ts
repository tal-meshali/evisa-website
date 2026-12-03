import { attempt, confirmDetails, getOrderCompleteness, recordConsents, startPayment } from '@evisa/db';
import { db } from '@/lib/data';
import { absoluteUrl, seeOther } from '@/lib/env';
import { fxRates } from '@/lib/fx';
import { gateway } from '@/lib/gateway';
import { ownedOrderForPost } from '@/lib/handler';
import { t } from '@/messages';

/**
 * Pay (DESIGN 2.12): details confirmed (Tal's decision 1), consents, frozen price, charge at the gateway, 303 to its page. Money and status come
 * from the service layer only; the one form value used for money is the total the page showed, and the
 * service refuses when it differs from the price it freezes. No card data ever reaches this site.
 */
export async function POST(request: Request, { params }: { params: Promise<{ orderId: string }> }) {
  const { orderId } = await params;
  const base = `/apply/${orderId}`;
  const review = `${base}/review`;
  const owned = await ownedOrderForPost(request, orderId, review);
  if (owned instanceof Response) return owned;
  const { actor, order, config } = owned;
  if (order.paidAt) return seeOther(`${base}/confirmation`);

  const completeness = await getOrderCompleteness(db(), actor, { orderId });
  // Payment opens only inside the apply window; too early or too late goes back to review, which says why.
  if (completeness.trip.applyWindow !== 'open') return seeOther(review);

  const form = await request.formData();
  if (!config.declarations.every((d) => form.get(`decl.${d.key}`) === 'on')) return seeOther(`${review}?e=decl-missing`);
  // Tal's decision 1: every detail confirmed, for the details revision the page showed (re-confirmed after a change).
  if (form.get('detailsAccurate') !== 'on') return seeOther(`${review}?e=details-missing`);
  const revision = Number(form.get('detailsRevision'));
  const confirmed = await attempt(() => confirmDetails(db(), actor, { orderId, revision: Number.isSafeInteger(revision) ? revision : -1, text: t('review.details.confirm'), locale: 'en' }));
  if (!confirmed.ok) {
    if (confirmed.code === 'order_paid') return seeOther(`${base}/confirmation`);
    return seeOther(`${review}?e=details-changed`);
  }
  const consents = config.declarations.map((d) => ({ key: d.key, version: Number(form.get(`declv.${d.key}`)), locale: 'en' as const }));
  const recorded = await attempt(() => recordConsents(db(), actor, { orderId, consents }));
  if (!recorded.ok || recorded.value.missing.length > 0) return seeOther(`${review}?e=decl`);

  const fx = fxRates();
  const shown = Number(form.get('shownTotalMinor'));
  const started = await attempt(() => startPayment(db(), actor, { orderId, fx, expectedTotalMinor: Number.isSafeInteger(shown) ? shown : -1, requireDetailsConfirmed: true }));
  if (!started.ok) {
    if (started.code === 'price_changed') return seeOther(`${review}?e=total`);
    if (started.code === 'consents_missing') return seeOther(`${review}?e=decl`);
    if (started.code === 'details_not_confirmed') return seeOther(`${review}?e=details-changed`);
    if (started.code === 'order_paid') return seeOther(`${base}/confirmation`);
    if (started.code === 'order_incomplete') return seeOther(`${review}?notice=finish-first`);
    return seeOther(started.code === 'country_not_live' ? review : `${review}?e=gateway`);
  }

  const gw = gateway();
  if (!gw) return seeOther(`${review}?e=gateway`);
  const { orderPublicNo, payerEmail, price } = started.value;
  const names = { country: config.content.name.en, product: (config.products.find((p) => p.code === order.productCode) ?? config.products[0]!).name.en };
  try {
    const charge = await gw.createCharge({
      orderPublicNo,
      currency: 'ILS',
      payerEmail,
      lines: price.lines.map((line) => {
        const rate = line.kind === 'government_fee' && line.original.currency !== 'ILS' && line.original.amountMinor > 0 ? price.fx.find((r) => r.from === line.original.currency) : undefined;
        return {
          kind: line.kind,
          travelerRef: line.travelerRef,
          amountMinor: line.amountMinor,
          description: t(line.kind === 'government_fee' ? 'pay.line.gov' : 'pay.line.service', names),
          ...(rate ? { original: { amountMinor: line.original.amountMinor, currency: line.original.currency, fxRate: rate.rate, fxSource: rate.source, fxDate: rate.asOf } } : {}),
        };
      }),
      successUrl: absoluteUrl(`${base}/pay/return`),
      cancelUrl: absoluteUrl(`${base}/pay/return?back=1`),
      webhookUrl: absoluteUrl('/api/payments/webhook'),
      locale: 'en',
    });
    return seeOther(charge.redirectUrl);
  } catch (error) {
    console.error('charge not created', error instanceof Error ? error.name : 'error');
    return seeOther(`${review}?e=gateway`);
  }
}
