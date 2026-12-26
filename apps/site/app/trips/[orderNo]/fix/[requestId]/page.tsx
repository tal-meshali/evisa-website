import type { Metadata } from 'next';
import { POLICY } from '@evisa/core';
import { publicProjection } from '@evisa/countries';
import { attempt, listMyInfoRequests } from '@evisa/db';
import { Actions, Card, GridAuto, Heading, InlineStatus, LinkButton, Main, Narrow, Notice, Stack, Text } from '@evisa/ui';
import { loadFixAnswersAction, saveAnswersAction } from '@/actions/apply';
import { NoAccess } from '@/components/ApplyShell';
import { DocumentTile } from '@/components/DocumentTile';
import { ErrorSummary } from '@/components/ErrorSummary';
import { FlushForm, FlushSubmit } from '@/components/FlushForm';
import { FormRenderer, type RendererSection } from '@/components/FormRenderer';
import { SaveStatus } from '@/components/SaveStatus';
import { countryOptions } from '@/lib/countryNames';
import { db } from '@/lib/data';
import { fixAnswers } from '@/lib/fixAnswers';
import { fieldId } from '@/lib/issues';
import { isUuid, loadMyOrder } from '@/lib/order';
import { groupFields, sectionTitle } from '@/lib/sections';
import { requireSession } from '@/lib/session';
import { knownText } from '@/lib/knownText';
import { getMessages } from '@/messages/server';
import { todayInIsrael, type MessageKey } from '@/messages';

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getMessages();
  return { robots: { index: false, follow: false }, title: t('meta.fix', { brand: POLICY.brand.name }) };
}
type Props = { params: Promise<{ orderNo: string; requestId: string }>; searchParams: Promise<Record<string, string | undefined>> };
const UPLOAD_ERRORS: Record<string, MessageKey> = { refused: 'upload.server.fallback', failed: 'upload.failed', type: 'upload.server.fallback', size: 'upload.server.fallback' };

/**
 * Fix flow (DESIGN 2.16): the traveler replaces exactly what the agent asked for, then sends it back. Saving a
 * requested field or uploading a requested document marks its item replaced on the server; "Send to our team"
 * calls resolveInfo, which refuses while an item is open. The agent's message is shown as plain text.
 */
export default async function FixPage({ params, searchParams }: Props) {
  const m = await getMessages();
  const { loc, t, travelerName } = m;
  const { orderNo, requestId } = await params;
  const query = await searchParams;
  const session = await requireSession(`/trips/${orderNo}/fix/${requestId}`);
  if (!isUuid(requestId)) return <NoAccess />;
  const loaded = await loadMyOrder(session.actor, { publicNo: orderNo });
  if (!loaded) return <NoAccess />;
  const { order, config } = loaded;
  const requests = await attempt(() => listMyInfoRequests(db(), session.actor, { orderId: order.orderId }));
  const request = requests.ok ? requests.value.find((r) => r.infoRequestId === requestId) : undefined;
  const product = config.products.find((p) => p.code === order.productCode) ?? config.products[0]!;
  const country = loc(config.content.name);
  const base = `/trips/${order.publicNo}/fix/${requestId}`;

  if (!request) {
    // Already resolved, or never this order's request: the same calm answer, with the way back.
    return (
      <Main id="main" topLarge>
        <Narrow className="dv-screen dv-stack dv-gap-4">
          <Heading level={1}>{t('fix.title')}</Heading>
          <Notice tone="success" role="status">
            {t('fix.resolved')}
          </Notice>
          <div>
            <LinkButton href={`/trips#${order.publicNo}`} variant="secondary">
              {t('fix.back')}
            </LinkButton>
          </div>
        </Narrow>
      </Main>
    );
  }

  const app = order.applications.find((a) => a.applicationId === request.applicationId);
  if (!app) return <NoAccess />;
  const name = travelerName(app.answers, app.position);
  const pub = publicProjection(config);
  const fieldItems = request.items.filter((i) => i.type === 'field');
  const docItems = request.items.filter((i) => i.type === 'document');
  const requestedFields = pub.fields.filter((f) => f.level === 'traveler' && fieldItems.some((i) => i.key === f.key));
  // Review S3: only the requested answers (and what their rules read) reach the browser; see lib/fixAnswers.ts.
  const visibleAnswers = fixAnswers(app.answers, requestedFields);
  const sections: RendererSection[] = groupFields(requestedFields).map((s) => ({ id: s.id, title: t(sectionTitle(s)), fields: s.fields }));
  const open = request.items.filter((i) => !i.replaced);
  const showOpen = query.errors === '1' && open.length > 0;
  const today = todayInIsrael();
  const tileId = (kind: string) => `doc-${app.applicationId}-${kind}`;
  // Each open item in the error summary links to its control, as on the apply steps (DESIGN 7.4).
  const openTarget = (i: (typeof open)[number]) => {
    if (i.type === 'document') return tileId(i.key);
    const type = requestedFields.find((f) => f.key === i.key)?.type;
    return `${fieldId(app.applicationId, i.key)}${type === 'date' ? '-day' : type === 'boolean' ? '-true' : ''}`;
  };

  return (
    <Main id="main" topLarge>
      <Narrow className="dv-screen dv-stack dv-gap-5">
        <nav aria-label={t('fix.back')}>
          <a href={`/trips#${order.publicNo}`}>{t('fix.back')}</a>
        </nav>
        <Stack gap={2}>
          <Heading level={1}>{t('fix.title')}</Heading>
          <Text muted>{t('fix.order', { country, product: loc(product.name), orderNo: order.publicNo })}</Text>
        </Stack>
        {showOpen ? <ErrorSummary items={[]} plainItems={open.map((i) => ({ text: t('fix.item.open', { name, item: knownText(m, i.label).toLowerCase() }), targetId: openTarget(i) }))} /> : null}
        {query.e === 'unavailable' ? (
          <Notice tone="danger" role="alert">
            {t('fix.unavailable')}
          </Notice>
        ) : null}
        {query.upload ? (
          <Notice tone="danger" role="alert">
            {t(UPLOAD_ERRORS[query.upload] ?? 'upload.server.fallback')}
          </Notice>
        ) : null}
        {request.message ? (
          <Card as="section" compact aria-labelledby="fix-message">
            <Heading level={2} look={4} id="fix-message">
              {t('fix.message.title')}
            </Heading>
            {/* Plain text only: React escapes it, and the class keeps the agent's line breaks. */}
            <p className="site-preline" dir="auto">{knownText(m, request.message)}</p>
          </Card>
        ) : null}
        <Stack as="section" gap={3} aria-labelledby="fix-traveler">
          <Heading level={2} look={3} id="fix-traveler">
            {name}
          </Heading>
          <ul className="dv-list-plain dv-stack dv-gap-2">
            {request.items.map((i) => (
              <li key={`${i.type}-${i.key}`} className="dv-row-between">
                <span>{knownText(m, i.label)}</span>
                {i.replaced ? <InlineStatus tone="ok">{t('fix.item.done')}</InlineStatus> : null}
              </li>
            ))}
          </ul>
          {requestedFields.length > 0 ? (
            <Card>
              <fieldset className="dv-fieldset">
              <legend className="dv-legend">{t('travelers.legend', { name })}</legend>
              <FormRenderer
                scope={app.applicationId}
                sections={sections}
                allFields={pub.fields}
                initialAnswers={visibleAnswers}
                initialVersion={app.answersVersion}
                tripAnswers={order.tripAnswers}
                arrivalDate={order.arrivalDate}
                exitDate={order.exitDate}
                today={today}
                countryOptions={countryOptions(m.locale)}
                headingLevel={3}
                save={saveAnswersAction.bind(null, order.orderId, app.applicationId)}
                reload={loadFixAnswersAction.bind(null, order.publicNo, requestId)}
                passport={{ timing: config.timing, country }}
                supportEmail={POLICY.brand.supportEmail}
              />
              </fieldset>
            </Card>
          ) : null}
          {docItems.length > 0 ? (
            <GridAuto>
              {docItems.map((item) => {
                const spec = config.documents.find((d) => d.kind === item.key);
                if (!spec) return null;
                return (
                  <DocumentTile
                    key={`${spec.kind}-${item.replaced}`}
                    id={tileId(spec.kind)}
                    action={`${base}/upload`}
                    applicationId={app.applicationId}
                    kind={spec.kind}
                    title={loc(spec.label)}
                    hint={loc(spec.hint)}
                    accept={spec.accept}
                    maxBytes={spec.maxBytes}
                    sentToGovernment={spec.sentToGovernment}
                    photo={spec.photo ? { widthPx: spec.photo.widthPx, heightPx: spec.photo.heightPx } : undefined}
                    uploaded={item.replaced}
                    requested={!item.replaced}
                    travelerName={name}
                  />
                );
              })}
            </GridAuto>
          ) : null}
        </Stack>
        {requestedFields.length > 0 ? <SaveStatus signInHref={`/sign-in?next=${encodeURIComponent(base)}`} /> : null}
        <Text size="sm" muted>
          {t('fix.disagree', { supportEmail: POLICY.brand.supportEmail })}
        </Text>
        <FlushForm action={`${base}/send`}>
          <Actions stack>
            <LinkButton href={`/trips#${order.publicNo}`} variant="secondary">
              {t('fix.back')}
            </LinkButton>
            <FlushSubmit>{t('fix.send')}</FlushSubmit>
          </Actions>
        </FlushForm>
      </Narrow>
    </Main>
  );
}
