'use client';

/**
 * Record the government's decision (DESIGN.md 8). No preselected outcome. View 1 stores the government's
 * file byte for byte and compares the SHA-256 the browser computed with the one the service computed on
 * what it stored. View 2 asks the agent to open the stored file and confirm it belongs to this traveler.
 */
import { useState } from 'react';
import { DialogBody, DialogFooter, KeyValueList, Notice } from '@evisa/ui';
import { boldParts, t } from '@/messages/en';
import { formatBytes } from '@/lib/format';
import { ActionForm, FieldError, SubmitButton, useFieldProps, type FormAction, type FormState } from '../forms';
import { Hidden } from '../detail/Hidden';
import { DocumentOpen, type ViewerLabels } from '../detail/DocumentOpen';
import { BoStatusBadge } from '../queue/QueueTable';

const TYPES = new Set(['application/pdf', 'image/jpeg', 'image/png']);
const MAX = 10 * 1024 * 1024;

async function sha256Hex(file: File): Promise<string> {
  const digest = await crypto.subtle.digest('SHA-256', await file.arrayBuffer());
  return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

interface Stored { documentId: string; sha256: string; bytes: number; outcome: 'approved' | 'rejected'; reference: string; decisionDate: string }

function FileField({ outcome, onHash }: { outcome: string; onHash: (h: string, f: File | null, error: string | null) => void }) {
  const aria = useFieldProps('file', 'file-hint');
  return (
    <div className="dv-field">
      <label className="dv-label" htmlFor="rd-file">{t(outcome === 'rejected' ? 'rd.file.refused' : 'rd.file.approved')}</label>
      <input id="rd-file" type="file" name="file" accept="application/pdf,image/jpeg,image/png" className="dv-input" required {...aria}
        data-testid="decision-file"
        onChange={async (e) => {
          const f = e.currentTarget.files?.[0] ?? null;
          if (!f) return onHash('', null, null);
          if (f.size === 0) return onHash('', f, t('rd.file.empty'));
          if (!TYPES.has(f.type)) return onHash('', f, t('rd.file.type'));
          if (f.size > MAX) return onHash('', f, t('rd.file.size'));
          onHash(await sha256Hex(f), f, null);
        }} />
      {outcome === 'rejected' ? <p className="dv-msg" id="file-hint">{t('rd.file.refused.hint')}</p> : <span id="file-hint" hidden />}
      <FieldError name="file" />
    </div>
  );
}

export function DecisionForm({ hidden, name, context, defaultReference, minDate, today, closeHref, store, record, open, viewer }: {
  hidden: Record<string, string>; name: string; context: string; defaultReference: string; minDate: string; today: string; closeHref: string;
  store: FormAction; record: FormAction; open: FormAction; viewer: ViewerLabels;
}) {
  const [outcome, setOutcome] = useState<'' | 'approved' | 'rejected'>('');
  const [hash, setHash] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [fileError, setFileError] = useState<string | null>(null);
  const [stored, setStored] = useState<Stored | null>(null);
  const [opened, setOpened] = useState(false);

  if (stored) {
    const notice = boldParts(t(stored.outcome === 'approved' ? 'rd.notice.approved' : 'rd.notice.refused'));
    return (
      <ActionForm action={record} data-testid="decision-confirm">
        <DialogBody>
          <h3 className="bo-h3" tabIndex={-1} autoFocus>{t('rd.confirm.title')}</h3>
          <Hidden values={{ ...hidden, documentId: stored.documentId, outcome: stored.outcome, reference: stored.reference, decisionDate: stored.decisionDate }} />
          <KeyValueList plain items={[
            { key: 'traveler', label: t('rd.kv.traveler'), value: name },
            { key: 'order', label: t('rd.kv.order'), value: hidden.orderNo ?? '', data: true },
            { key: 'decision', label: t('rd.decision'), value: <BoStatusBadge status={stored.outcome} /> },
            { key: 'ref', label: t('rd.reference'), value: stored.reference, data: true },
            { key: 'date', label: t('rd.date'), value: stored.decisionDate },
            { key: 'file', label: t('rd.kv.file'), value: `${t('rd.file.name', { name: file?.name ?? '', size: formatBytes(stored.bytes) })} · ${stored.sha256.slice(0, 12)}…` },
          ]} />
          <Notice tone={stored.outcome === 'approved' ? 'success' : 'danger'}>{notice[0]}<strong>{notice[1]}</strong>{notice[2]}</Notice>
          <DocumentOpen documentId={stored.documentId} action={open} labels={{ ...viewer, open: t('rd.confirm.openFile') }} onOpened={() => setOpened(true)} testId="open-stored-file" />
          <label className="dv-check">
            <input type="checkbox" className="dv-check__input" name="checked" value="yes" disabled={!opened} required data-testid="decision-checked" />
            <span className="dv-check__label">{t('rd.confirm.check', { name })}</span>
          </label>
          {!opened ? <p className="dv-msg">{t('rd.confirm.openFirst')}</p> : null}
          <FieldError name="checked" />
          <p className="dv-msg dv-msg--error">{t('rd.confirm.warning')}</p>
        </DialogBody>
        <DialogFooter>
          <button type="button" className="dv-btn dv-btn--secondary" onClick={() => { setStored(null); setOpened(false); }}>{t('rd.back')}</button>
          <SubmitButton variant={stored.outcome === 'approved' ? 'primary' : 'danger'} disabled={!opened} data-testid="record-decision">
            {t(stored.outcome === 'approved' ? 'rd.submit.approved' : 'rd.submit.refused')}
          </SubmitButton>
        </DialogFooter>
      </ActionForm>
    );
  }

  const notice = outcome ? boldParts(t(outcome === 'approved' ? 'rd.notice.approved' : 'rd.notice.refused')) : null;
  return (
    <ActionForm action={store} encType="multipart/form-data" data-testid="decision-form" onDone={(s: FormState) => { if (s.data?.stored) setStored(s.data as unknown as Stored); }}>
      <DialogBody>
        <p className="bo-p bo-muted">{context}</p>
        <Hidden values={{ ...hidden, sha256: hash }} />
        <fieldset className="bo-fieldset">
          <legend>{t('rd.decision')}</legend>
          <div className="bo-options bo-options--row" role="radiogroup" aria-label={t('rd.decision')}>
            {(['approved', 'rejected'] as const).map((o) => (
              <label key={o} className="dv-chip bo-chip-radio" data-checked={outcome === o ? 'true' : undefined}>
                <input type="radio" name="outcome" value={o} checked={outcome === o} onChange={() => setOutcome(o)} className="bo-chip-radio__input" data-testid={`outcome-${o}`} />
                {t(o === 'approved' ? 'rd.approved' : 'rd.refused')}
              </label>
            ))}
          </div>
          <FieldError name="outcome" />
        </fieldset>
        {outcome ? (
          <>
            <div className="dv-field">
              <label className="dv-label" htmlFor="rd-reference">{t('rd.reference')}</label>
              <input id="rd-reference" name="reference" className="dv-input dv-input--latin" defaultValue={defaultReference} autoComplete="off" spellCheck={false} required />
              <FieldError name="reference" />
            </div>
            <div className="dv-field">
              <label className="dv-label" htmlFor="rd-date">{t('rd.date')}</label>
              <input id="rd-date" type="date" name="decisionDate" className="dv-input" min={minDate} max={today} required data-testid="decision-date" />
              <FieldError name="decisionDate" />
            </div>
            <FileField outcome={outcome} onHash={(h, f, err) => { setHash(h); setFile(f); setFileError(err); }} />
            {fileError ? <p className="dv-msg dv-msg--error" role="alert">{fileError}</p> : null}
            {hash && file ? <p className="bo-small bo-muted bo-p">{t('rd.file.name', { name: file.name, size: formatBytes(file.size) })}</p> : null}
            {outcome === 'rejected' ? <p className="bo-small bo-muted bo-p">{t('rd.reason.none')}</p> : null}
            {notice ? <Notice tone={outcome === 'approved' ? 'success' : 'danger'}>{notice[0]}<strong>{notice[1]}</strong>{notice[2]}</Notice> : null}
          </>
        ) : null}
      </DialogBody>
      <DialogFooter>
        <a className="dv-btn dv-btn--secondary" href={closeHref}>{t('common.cancel')}</a>
        <SubmitButton variant="primary" disabled={!outcome || !hash || !!fileError} data-testid="decision-continue">{t('rd.step.store')}</SubmitButton>
      </DialogFooter>
    </ActionForm>
  );
}

