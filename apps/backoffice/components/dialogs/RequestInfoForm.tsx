'use client';

/**
 * Request info (DESIGN.md 6). Template, items, message, and a preview of what the traveler receives,
 * produced on the server by the same payload builder as the send. The passport-number and date-of-birth
 * refusal is the service's; this form only shows it, without echoing the matched text.
 */
import { startTransition, useActionState, useEffect, useRef, useState } from 'react';
import { DialogBody, DialogFooter, Notice } from '@evisa/ui';
import { boldParts, t } from '@/messages/en';
import { ActionForm, FieldError, SubmitButton, useFieldProps, type FormAction, type FormState } from '../forms';
import { Hidden } from '../detail/Hidden';

export interface RequestInfoProps {
  hidden: Record<string, string>;
  templates: Array<{ key: string; label: string; body: string }>;
  failed: Array<{ value: string; label: string }>;
  documents: Array<{ value: string; label: string }>;
  other: Array<{ value: string; label: string }>;
  preselected: string | null;
  preselectedTemplate: string | null;
  firstName: string;
  leadName: string;
  lastSafeDate: string | null;
  filingStarted: boolean;
  closeHref: string;
  send: FormAction;
  preview: FormAction;
}

function MessageField({ value, onChange, leadName }: { value: string; onChange: (v: string) => void; leadName: string }) {
  const aria = useFieldProps('message', 'message-hint');
  return (
    <div className="dv-field">
      <label className="dv-label" htmlFor="ri-message">{t('ri.message', { leadName })}</label>
      <textarea id="ri-message" name="message" className="dv-input dv-textarea" rows={4} minLength={20} maxLength={1000} value={value} onChange={(e) => onChange(e.currentTarget.value)} required {...aria} />
      <p className="dv-msg" id="message-hint">{t('ri.message.hint')} <span aria-live="off">{value.length} / 1000</span></p>
      <FieldError name="message" />
    </div>
  );
}

export function RequestInfoForm(p: RequestInfoProps) {
  const initial = new Set([...p.failed.map((f) => f.value), ...(p.preselected ? [p.preselected] : [])]);
  const [checked, setChecked] = useState<Set<string>>(initial);
  const tpl = p.templates.find((x) => x.key === p.preselectedTemplate);
  const fill = (body: string) => body.replaceAll('{firstName}', p.firstName);
  const [templateKey, setTemplateKey] = useState(tpl?.key ?? '');
  const [message, setMessage] = useState(tpl ? fill(tpl.body) : '');
  const [edited, setEdited] = useState(false);
  const [preview, runPreview, previewing] = useActionState<FormState, FormData>(p.preview, {});
  const wrapRef = useRef<HTMLDivElement>(null);
  const timer = useRef<number | undefined>(undefined);

  const schedule = () => {
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => {
      const form = wrapRef.current?.querySelector('form');
      if (form) startTransition(() => runPreview(new FormData(form)));
    }, 600);
  };
  useEffect(() => { schedule(); return () => window.clearTimeout(timer.current); }, [checked, message]); // eslint-disable-line react-hooks/exhaustive-deps

  const chooseTemplate = (key: string) => {
    const next = p.templates.find((x) => x.key === key);
    if (edited && message.trim() && !window.confirm(t('ri.template.replace'))) return;
    setTemplateKey(key);
    setMessage(next ? fill(next.body) : '');
    setEdited(false);
  };
  const toggle = (v: string) => setChecked((prev) => { const s = new Set(prev); if (s.has(v)) s.delete(v); else s.add(v); return s; });
  const box = (item: { value: string; label: string }) => (
    <label key={item.value} className="dv-check">
      <input type="checkbox" className="dv-check__input" name="item" value={item.value} checked={checked.has(item.value)} onChange={() => toggle(item.value)} />
      <span className="dv-check__label">{item.label}</span>
    </label>
  );
  const [n1, b1, a1] = boldParts(t('ri.notice'));
  const pv = preview.data as { subject?: string; text?: string; labels?: string[]; failed?: boolean; blocked?: boolean } | undefined;
  const blocked = !!preview.fieldErrors?.message && pv?.blocked;

  return (
    <div ref={wrapRef}>
      <ActionForm action={p.send} data-testid="request-info-form">
        <DialogBody>
          <Hidden values={p.hidden} />
          <div className="bo-dialog-cols">
            <div className="bo-form">
              <div className="dv-field">
                <label className="dv-label" htmlFor="ri-template">{t('ri.template')}</label>
                <select id="ri-template" name="templateKey" className="dv-input dv-select" value={templateKey} onChange={(e) => chooseTemplate(e.currentTarget.value)} autoFocus>
                  {p.templates.map((x) => <option key={x.key} value={x.key}>{x.label}</option>)}
                  <option value="">{t('ri.template.blank')}</option>
                </select>
              </div>
              <fieldset className="bo-fieldset" aria-describedby="items-hint item-error">
                <legend>{t('ri.items')}</legend>
                <p className="bo-small bo-muted bo-p">{t('ri.items.failed')}</p>
                <div className="bo-options">{p.failed.length ? p.failed.map(box) : <span className="bo-small bo-muted">{t('ri.items.none')}</span>}</div>
                <p className="bo-small bo-muted bo-p">{t('ri.items.documents')}</p>
                <div className="bo-options">{p.documents.map(box)}</div>
                <details open={!!p.preselected && p.other.some((o) => o.value === p.preselected)}>
                  <summary>{t('ri.items.other')}</summary>
                  <div className="bo-options">{p.other.map(box)}</div>
                </details>
                <p className="dv-msg" id="items-hint">{t('ri.items.hint')}</p>
                <FieldError name="item" />
              </fieldset>
              <MessageField value={message} onChange={(v) => { setMessage(v); setEdited(true); }} leadName={p.leadName} />
              <Notice>
                {n1}<strong>{b1}</strong>{a1}
                {p.lastSafeDate ? <> {t('ri.notice.clock', { date: p.lastSafeDate })}</> : null}
              </Notice>
              {p.filingStarted ? <Notice tone="warning">{t('ri.notice.started')}</Notice> : null}
            </div>
            <section className="bo-stack" aria-labelledby="ri-preview-title" aria-busy={previewing}>
              <h3 className="bo-h3" id="ri-preview-title">{t('ri.preview.title')} {previewing ? <span className="bo-small bo-muted" role="status">{t('ri.preview.updating')}</span> : null}</h3>
              <p className="bo-small bo-p">{t('ri.preview.email')}</p>
              {blocked ? <p className="bo-pre" data-testid="ri-preview">{t('ri.preview.blocked')}</p>
                : pv?.subject ? <pre className="bo-pre" data-testid="ri-preview">{`${t('ri.preview.subject')}: ${pv.subject}\n\n${pv.text ?? ''}`}</pre>
                : preview.error || pv?.failed ? <p className="bo-pre">{t('ri.preview.failed')}</p>
                : <p className="bo-pre bo-muted">{t('common.loading')}</p>}
              <p className="bo-small bo-muted bo-p">{t('ri.preview.note')}</p>
              <p className="bo-small bo-p">{t('ri.preview.page')}</p>
              <ul className="bo-list bo-small">{(pv?.labels ?? []).map((l) => <li key={l}>{l}</li>)}</ul>
              <span className="dv-btn dv-btn--secondary dv-btn--sm" aria-disabled="true">{t('ri.preview.fixNow')}</span>
            </section>
          </div>
        </DialogBody>
        <DialogFooter>
          <a className="dv-btn dv-btn--secondary" href={p.closeHref}>{t('common.cancel')}</a>
          <SubmitButton variant="primary" data-testid="send-request">{t('ri.send')}</SubmitButton>
        </DialogFooter>
      </ActionForm>
    </div>
  );
}
