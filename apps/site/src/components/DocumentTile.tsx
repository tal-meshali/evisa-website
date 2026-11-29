'use client';

/**
 * One document of one traveler (DESIGN section 5). The file lives in memory only while it is checked and
 * uploaded; it is never put in browser storage. Without JavaScript the same form posts and the handler
 * answers 303 back to the page.
 */
import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState, type ChangeEvent } from 'react';
import { Button, FileButton, UploadTile, type UploadTileState } from '@evisa/ui';
import { reportScope } from '@/client/saveStore';
import { t, type MessageKey } from '@/messages';

export interface DocumentTileProps {
  id: string;
  action: string;
  applicationId: string;
  kind: 'photo' | 'passportPage' | 'supportingPdf';
  title: string;
  hint?: string;
  accept: string[];
  maxBytes: number;
  sentToGovernment: boolean;
  photo?: { widthPx: number; heightPx: number };
  uploaded: boolean;
  /** The agent asked for this document again (fix flow). */
  requested?: boolean;
  travelerName: string;
}

const TYPE_NAMES: Record<string, string> = { 'image/jpeg': 'JPEG', 'image/png': 'PNG', 'image/heic': 'HEIC', 'application/pdf': 'PDF' };
const typeList = (accept: string[]) => accept.map((a) => TYPE_NAMES[a] ?? a).join(', ');
const megabytes = (bytes: number) => String(Math.round(bytes / (1024 * 1024)));

/** Advisory checks for the obvious cases only (DESIGN 5.2): resolution and brightness of images the browser can decode. */
async function checkImage(file: File, kind: DocumentTileProps['kind'], photo?: { widthPx: number; heightPx: number }): Promise<MessageKey | null> {
  if (!file.type.startsWith('image/') || typeof createImageBitmap !== 'function') return null;
  let bitmap: ImageBitmap;
  try {
    bitmap = await createImageBitmap(file);
  } catch {
    return null; // cannot decode here (HEIC outside Safari): skip the checks and upload
  }
  try {
    if (kind === 'photo' && photo && (bitmap.width < photo.widthPx || bitmap.height < photo.heightPx)) return 'upload.small';
    if (kind === 'passportPage' && Math.max(bitmap.width, bitmap.height) < 1000) return 'upload.small';
    const canvas = document.createElement('canvas');
    canvas.width = 64;
    canvas.height = 64;
    const ctx2d = canvas.getContext('2d');
    if (!ctx2d) return null;
    ctx2d.drawImage(bitmap, 0, 0, 64, 64);
    const { data } = ctx2d.getImageData(0, 0, 64, 64);
    let sum = 0;
    for (let i = 0; i < data.length; i += 4) sum += 0.2126 * data[i]! + 0.7152 * data[i + 1]! + 0.0722 * data[i + 2]!;
    const mean = sum / (data.length / 4);
    if (mean < 60) return 'upload.dark';
    if (mean > 235) return 'upload.bright';
    return null;
  } finally {
    bitmap.close();
  }
}

export function DocumentTile(props: DocumentTileProps) {
  const router = useRouter();
  const [state, setState] = useState<UploadTileState>(props.uploaded ? 'done' : props.requested ? 'requested' : 'empty');
  const [message, setMessage] = useState<string | null>(null);
  const [progress, setProgress] = useState(0);
  const [fileName, setFileName] = useState('');
  const lastFile = useRef<File | null>(null);
  const xhr = useRef<XMLHttpRequest | null>(null);
  const types = typeList(props.accept);
  const size = megabytes(props.maxBytes);
  const busy = state === 'checking' || state === 'uploading' || state === 'processing';

  useEffect(() => {
    // Continue is blocked while an upload is in flight, through the same page-level store as the forms.
    reportScope(`doc:${props.id}`, { phase: busy ? 'saving' : 'idle', savedAt: null, dirty: busy });
    if (!busy) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [busy, props.id]);

  const refuse = (key: MessageKey, params?: Record<string, string>) => {
    setState('error');
    setMessage(t(key, params));
  };

  const upload = (file: File) => {
    setState('uploading');
    setProgress(0);
    const body = new FormData();
    body.set('applicationId', props.applicationId);
    body.set('kind', props.kind);
    body.set('file', file);
    const request = new XMLHttpRequest();
    xhr.current = request;
    request.open('POST', props.action);
    request.setRequestHeader('X-Requested-With', 'fetch');
    request.upload.onprogress = (e) => {
      if (e.lengthComputable) setProgress(Math.round((e.loaded / e.total) * 100));
    };
    request.upload.onload = () => setState('processing');
    request.onerror = () => {
      setState('failed');
      setMessage(t('upload.failed'));
    };
    request.onabort = () => setState(props.uploaded ? 'done' : 'empty');
    request.onload = () => {
      let result: { ok?: boolean; error?: string } = {};
      try {
        result = JSON.parse(request.responseText) as typeof result;
      } catch {
        /* not JSON: treated as a failure below */
      }
      if (request.status === 200 && result.ok) {
        setState('done');
        setMessage(null);
        lastFile.current = null;
        router.refresh();
      } else if (result.error === 'type') refuse('upload.type', { types });
      else if (result.error === 'size') refuse('upload.size', { size });
      else if (result.error === 'refused') refuse('upload.server.fallback');
      else {
        setState('failed');
        setMessage(t('upload.failed'));
      }
    };
    request.send(body);
  };

  const onFile = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    lastFile.current = file;
    setFileName(file.name);
    const extOk = props.accept.some((a) => a === file.type || (file.type === '' && file.name.toLowerCase().endsWith(`.${a.split('/')[1]}`)));
    if (!extOk) return refuse('upload.type', { types });
    if (file.size > props.maxBytes) return refuse('upload.size', { size });
    if (file.size === 0) return refuse('upload.unreadableFile');
    setState('checking');
    const problem = await checkImage(file, props.kind, props.photo);
    if (problem) return refuse(problem);
    upload(file);
  };

  const doneMessage = props.kind === 'photo' ? t('upload.photo.ok') : props.kind === 'passportPage' ? t('upload.passport.ok') : t('upload.pdf.ok');
  const picker = (label: string, variant: 'primary' | 'secondary', aria?: string) => (
    <FileButton variant={variant} size="sm" tap icon="upload" name="file" accept={props.accept.join(',')} onChange={onFile} aria-label={aria} id={state === 'done' ? undefined : `${props.id}-file`}>
      {label}
    </FileButton>
  );
  const hint = [props.hint, t('upload.requirements', { types, size }), props.sentToGovernment ? null : t('upload.notSent')].filter(Boolean).join(' ');

  let actions;
  if (state === 'uploading') actions = <Button variant="secondary" size="sm" tap onClick={() => xhr.current?.abort()}>{t('upload.cancel')}</Button>;
  else if (state === 'checking' || state === 'processing') actions = undefined;
  else if (state === 'done') actions = picker(t('upload.replace'), 'secondary', t('upload.replace.aria', { document: props.title, name: props.travelerName }));
  else if (state === 'failed')
    actions = (
      <>
        <Button variant="primary" size="sm" tap onClick={() => lastFile.current && upload(lastFile.current)}>{t('upload.tryAgain')}</Button>
        {picker(t('upload.chooseAnother'), 'secondary')}
      </>
    );
  else if (state === 'error') actions = picker(t('upload.chooseAnother'), 'primary');
  else actions = picker(t('upload.choose'), 'primary', t('upload.for', { document: props.title, name: props.travelerName }));

  return (
    <form method="post" action={props.action} encType="multipart/form-data" id={props.id} tabIndex={-1} onSubmit={(e) => e.preventDefault()}>
      <input type="hidden" name="applicationId" value={props.applicationId} />
      <input type="hidden" name="kind" value={props.kind} />
      <UploadTile
        state={state}
        title={state === 'uploading' && fileName ? fileName : props.title}
        hint={hint}
        thumb={props.kind === 'photo' ? 'person' : 'document'}
        progress={state === 'uploading' ? progress : undefined}
        progressLabel={state === 'uploading' ? t('upload.for', { document: props.title, name: props.travelerName }) : undefined}
        message={
          state === 'done' ? doneMessage
          : state === 'checking' ? t('upload.checking')
          : state === 'uploading' ? t('upload.uploading', { percent: String(progress) })
          : state === 'processing' ? t('upload.processing')
          : state === 'requested' ? t('upload.requested')
          : message
        }
        actions={
          <>
            {actions}
            <noscript>
              <button type="submit" className="dv-btn dv-btn--secondary dv-btn--sm">{t('upload.submit')}</button>
            </noscript>
          </>
        }
      />
    </form>
  );
}
