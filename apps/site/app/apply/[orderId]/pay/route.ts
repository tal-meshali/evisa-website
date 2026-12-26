import { attempt, confirmDetails, getOrderCompleteness, recordConsents, setTravelerLocale, startPayment } from '@evisa/db';
import { db } from '@/lib/data';
import { absoluteUrl, seeOther } from '@/lib/env';
import { fxRates } from '@/lib/fx';
import { gateway } from '@/lib/gateway';
import { ownedOrderForPost } from '@/lib/handler';
import { asLocale } from '@/i18n/locale';
import { messagesFor } from '@/messages';
import { getMessages } from '@/messages/server';

/**
 * Pay (DESIGN 2.12): details confirmed (Tal's decision 1), consents, frozen price, charge at the gateway, 303 to its page. Money and status come
 * from the service layer only; the one form value used for money is the total the page showed, and the
 * service refuses when it differs from the price it freezes. No card data ever reaches this site.
 */
export async function POST(request: Request, { params }: { params: Promise<{ orderId: string }> }) {
  const m = await getMessages();
  const { t, loc } = m;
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
  // One box accepts every declaration and confirms every detail (Tal, 2026-12-26), for the details revision and the
  // declaration versions the page showed. Each is still recorded on its own below.
  if (form.get('acceptTerms') !== 'on') return seeOther(`${review}?e=terms-missing`);
  // The language the accepted statements were shown in, which may differ from the one another tab switched to since.
  const shown = messagesFor(asLocale(form.get('lang')) ?? m.locale);
  const revision = Number(form.get('detailsRevision'));
  const confirmed = await attempt(() => confirmDetails(db(), actor, { orderId, revision: Number.isSafeInteger(revision) ? revision : -1, text: shown.t('review.details.confirm'), locale: shown.locale }));
  if (!confirmed.ok) {
    if (confirmed.code === 'order_paid') return seeOther(`${base}/confirmation`);
    return seeOther(`${review}?e=details-changed`);
  }
  const consents = config.declarations.map((d) => ({ key: d.key, version: Number(form.get(`declv.${d.key}`)), locale: shown.locale }));
  const recorded = await attempt(() => recordConsents(db(), actor, { orderId, consents }));
  if (!recorded.ok || recorded.value.missing.length > 0) return seeOther(`${review}?e=decl`);

  const fx = fxRates();
  const shownTotal = Number(form.get('shownTotalMinor'));
  const started = await attempt(() => startPayment(db(), actor, { orderId, fx, expectedTotalMinor: Number.isSafeInteger(shownTotal) ? shownTotal : -1, requireDetailsConfirmed: true }));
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
  const names = { country: loc(config.content.name), product: loc((config.products.find((p) => p.code === order.productCode) ?? config.products[0]!).name) };
  // The emails about this order follow the language it was paid in. Payment does not wait on it.
  const kept = await attempt(() => setTravelerLocale(db(), actor, { orderId, locale: m.locale }));
  if (!kept.ok) console.error('order language not saved', kept.code);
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
      locale: m.locale,
    });
    return seeOther(charge.redirectUrl);
  } catch (error) {
    console.error('charge not created', error instanceof Error ? error.name : 'error');
    return seeOther(`${review}?e=gateway`);
  }
}
