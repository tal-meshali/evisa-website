import type { Metadata } from 'next';
import { POLICY } from '@evisa/core';
import { Actions, GridAuto, Heading, LinkButton, Notice, Stack, Text } from '@evisa/ui';
import { AccountBlock, ApplyShell, FinishFirstNotice, NoAccess, SummaryCard } from '@/components/ApplyShell';
import { DocumentTile } from '@/components/DocumentTile';
import { ErrorSummary } from '@/components/ErrorSummary';
import { FlushForm, FlushSubmit } from '@/components/FlushForm';
import { LEGAL_LINKS, Rich } from '@/components/Rich';
import { applyContext, orderDocuments } from '@/lib/order';
import { getMessages } from '@/messages/server';
import { type MessageKey } from '@/messages';

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getMessages();
  return { robots: { index: false, follow: false }, title: t('meta.apply', { step: t('apply.step.documents'), country: '', brand: POLICY.brand.name }) };
}
type Props = { params: Promise<{ orderId: string }>; searchParams: Promise<Record<string, string | undefined>> };
const UPLOAD_ERRORS: Record<string, MessageKey> = { refused: 'upload.server.fallback', failed: 'upload.failed' };

export default async function DocumentsPage({ params, searchParams }: Props) {
  const { loc, formatList, t, travelerName } = await getMessages();
  const { orderId } = await params;
  const query = await searchParams;
  const ctx = await applyContext(orderId, 'documents');
  if (!ctx) return <NoAccess />;
  const { order, config, product } = ctx;
  const base = `/apply/${order.orderId}`;
  const country = loc(config.content.name);
  const documents = await orderDocuments(ctx.actor, order.orderId);
  const specs = config.documents;
  const gov = specs.filter((d) => d.sentToGovernment);
  const checkOnly = specs.filter((d) => !d.sentToGovernment);
  const list = formatList(gov.map((d) => loc(d.label).toLowerCase()));
  const lead = specs.length === 0 ? t('docs.none', { country }) : gov.length === 0 ? t('docs.lead.checkOnly', { country }) : checkOnly.length === 0 ? t('docs.lead.gov', { country, list }) : t('docs.lead.mixed', { country, list });
  const tileId = (applicationId: string, kind: string) => `doc-${applicationId}-${kind}`;
  const has = (applicationId: string, kind: string) => !!documents?.some((d) => d.applicationId === applicationId && d.kind === kind);
  const missing = query.errors === '1' ? order.applications.flatMap((a) => specs.filter((d) => d.required && !has(a.applicationId, d.kind)).map((d) => ({ app: a, spec: d }))) : [];

  return (
    <ApplyShell
      step="documents"
      orderId={order.orderId}
      done={ctx.steps}
      asideLabel={t('apply.summary.label')}
      notice={<FinishFirstNotice show={query.notice === 'finish-first'} />}
      aside={
        <>
          <SummaryCard summary={{ country, product: loc(product.name), entries: product.entries, arrivalDate: order.arrivalDate, travelers: order.applications.length, fees: ctx.fees }} />
          <AccountBlock orderId={order.orderId} email={ctx.session.email} />
        </>
      }
    >
      <Stack gap={2}>
        <Heading level={1}>{t('docs.title', { country })}</Heading>
        <Text measure>{lead}</Text>
      </Stack>
      <ErrorSummary
        items={missing.map((m) => ({
          targetId: `${tileId(m.app.applicationId, m.spec.kind)}-file`,
          label: travelerName(m.app.answers, m.app.position),
          message: t('docs.missing', { name: travelerName(m.app.answers, m.app.position), document: loc(m.spec.label).toLowerCase() }).replace(/^[^:]*:\s*/, ''),
        }))}
      />
      {query.upload ? (
        <Notice tone="danger" role="alert">
          {t(UPLOAD_ERRORS[query.upload] ?? 'upload.server.fallback')}
        </Notice>
      ) : null}
      <Notice tone="neutral" icon="lock">
        <Rich k="docs.storage" params={{ days: POLICY.retention.afterTripEndDays }} tags={LEGAL_LINKS} />
      </Notice>
      {documents === null ? (
        <Notice tone="danger" role="alert">
          {t('docs.unavailable')}
        </Notice>
      ) : (
        order.applications.map((a) => {
          const name = travelerName(a.answers, a.position);
          return (
            <Stack as="section" gap={3} key={a.applicationId} aria-labelledby={`docs-${a.applicationId}`}>
              <Heading level={2} look={3} id={`docs-${a.applicationId}`}>
                {name}
              </Heading>
              <GridAuto>
                {specs.map((d) => (
                  <DocumentTile
                    key={`${d.kind}-${has(a.applicationId, d.kind)}`}
                    id={tileId(a.applicationId, d.kind)}
                    action={`${base}/documents/upload`}
                    applicationId={a.applicationId}
                    kind={d.kind}
                    title={d.required ? loc(d.label) : t('form.optional', { label: loc(d.label) })}
                    hint={loc(d.hint)}
                    accept={d.accept}
                    maxBytes={d.maxBytes}
                    sentToGovernment={d.sentToGovernment}
                    photo={d.photo ? { widthPx: d.photo.widthPx, heightPx: d.photo.heightPx } : undefined}
                    uploaded={has(a.applicationId, d.kind)}
                    travelerName={name}
                  />
                ))}
              </GridAuto>
            </Stack>
          );
        })
      )}
      <FlushForm action={`${base}/documents/continue`}>
        <Actions stack>
          <LinkButton href={`${base}/travelers`} variant="secondary">
            {t('apply.back')}
          </LinkButton>
          <FlushSubmit>{t('apply.continue')}</FlushSubmit>
        </Actions>
      </FlushForm>
    </ApplyShell>
  );
}
