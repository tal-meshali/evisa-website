/* Browser-check page for the client components. Bundled by browser-check.mjs; not part of the package. */
import { useState } from 'react';
import { createRoot } from 'react-dom/client';
import { Button, CopyField, DialogBody, DialogFooter, DialogHeader, ModalDialog, PageShell, SiteHeader, TextField } from '../src/index';

function App() {
  const [open, setOpen] = useState(false);
  const [closed, setClosed] = useState(0);
  return (
    <PageShell>
      <SiteHeader
        brand="Discovery Visas"
        homeHref="#home"
        links={[{ href: '#destinations', label: 'Destinations' }, { href: '#pricing', label: 'Pricing' }]}
        account={{ href: '#trips', label: 'My trips' }}
      />
      <main className="dv-wrap dv-main">
        <Button id="opener" onClick={() => setOpen(true)}>Open dialog</Button>
        <p id="closed-count">{closed}</p>
        {open ? (
          <ModalDialog titleId="d-title" onClose={() => { setOpen(false); setClosed((n) => n + 1); }}>
            <DialogHeader titleId="d-title" title="Request info" />
            <DialogBody>
              <TextField id="d-field" label="Message" />
            </DialogBody>
            <DialogFooter><Button size="sm">Send</Button></DialogFooter>
          </ModalDialog>
        ) : null}
        <div id="copy">
          <CopyField label="Passport number" value="AB7654321" />
        </div>
      </main>
    </PageShell>
  );
}

createRoot(document.getElementById('root') as HTMLElement).render(<App />);
