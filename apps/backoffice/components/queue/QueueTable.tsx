import Link from 'next/link';
import type { ReactNode } from 'react';
import { Badge, Due, StatusBadge, Table, TableEmpty, TableMuted, Td, Th, THead, Tr } from '@evisa/ui';
import type { DeadlineView } from '@/lib/deadline';
import type { QueueGroupView } from '@/lib/queue-view';
import { t } from '@/messages/en';
import { UrgentTrackBadge } from '../UrgentTrackBadge';

/** The deadline cell (DESIGN.md 4.5). Overdue and today carry an icon and words, never colour alone. */
export function DeadlineCell({ view }: { view: DeadlineView }) {
  return (
    <>
      <Due urgency={view.urgency}>{view.text}</Due>
      {view.sub ? (
        view.sub.urgency === 'later' ? <span className="bo-due-sub">{view.sub.text}</span> : <span className="bo-due-sub"><Due urgency={view.sub.urgency}>{view.sub.text}</Due></span>
      ) : null}
    </>
  );
}

const statusLabels = {
  draft: t('status.draft'), paid: t('status.paid'), needs_fixes: t('status.needs_fixes'), filing: t('status.filing'),
  submitted: t('status.submitted'), in_process: t('status.in_process'), approved: t('status.approved'), rejected: t('status.rejected'),
};
export const BoStatusBadge = ({ status }: { status: keyof typeof statusLabels }) => <StatusBadge status={status} labels={statusLabels} />;

export interface QueueTableProps {
  groups: QueueGroupView[];
  empty: ReactNode;
  sortHref: string;
  sort: 'ascending' | 'descending' | 'none';
  /** Renders the "Assign to me" control for an unassigned order. */
  renderAssign: (group: QueueGroupView) => ReactNode;
}

/**
 * One row per application; the rows of one order are one <tbody> with shared cells spanning the group (D8).
 * No passport number, date of birth or email is in any cell or attribute.
 */
export function QueueTable({ groups, empty, sortHref, sort, renderAssign }: QueueTableProps) {
  return (
    <Table label={t('queue.table.label')}>
      <THead>
        <Tr>
          <Th>{t('queue.col.applicant')}</Th>
          <Th>{t('queue.col.status')}</Th>
          <Th>{t('queue.col.country')}</Th>
          <Th>{t('queue.col.arrival')}</Th>
          <Th sort={sort} sortHref={sortHref} linkAs={Link}>{t('queue.col.fileBy')}</Th>
          <Th>{t('queue.col.agent')}</Th>
          <Th>{t('queue.col.order')}</Th>
        </Tr>
      </THead>
      {groups.length === 0 ? <TableEmpty colSpan={7}>{empty}</TableEmpty> : null}
      {groups.map((g) => (
        <tbody key={g.orderId} className="bo-queue__group" data-order={g.orderNo}>
          {g.rows.map((r, i) => (
            <Tr key={r.applicationId}>
              <th scope="row">
                <Link href={r.href} data-queue-row>{r.name}</Link>
                {r.lead ? <> <TableMuted>{t('queue.lead')}</TableMuted></> : null}
              </th>
              <Td>
                <BoStatusBadge status={r.status} />
                {r.task ? <> <Badge tone="needs-info" icon={r.task.kind === 'attention' ? 'alert' : 'clock'} data-task={r.task.kind}>{r.task.label}</Badge></> : null}
                {r.failedChecks ? <> <TableMuted>{r.failedChecks}</TableMuted></> : null}
              </Td>
              {i === 0 ? (
                <>
                  <Td rowSpan={g.rows.length} className="bo-queue__shared">
                    {g.country}
                    {g.unit ? <span className="bo-due-sub">{g.unit}</span> : null}
                    {g.urgentTrack ? <span className="bo-due-sub"><UrgentTrackBadge stated={g.governmentProcessing} /></span> : null}
                  </Td>
                  <Td rowSpan={g.rows.length} className="bo-queue__shared">{g.arrival}</Td>
                  <Td rowSpan={g.rows.length} className="bo-queue__shared"><DeadlineCell view={g.deadline} /></Td>
                  <Td rowSpan={g.rows.length} className="bo-queue__shared">{g.agentName ?? renderAssign(g)}</Td>
                  <Td rowSpan={g.rows.length} className="bo-queue__shared">
                    <Link href={`/orders/${g.orderNo}`} className="dv-data">{g.orderNo}</Link>
                    {g.shownOf ? <span className="bo-due-sub">{g.shownOf}</span> : null}
                  </Td>
                </>
              ) : null}
            </Tr>
          ))}
        </tbody>
      ))}
    </Table>
  );
}
