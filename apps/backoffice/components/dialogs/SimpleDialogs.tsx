/**
 * Dialogs that are a state of the address bar (`?dialog=`), composed on the server. Each one closes back to
 * the same page without the parameter. Inputs are never in the URL.
 */
import { DialogBody, DialogFooter, DialogHeader, KeyValueList, Notice } from '@evisa/ui';
import { assignAction, markReadyAction, markSubmittedAction, overrideAction, reportFormAction } from '@/app/(app)/orders/actions';
import { checkText, formatAnswer } from '@/lib/detail-view';
import { kindLabel, placeFields, type DetailCtx } from '@/lib/detail-context';
import { formatInstant } from '@/lib/format';
import { REPORT_KINDS } from '@/lib/mapping';
import type { StaffView } from '@/lib/services';
import { t, type MessageKey } from '@/messages/en';
import { ActionForm, FieldError, SelectInput, SubmitButton, TextAreaInput } from '../forms';
import { Hidden } from '../detail/Hidden';
import { RouteDialog } from '../RouteDialog';
import { ConfirmSubmitForm } from '../submission/MarkSubmittedForm';

const Cancel = ({ href }: { href: string }) => <a className="dv-btn dv-btn--secondary" href={href}>{t('common.cancel')}</a>;

export function ReadyDialog({ c }: { c: DetailCtx }) {
  const passport = c.d.documents.find((x) => x.kind === 'passportPage' && x.source === 'traveler');
  const notOpened = !!passport && !c.d.viewerOpened.includes(passport.documentId);
  return (
    <RouteDialog titleId="ready-title" closeHref={c.closeHref} testId="ready-dialog">
      <DialogHeader titleId="ready-title" title={t('ready.confirm.title', { name: c.name })} closeLabel={t('common.close')} />
      <ActionForm action={markReadyAction}>
        <DialogBody>
          <Hidden values={placeFields(c)} />
          <p className="bo-p">{t('ready.confirm.body', { name: c.name })}</p>
          {notOpened ? <Notice tone="warning">{t('ready.confirm.notOpened')}</Notice> : null}
        </DialogBody>
        <DialogFooter>
          <Cancel href={c.closeHref} />
          <SubmitButton variant="primary" autoFocus data-testid="confirm-ready">{t('ready.confirm.submit')}</SubmitButton>
        </DialogFooter>
      </ActionForm>
    </RouteDialog>
  );
}

export function OverrideDialog({ c, checkId }: { c: DetailCtx; checkId: string }) {
  const r = c.d.checks?.results.find((x) => x.id === checkId && x.result === 'fail' && !x.override);
  const field = r?.fieldKey ? c.config.fields.find((f) => f.key === r.fieldKey) : undefined;
  const label = field?.label.en ?? (r?.fieldKey?.startsWith('document.') ? kindLabel(r.fieldKey.slice(9), c.config) : r?.fieldKey ?? r?.rule ?? '');
  const value = field ? formatAnswer(field, (field.level === 'trip' ? c.d.tripAnswers : c.d.answers)[field.key]) : null;
  return (
    <RouteDialog titleId="override-title" closeHref={c.closeHref} testId="override-dialog">
      <DialogHeader titleId="override-title" title={t('override.title')} closeLabel={t('common.close')} />
      {!r ? (
        <DialogBody><Notice tone="warning">{t('error.conflict')}</Notice></DialogBody>
      ) : (
        <ActionForm action={overrideAction}>
          <DialogBody>
            <Hidden values={{ ...placeFields(c), checkResultId: r.id }} />
            <KeyValueList plain items={[
              { key: 'who', label: t('rd.kv.traveler'), value: t('override.context', { name: c.name, field: label }) },
              { key: 'fail', label: t('check.fail'), value: checkText(r) },
              ...(value ? [{ key: 'value', label: t('details.col.value'), value: value.text, data: value.data }] : []),
            ]} />
            <TextAreaInput name="reason" label={t('override.reason')} hint={t('override.reason.hint')} rows={3} maxLength={500} required />
            <Notice>{t('override.notice')}</Notice>
          </DialogBody>
          <DialogFooter>
            <a className="dv-btn dv-btn--secondary" href={c.closeHref} autoFocus>{t('common.cancel')}</a>
            <SubmitButton variant="danger" data-testid="confirm-override">{t('override.submit')}</SubmitButton>
          </DialogFooter>
        </ActionForm>
      )}
    </RouteDialog>
  );
}

export function ReassignDialog({ c, staff }: { c: DetailCtx; staff: StaffView[] }) {
  return (
    <RouteDialog titleId="reassign-title" closeHref={c.closeHref} testId="reassign-dialog">
      <DialogHeader titleId="reassign-title" title={t('reassign.title', { orderNo: c.orderNo })} closeLabel={t('common.close')} />
      <ActionForm action={assignAction}>
        <DialogBody>
          <Hidden values={{ ...placeFields(c), orderId: c.d.order.orderId, tab: c.tab, take: '1' }} />
          <SelectInput name="to" label={t('reassign.label')} defaultValue={c.d.order.assignedTo ?? 'none'} autoFocus>
            <option value="none">{t('reassign.none')}</option>
            {staff.filter((x) => x.active).map((x) => <option key={x.staffId} value={x.staffId}>{x.displayName}</option>)}
          </SelectInput>
        </DialogBody>
        <DialogFooter>
          <Cancel href={c.closeHref} />
          <SubmitButton variant="primary">{t('reassign.submit')}</SubmitButton>
        </DialogFooter>
      </ActionForm>
    </RouteDialog>
  );
}

export function ViewRequestDialog({ c }: { c: DetailCtx }) {
  const req = c.d.openInfoRequest;
  return (
    <RouteDialog titleId="view-request-title" closeHref={c.closeHref}>
      <DialogHeader titleId="view-request-title" title={req ? t('ri.open.title', { instant: formatInstant(req.createdAt) }) : t('filing.viewRequest')} closeLabel={t('common.close')} />
      <DialogBody>
        {req ? (
          <KeyValueList plain items={[
            { key: 'items', label: t('ri.items'), value: req.items.map((i) => (i.type === 'document' ? kindLabel(i.key, c.config) : c.config.fields.find((f) => f.key === i.key)?.label.en ?? i.key)).join(', ') },
            { key: 'message', label: t('ri.open.message'), value: req.message ?? '' },
          ]} />
        ) : <p className="bo-p">{t('error.conflict')}</p>}
      </DialogBody>
      <DialogFooter><Cancel href={c.closeHref} /></DialogFooter>
    </RouteDialog>
  );
}

/** Report a change in the official form (DESIGN.md 7.9). Used by the detail page and the pop-out. */
export function ReportFormDialog({ closeHref, hidden, pages }: { closeHref: string; hidden: Record<string, string | undefined>; pages: string[] }) {
  const kinds = Object.keys(REPORT_KINDS) as Array<keyof typeof REPORT_KINDS>;
  return (
    <RouteDialog titleId="report-title" closeHref={closeHref} testId="report-dialog">
      <DialogHeader titleId="report-title" title={t('report.title')} closeLabel={t('common.close')} />
      <ActionForm action={reportFormAction}>
        <DialogBody>
          <Hidden values={hidden} />
          <SelectInput name="portalPage" label={t('report.page')} autoFocus>
            <option value="">{t('report.page.whole')}</option>
            {pages.map((x) => <option key={x} value={x}>{x}</option>)}
          </SelectInput>
          <fieldset className="bo-fieldset" aria-describedby="kind-error">
            <legend>{t('report.kind')}</legend>
            <div className="bo-options">
              {kinds.map((k) => (
                <label key={k} className="dv-radio"><input type="radio" className="dv-radio__input" name="kind" value={k} required /> <span>{t(`report.kind.${k}` as MessageKey)}</span></label>
              ))}
            </div>
            <FieldError name="kind" />
          </fieldset>
          <TextAreaInput name="description" label={t('report.what')} hint={t('report.what.hint')} rows={3} maxLength={1000} required />
          <fieldset className="bo-fieldset">
            <legend>{t('report.canFinish')}</legend>
            <div className="bo-options bo-options--row">
              <label className="dv-radio"><input type="radio" className="dv-radio__input" name="canFinish" value="yes" required /> <span>{t('report.yes')}</span></label>
              <label className="dv-radio"><input type="radio" className="dv-radio__input" name="canFinish" value="no" /> <span>{t('report.no')}</span></label>
            </div>
            <FieldError name="canFinish" />
          </fieldset>
          <Notice>{t('report.notice')}</Notice>
        </DialogBody>
        <DialogFooter>
          <Cancel href={closeHref} />
          <SubmitButton variant="primary" data-testid="send-report">{t('report.send')}</SubmitButton>
        </DialogFooter>
      </ActionForm>
    </RouteDialog>
  );
}

/** "Mark as submitted?" (DESIGN.md 7.7), opened only when nothing is missing. */
export function SubmitConfirmDialog({ closeHref, hidden, country, names, reference }: { closeHref: string; hidden: Record<string, string | undefined>; country: string; names: string[]; reference: string }) {
  return (
    <RouteDialog titleId="submit-title" closeHref={closeHref} testId="submit-dialog">
      <DialogHeader titleId="submit-title" title={t('sub.confirm.title')} closeLabel={t('common.close')} />
      <DialogBody>
        <p className="bo-p">{names.length === 1 ? t('sub.confirm.body.one', { country }) : t('sub.confirm.body.other', { n: names.length, country })}</p>
        <ul className="bo-list">{names.map((n) => <li key={n}>{n}</li>)}</ul>
        <p className="bo-p">{t('sub.confirm.reference', { reference: '' })}<span className="dv-data">{reference}</span></p>
        <p className="bo-p">{t('sub.confirm.note')}</p>
      </DialogBody>
      <DialogFooter>
        <Cancel href={closeHref} />
        <ConfirmSubmitForm action={markSubmittedAction} hidden={hidden} label={t('sub.mark')} />
      </DialogFooter>
    </RouteDialog>
  );
}
