import type { Metadata } from 'next';
import { POLICY, ageOn, zonedDate, type Answers } from '@evisa/core';
import { publicProjection } from '@evisa/countries';
import { attempt, getSpecialCategoryConsents, recordCollectionNoticeShown } from '@evisa/db';
import { Actions, Card, Heading, InlineStatus, LinkButton, Notice, PersonPick, Stack, Text } from '@evisa/ui';
import { loadAnswersAction, saveAnswersAction, scanPassportAction } from '@/actions/apply';
import { AccountBlock, ApplyShell, FinishFirstNotice, NoAccess, NoticeList } from '@/components/ApplyShell';
import { ErrorSummary } from '@/components/ErrorSummary';
import { FlushForm, FlushSubmit } from '@/components/FlushForm';
import { FormRenderer, type RendererSection } from '@/components/FormRenderer';
import { SpecialCategoryGate, SpecialCategoryRecorded } from '@/components/SpecialCategoryGate';
import { SubmitButton } from '@/components/SubmitButton';
import { countryOptions } from '@/lib/countryNames';
import { db } from '@/lib/data';
import { fieldId, fieldsLeft, hasAnyAnswer, validateFields } from '@/lib/issues';
import { collectionNotice, specialCategoryNotice } from '@/lib/legal';
import { applyContext } from '@/lib/order';
import { reuseGroups } from '@/lib/reuse';
import { groupFields } from '@/lib/sections';
import { formatDate, plural, t, todayInIsrael, travelerName, type MessageKey } from '@/messages';

export const metadata: Metadata = { robots: { index: false, follow: false }, title: t('meta.apply', { step: t('apply.step.travelers'), country: '', brand: POLICY.brand.name }) };
type Props = { params: Promise<{ orderId: string }>; searchParams: Promise<Record<string, string | undefined>> };
const SECTION_TITLE: Record<string, MessageKey> = { passport: 'form.section.passport', contact: 'form.section.contact', about: 'form.section.about' };
const MAX_TRAVELERS = 10;

export default async function TravelersPage({ params, searchParams }: Props) {
  const { orderId } = await params;
  const query = await searchParams;
  const ctx = await applyContext(orderId, 'travelers');
  if (!ctx) return <NoAccess />;
  const { order, config } = ctx;
  const base = `/apply/${order.orderId}`;
  const pub = publicProjection(config);
  const travelerFields = pub.fields.filter((f) => f.level === 'traveler');
  const today = todayInIsrael();
  const country = config.content.name.en;
  const adjective = config.content.adjective.en;
  const ruleCtx = (answers: Answers) => ({ today, answers, tripAnswers: order.tripAnswers, arrivalDate: order.arrivalDate ?? undefined, exitDate: order.exitDate ?? undefined });

  const rows = order.applications.map((a) => {
    const left = fieldsLeft(pub.fields, ruleCtx(a.answers));
    const dob = typeof a.answers.dateOfBirth === 'string' ? a.answers.dateOfBirth : null;
    return { app: a, name: travelerName(a.answers, a.position), left, started: hasAnyAnswer(a.answers), child: !!dob && !!order.arrivalDate && ageOn(dob, order.arrivalDate) < 18 };
  });
  const selected = rows.find((r) => r.app.applicationId === query.t) ?? rows.find((r) => r.left > 0) ?? rows[0]!;
  const nextIncomplete = rows.find((r) => r.app.applicationId !== selected.app.applicationId && r.left > 0);
  const removing = rows.find((r) => r.app.applicationId === query.remove && rows.length > 1);
  const max = Math.min(MAX_TRAVELERS, config.portal.maxGroup ?? MAX_TRAVELERS);

  // The notice is shown on every view of this step; that it was shown is recorded with its content hash.
  const notice = await collectionNotice().catch(() => null);
  if (notice) await attempt(() => recordCollectionNoticeShown(db(), ctx.actor, { orderId: order.orderId, contentHash: notice.contentHash })).catch(() => undefined);

  const sections: RendererSection[] = groupFields(travelerFields).map((s) =>
    s.id === 'country' ? { id: s.id, title: t('form.onlyFor', { country }), intro: t('form.onlyFor.intro', { adjective }), fields: s.fields } : { id: s.id, title: t(SECTION_TITLE[s.id]!), fields: s.fields },
  );
  const showErrors = query.errors === '1';
  const errors = showErrors ? validateFields(pub.fields, travelerFields, ruleCtx(selected.app.answers), { supportEmail: POLICY.brand.supportEmail }) : [];
  const scope = selected.app.applicationId;
  // Religion / health questions (Tal's decision A): hidden behind the notice and its box until this traveler's
  // consent is recorded. The server refuses to save them without it either way.
  const scNotice = await specialCategoryNotice(config).catch(() => null);
  const scKeys = travelerFields.filter((f) => f.specialCategory).map((f) => f.key);
  const scState = scNotice && scKeys.length ? await attempt(() => getSpecialCategoryConsents(db(), ctx.actor, { orderId: order.orderId })).catch(() => null) : null;
  const scConsent = scState?.ok ? (scState.value.travelers.find((x) => x.applicationId === scope)?.consent ?? null) : null;
  const scGated = !!scNotice && scKeys.length > 0 && !scConsent;
  const gate = !scNotice || scKeys.length === 0 ? undefined : scConsent
    ? { keys: scKeys, before: <SpecialCategoryRecorded applicationId={scope} date={formatDate(zonedDate(scConsent.acceptedAt, POLICY.workWeek.timeZone))} /> }
    : { keys: scKeys, node: <SpecialCategoryGate notice={scNotice} orderId={order.orderId} applicationId={scope} state={query.consent === 'required' || query.consent === 'failed' ? query.consent : null} /> };
  const passportPage = config.documents.find((d) => d.kind === 'passportPage');
  const isDate = (key: string) => travelerFields.find((f) => f.key === key)?.type === 'date';
  const isBool = (key: string) => travelerFields.find((f) => f.key === key)?.type === 'boolean';

  return (
    <ApplyShell
      step="travelers"
      orderId={order.orderId}
      done={ctx.steps}
      asideFirst
      asideLabel={t('travelers.list.label')}
      notice={<FinishFirstNotice show={query.notice === 'finish-first'} />}
      aside={
        <>
          <Card compact gap={2}>
            <Heading level={2} look={4}>
              {t('travelers.list.title')}
            </Heading>
            <ul className="dv-list-plain">
              {rows.map((r) => (
                <li key={r.app.applicationId}>
                  <PersonPick
                    href={`${base}/travelers?t=${r.app.applicationId}`}
                    name={r.name}
                    current={r.app.applicationId === scope}
                    meta={[r.child ? t('travelers.child') : null, r.left === 0 ? null : r.started ? plural('travelers.fieldsLeft', r.left) : t('travelers.notStarted')].filter(Boolean).join(' · ') || undefined}
                    end={r.left === 0 ? <InlineStatus tone="ok">{t('travelers.complete')}</InlineStatus> : undefined}
                  />
                  {rows.length > 1 ? (
                    <a className="dv-btn dv-btn--ghost dv-btn--sm dv-btn--tap" href={`${base}/travelers?t=${scope}&remove=${r.app.applicationId}#remove`} aria-label={t('travelers.remove.aria', { name: r.name })}>
                      {t('travelers.remove')}
                    </a>
                  ) : null}
                </li>
              ))}
            </ul>
            {rows.length < max ? (
              <FlushForm action={`${base}/travelers/add`}>
                <FlushSubmit variant="secondary" block>
                  {t('travelers.add')}
                </FlushSubmit>
              </FlushForm>
            ) : (
              <Text size="sm" muted>
                {t('travelers.max', { max })}
              </Text>
            )}
          </Card>
          <AccountBlock orderId={order.orderId} email={ctx.session.email} />
        </>
      }
    >
      {removing ? (
        <Card as="section" id="remove" aria-labelledby="remove-title">
          <Heading level={2} look={3} id="remove-title">
            {t('travelers.remove.title', { name: removing.name })}
          </Heading>
          <Text>{t('travelers.remove.body')}</Text>
          <form method="post" action={`${base}/travelers/remove`}>
            <input type="hidden" name="applicationId" value={removing.app.applicationId} />
            <Actions>
              <LinkButton href={`${base}/travelers?t=${scope}`} variant="secondary">
                {t('travelers.remove.keep')}
              </LinkButton>
              <SubmitButton variant="danger">{t('travelers.remove.confirm')}</SubmitButton>
            </Actions>
          </form>
        </Card>
      ) : null}
      {query.removed === '1' ? <p role="status">{t('travelers.removed.generic')}</p> : null}
      {query.notice === 'remove-refused' ? (
        <Notice tone="danger" role="alert">
          {t('travelers.remove.refused')}
        </Notice>
      ) : null}
      <Stack gap={2}>
        <Heading level={1}>{t('travelers.title')}</Heading>
        <Text measure>{t('travelers.lead')}</Text>
      </Stack>
      {notice ? (
        <NoticeList
          tone="info"
          title={notice.title}
          items={[notice.items.purpose, notice.items.recipients, notice.items.required, notice.items.saving, notice.items.accessAndCorrection, notice.items.controller].filter(Boolean)}
          footer={
            <>
              <p>
                <a href="/legal/privacy">{t('travelers.notice.link')}</a>
              </p>
              {notice.draft ? <p className="dv-text-xs dv-muted">{notice.items.draftNotice || notice.banner}</p> : null}
            </>
          }
        />
      ) : (
        <NoticeList
          tone="info"
          title={t('travelers.notice.title')}
          items={[
            t('travelers.notice.purpose', { country, product: ctx.product.name.en }),
            t('travelers.notice.recipients', { adjective }),
            t('travelers.notice.required'),
            t('travelers.notice.retention', { days: POLICY.retention.afterTripEndDays }),
            t('travelers.notice.rights', { supportEmail: POLICY.brand.supportEmail }),
          ]}
          footer={
            <p>
              <a href="/legal/privacy">{t('travelers.notice.link')}</a>
            </p>
          }
        />
      )}
      <ErrorSummary
        items={errors.map((e) =>
          scGated && scKeys.includes(e.key)
            ? { targetId: `sc-${scope}-agree`, label: e.label, message: t('sc.consent.summary') }
            : { targetId: `${fieldId(scope, e.key)}${isDate(e.key) ? '-day' : isBool(e.key) ? '-true' : ''}`, label: e.label, message: e.message },
        )}
      />
      {/* The card holds the fieldset (as in the design): a card that is itself the fieldset loses its padding to
          dv-fieldset and draws its legend outside the box. */}
      <Card>
        <fieldset className="dv-fieldset">
        <legend className="dv-legend">{t('travelers.legend', { name: selected.name })}</legend>
        <FormRenderer
          key={scope}
          scope={scope}
          sections={sections}
          allFields={pub.fields}
          initialAnswers={selected.app.answers}
          initialVersion={selected.app.answersVersion}
          tripAnswers={order.tripAnswers}
          arrivalDate={order.arrivalDate}
          exitDate={order.exitDate}
          today={today}
          countryOptions={countryOptions()}
          headingLevel={2}
          showAllErrors={showErrors}
          save={saveAnswersAction.bind(null, order.orderId, scope)}
          reload={loadAnswersAction.bind(null, order.orderId, scope)}
          passport={{ timing: config.timing, country }}
          scanPassport={scanPassportAction.bind(null, order.orderId, scope)}
          scanPassportPage={passportPage ? { action: `${base}/documents/upload`, applicationId: scope, accept: passportPage.accept, maxBytes: passportPage.maxBytes } : undefined}
          firstTraveler={selected.app.isLead}
          supportEmail={POLICY.brand.supportEmail}
          gate={gate}
          reuse={reuseGroups(pub.fields, rows.filter((r) => r !== selected).map((r) => ({ name: r.name, answers: r.app.answers })), ruleCtx)}
        />
        </fieldset>
      </Card>
      <FlushForm action={`${base}/travelers/continue?t=${scope}`}>
        <Actions stack>
          <LinkButton href={`${base}/trip`} variant="secondary">
            {t('apply.back')}
          </LinkButton>
          <FlushSubmit>{nextIncomplete ? t('travelers.next', { name: nextIncomplete.name }) : t('apply.continue')}</FlushSubmit>
        </Actions>
      </FlushForm>
    </ApplyShell>
  );
}
