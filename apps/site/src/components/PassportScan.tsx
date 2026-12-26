'use client';

/**
 * Passport scan prefill (DESIGN 4.9), at the top of a traveler's form. The photo is read in the browser
 * (src/client/passportOcr.ts); the traveler sees what was read and confirms before anything is filled in.
 * Then the two MRZ lines are saved with the answers, the fields are filled and saved like typed answers, and
 * the photo is kept as the traveler's passport page (when the country asks for one), so it is uploaded once.
 * The traveler is responsible for the details: nobody on staff compares them with the passport.
 */
import { useEffect, useState, type ChangeEvent } from 'react';
import type { Td3Reading } from '@evisa/core';
import { Actions, Button, FieldMessage, FileButton, Heading, InlineStatus, Notice } from '@evisa/ui';
import { readPassportMrz, warmUpPassportReader, type ReadProgress } from '@/client/passportOcr';
import { useMessages } from '#use-messages';
import { type MessageKey } from '@/messages';

export type ScanApplyResult = { ok: true; filled: number } | { ok: false; error: 'notEditable' | 'signedOut' | 'failed' };

export interface ScanRow {
  key: string;
  label: string;
  value: string;
  /** What the traveler had typed there, when it is different. */
  replaces?: string;
}

export interface PassportScanProps {
  id: string;
  /** What the scan would fill in this form, and the labels of the form's passport fields it cannot fill. */
  describe: (reading: Td3Reading) => { rows: ScanRow[]; missing: string[] };
  apply: (reading: Td3Reading) => Promise<ScanApplyResult>;
  /** Where the photo is kept as the passport page; absent when the country asks for no passport page. */
  passportPage?: { action: string; applicationId: string; accept: string[]; maxBytes: number };
}

type State =
  | { kind: 'offer'; collapsed?: boolean }
  | { kind: 'busy'; step: ReadProgress | 'saving' }
  | { kind: 'confirm'; reading: Td3Reading; file: File; rows: ScanRow[]; missing: string[] }
  | { kind: 'applied'; filled: number; kept: boolean | null }
  | { kind: 'unreadable' }
  | { kind: 'error'; message: MessageKey };

const STEP_TEXT: Record<ReadProgress | 'saving', MessageKey> = { loading: 'scan.loading', reading: 'scan.reading', saving: 'scan.saving' };

/** Keeps the photo as the passport page through the Documents step's upload route. Resolves whether it was kept. */
async function keepAsPassportPage(file: File, target: NonNullable<PassportScanProps['passportPage']>): Promise<boolean> {
  if (!target.accept.includes(file.type) || file.size > target.maxBytes) return false;
  const body = new FormData();
  body.set('applicationId', target.applicationId);
  body.set('kind', 'passportPage');
  body.set('file', file);
  try {
    const response = await fetch(target.action, { method: 'POST', body, headers: { 'X-Requested-With': 'fetch' } });
    const result = (await response.json().catch(() => null)) as { ok?: boolean } | null;
    return response.ok && result?.ok === true;
  } catch {
    return false;
  }
}

export function PassportScan(props: PassportScanProps) {
  const { t, plural } = useMessages();
  const { id } = props;
  const [state, setState] = useState<State>({ kind: 'offer' });
  const busy = state.kind === 'busy';
  // "Take a photo" is for phones and tablets; with a mouse the upload button does the same (DESIGN 4.9).
  const [touch, setTouch] = useState(false);
  useEffect(() => setTouch(window.matchMedia('(pointer: coarse)').matches), []);

  useEffect(() => {
    if (state.kind === 'confirm') document.getElementById(`${id}-title`)?.focus();
  }, [state.kind, id]);

  const onFile = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    // The same photo can be chosen again after a failure.
    event.target.value = '';
    if (!file || busy) return;
    setState({ kind: 'busy', step: 'loading' });
    const read = await readPassportMrz(file, (step) => setState({ kind: 'busy', step }));
    if (read.ok) {
      const { rows, missing } = props.describe(read.reading);
      setState({ kind: 'confirm', reading: read.reading, file, rows, missing });
    } else if (read.reason === 'no_mrz') setState({ kind: 'unreadable' });
    else setState({ kind: 'error', message: read.reason === 'not_an_image' ? 'scan.notImage' : 'scan.readerFailed' });
  };

  const decide = async (use: boolean) => {
    if (state.kind !== 'confirm') return;
    const { reading, file } = state;
    setState({ kind: 'busy', step: 'saving' });
    // The photo is kept either way (DESIGN 4.9): the traveler does not upload it again on the Documents step.
    const kept = props.passportPage ? keepAsPassportPage(file, props.passportPage) : Promise.resolve(null);
    if (!use) {
      await kept;
      setState({ kind: 'offer', collapsed: true });
      return;
    }
    const applied = await props.apply(reading);
    if (!applied.ok) {
      await kept;
      setState({ kind: 'error', message: applied.error === 'notEditable' ? 'scan.notEditable' : applied.error === 'signedOut' ? 'scan.signedOut' : 'scan.saveFailed' });
      return;
    }
    setState({ kind: 'applied', filled: applied.filled, kept: await kept });
  };

  const pickers = (primary: boolean) => (
    <div className="site-conflict">
      {touch ? (
        <FileButton id={`${id}-take`} variant={primary ? 'primary' : 'secondary'} icon="camera" tap accept="image/*" capture="environment" disabled={busy} onChange={(e) => void onFile(e)}>
          {t('scan.take')}
        </FileButton>
      ) : null}
      <FileButton id={`${id}-upload`} variant={primary && !touch ? 'primary' : 'secondary'} icon="upload" tap accept="image/jpeg,image/png,image/webp,image/heic" disabled={busy} onChange={(e) => void onFile(e)}>
        {state.kind === 'applied' ? t('scan.again') : t('scan.upload')}
      </FileButton>
    </div>
  );

  let body;
  switch (state.kind) {
    case 'offer':
      body = (
        <>
          <Heading level={3} look={4} id={`${id}-title`}>
            {t('scan.offer.title')}
          </Heading>
          {state.collapsed ? null : (
            <>
              <p className="dv-text-sm">{t('scan.offer.body')}</p>
              <p className="dv-text-xs dv-muted">
                {t('scan.offer.private')} {props.passportPage ? t('scan.offer.keep') : null}
              </p>
            </>
          )}
          {pickers(true)}
        </>
      );
      break;
    case 'busy':
      body = (
        <p className="dv-msg dv-msg--muted" role="status">
          <span className="dv-spinner" aria-hidden="true" />
          <span>{t(STEP_TEXT[state.step])}</span>
        </p>
      );
      break;
    case 'confirm':
      body = (
        <>
          <Heading level={3} look={4} id={`${id}-title`} tabIndex={-1}>
            {t('scan.confirm.title')}
          </Heading>
          <p className="dv-text-sm">{t('scan.confirm.intro')}</p>
          <dl className="site-scan-read">
            {state.rows.map((row) => (
              <div key={row.key}>
                <dt>{row.label}</dt>
                <dd>
                  <span className="dv-data">{row.value}</span>
                  {row.replaces ? <span className="dv-hint">{t('scan.confirm.replaces', { typed: row.replaces })}</span> : null}
                </dd>
              </div>
            ))}
          </dl>
          {state.missing.length > 0 ? <p className="dv-text-sm dv-muted">{t('scan.confirm.missing', { fields: state.missing.join(', ') })}</p> : null}
          <Actions stack>
            <Button variant="secondary" tap onClick={() => void decide(false)}>
              {t('scan.keepTyped')}
            </Button>
            <Button variant="primary" tap onClick={() => void decide(true)}>
              {t('scan.use')}
            </Button>
          </Actions>
        </>
      );
      break;
    case 'applied':
      body = (
        <>
          <InlineStatus tone="ok">{plural('scan.applied', state.filled)}</InlineStatus>
          {state.kept === null ? null : <p className="dv-text-sm dv-muted">{t(state.kept ? 'scan.applied.kept' : 'scan.applied.notKept')}</p>}
          {pickers(false)}
        </>
      );
      break;
    case 'unreadable':
      body = (
        <Notice
          tone="warning"
          title={t('scan.unreadable.title')}
          action={
            <Actions>
              <Button variant="secondary" size="sm" tap onClick={() => setState({ kind: 'offer', collapsed: true })}>
                {t('scan.type')}
              </Button>
            </Actions>
          }
        >
          {t('scan.unreadable.body')}
        </Notice>
      );
      break;
    case 'error':
      body = (
        <>
          <FieldMessage tone="error">{t(state.message)}</FieldMessage>
          {pickers(false)}
        </>
      );
      break;
  }

  return (
    <section className="site-field-wide site-scan dv-stack dv-gap-3" aria-labelledby={`${id}-title`} aria-busy={busy || undefined} onPointerEnter={warmUpPassportReader} onFocus={warmUpPassportReader}>
      {state.kind === 'busy' || state.kind === 'applied' || state.kind === 'unreadable' || state.kind === 'error' ? (
        <Heading level={3} look={4} id={`${id}-title`}>
          {t('scan.offer.title')}
        </Heading>
      ) : null}
      {body}
      {state.kind === 'unreadable' ? pickers(false) : null}
    </section>
  );
}
