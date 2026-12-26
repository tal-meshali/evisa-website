import type { ReactNode } from 'react';
import { Backdrop, Card, Heading, Icon, Main, Notice, Split, SplitAside, SplitMain, Stepper, Text } from '@evisa/ui';
import { sendResumeLinkAction } from '@/actions/apply';
import type { FeeView } from '@/lib/fees';
import { APPLY_STEPS, type ApplyStep } from '@/lib/order';
import { useMessages } from '#use-messages';
import { type MessageKey } from '@/messages';
import { Fees } from './Fees';
import { FlushForm, FlushSubmit } from './FlushForm';
import { ResumeLinkButton, SaveStatus } from './SaveStatus';

const STEP_LABEL: Record<ApplyStep, MessageKey> = { trip: 'apply.step.trip', travelers: 'apply.step.travelers', documents: 'apply.step.documents', review: 'apply.step.review' };

export interface ShellSummary {
  country: string;
  product: string;
  entries: 'single' | 'double' | 'multiple';
  arrivalDate: string | null;
  travelers: number;
  fees: FeeView | null;
}

export function SummaryCard({ summary }: { summary: ShellSummary }) {
  const { t, formatDate, travelersCount } = useMessages();
  const entries = t(`product.entries.${summary.entries}`);
  return (
    <Card gap={3}>
      <Heading level={2} look={3}>
        {t('country.title', { country: summary.country, product: summary.product })}
      </Heading>
      <Text size="sm" muted>
        {summary.arrivalDate
          ? t('apply.summary.line', { entries, arrival: formatDate(summary.arrivalDate), travelers: travelersCount(summary.travelers) })
          : t('apply.summary.line.noDate', { entries, travelers: travelersCount(summary.travelers) })}
      </Text>
      {summary.fees ? <Fees view={summary.fees} /> : <Text muted>{t('fees.unavailable')}</Text>}
    </Card>
  );
}

/** Saved line, "Email me a link", signed-in line with Sign out. */
export function AccountBlock({ orderId, email }: { orderId: string; email: string }) {
  const { t } = useMessages();
  return (
    <div className="dv-stack dv-gap-3">
      <SaveStatus email={email} signInHref={`/sign-in?next=${encodeURIComponent(`/apply/${orderId}/trip`)}`} />
      <ResumeLinkButton email={email} send={sendResumeLinkAction.bind(null, orderId)} />
      <FlushForm action="/sign-out" className="dv-stack dv-gap-1">
        <Text size="sm" muted as="span">
          {t('trips.signedInAs', { email })}
        </Text>
        <div>
          <FlushSubmit variant="ghost" size="sm" tap className="site-ghost-flush">
            {t('signout')}
          </FlushSubmit>
        </div>
      </FlushForm>
    </div>
  );
}

export function ApplyShell(props: {
  step: ApplyStep;
  /** Order id, or null on /apply/new (no order yet: no links, nothing saved). */
  orderId: string | null;
  done?: Record<ApplyStep, boolean>;
  notice?: ReactNode;
  /** The aside. On Travelers it comes first in the DOM. */
  aside: ReactNode;
  asideLabel: string;
  asideFirst?: boolean;
  children: ReactNode;
}) {
  const { t, plain } = useMessages();
  const current = APPLY_STEPS.indexOf(props.step);
  const steps = APPLY_STEPS.map((key, index) => ({
    key,
    label: t(STEP_LABEL[key]),
    href: props.orderId && index !== current && (index < current || props.done?.[key]) && APPLY_STEPS.slice(0, index).every((s) => props.done?.[s] ?? index < current) ? `/apply/${props.orderId}/${key}` : undefined,
  }));
  const aside = (
    <SplitAside aria-label={props.asideLabel} first={props.asideFirst}>
      {props.aside}
    </SplitAside>
  );
  return (
    <Backdrop>
      <Main id="main">
        <Stepper steps={steps} current={current} page label={t('apply.stepper.label')} stepOfLabel={(n) => plain('apply.stepper.compact', { n })} />
        <Split>
          {props.asideFirst ? aside : null}
          <SplitMain gap={6}>
            {props.notice}
            {props.children}
          </SplitMain>
          {props.asideFirst ? null : aside}
        </Split>
      </Main>
    </Backdrop>
  );
}

export function FinishFirstNotice({ show }: { show: boolean }) {
  const { t } = useMessages();
  return show ? (
    <Notice tone="warning" role="status">
      {t('apply.finishFirst')}
    </Notice>
  ) : null;
}

/** The "cannot open" state: the same for "not yours" and "does not exist" (DESIGN 1.4). */
export function NoAccess() {
  const { t } = useMessages();
  return (
    <Main id="main" topLarge>
      <div className="dv-narrow dv-stack dv-gap-4">
        <Heading level={1}>{t('apply.noAccess.title')}</Heading>
        <Text size="lead">{t('apply.noAccess.body')}</Text>
        <form method="post" action="/sign-out">
          <button type="submit" className="dv-btn dv-btn--secondary">
            <Icon name="person" />
            {t('apply.noAccess.signin')}
          </button>
        </form>
      </div>
    </Main>
  );
}

export function NoticeList({ tone, title, items, footer }: { tone: 'info' | 'warning'; title: string; items: string[]; footer?: ReactNode }) {
  return (
    <div className={tone === 'info' ? 'dv-notice dv-notice--info' : 'dv-notice dv-notice--action'}>
      <Icon name={tone === 'info' ? 'info' : 'alert'} />
      <div className="dv-notice__body">
        <p className="dv-notice__title">{title}</p>
        <ul className="site-notice-list">
          {items.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
        {footer}
      </div>
    </div>
  );
}
