'use client';

import { useState } from 'react';
import { Button } from '@evisa/ui';

/** Ten recovery codes, shown once, with copy and download. The codes stay in the page: nothing is stored in the browser. */
export function RecoveryCodes({ codes, labels }: { codes: string[]; labels: { copy: string; download: string; copied: string } }) {
  const [copied, setCopied] = useState(false);
  const all = codes.join('\n');
  const download = () => {
    const url = URL.createObjectURL(new Blob([`${all}\n`], { type: 'text/plain' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = 'back-office-recovery-codes.txt';
    a.click();
    URL.revokeObjectURL(url);
  };
  return (
    <div className="bo-stack">
      <ul className="bo-codes" data-testid="recovery-codes" translate="no">
        {codes.map((c) => <li key={c}>{c}</li>)}
      </ul>
      <div className="bo-row">
        <Button variant="secondary" size="sm" onClick={() => navigator.clipboard.writeText(all).then(() => setCopied(true), () => setCopied(false))}>{labels.copy}</Button>
        <Button variant="secondary" size="sm" onClick={download}>{labels.download}</Button>
        <span role="status" className="bo-muted">{copied ? labels.copied : ''}</span>
      </div>
    </div>
  );
}
