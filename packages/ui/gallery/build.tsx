/* Builds gallery/index.html: every component in every state, light and dark side by side, in one file.
   Run: pnpm --filter @evisa/ui gallery */
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { renderToStaticMarkup } from 'react-dom/server';
import { ApplyTripScreen, ComponentSections, ConfirmationScreen, QueueScreen } from './sections';

const here = dirname(fileURLToPath(import.meta.url));
const styles = join(here, '..', 'src', 'styles');

/** Inline the three stylesheets in the order index.css imports them. */
function packageCss(): string {
  const index = readFileSync(join(styles, 'index.css'), 'utf8');
  const files = [...index.matchAll(/@import\s+'\.\/([\w.-]+)';/g)].map((m) => m[1] as string);
  return files.map((file) => readFileSync(join(styles, file), 'utf8')).join('\n');
}

/* Gallery-only chrome. Not part of the package. */
const galleryCss = `
html { background: #8a8f8a; }
body { background: transparent; }
.g-top { padding: 16px 24px; font: 500 14px/20px system-ui, sans-serif; color: #fff; }
.g-top h1 { margin: 0 0 4px; font-size: 20px; line-height: 28px; }
.g-top p { margin: 0; }
.g-themes { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; padding: 0 16px 16px; align-items: start; }
@media (max-width: 900px) { .g-themes { grid-template-columns: minmax(0, 1fr); padding: 0 0 16px; } .g-pane { padding: 16px; border-radius: 0; } .g-screens { padding: 0 0 32px; } }
.g-pane { padding: 24px; border-radius: 12px; min-width: 0; }
.g-pane > .g-label, .g-screens .g-label { margin: 0 0 16px; font: 600 12px/16px system-ui, sans-serif; letter-spacing: 0.08em; text-transform: uppercase; color: var(--ink-muted); }
.g-section { padding-block: 24px; border-top: 1px solid var(--border); }
.g-title { margin: 0 0 16px; font: 600 13px/18px ui-monospace, monospace; color: var(--ink-muted); }
.g-body { display: flex; flex-direction: column; gap: 16px; }
.g-bo { font-size: 14px; line-height: 20px; }
.g-narrow { max-width: 360px; }
.g-frame { border: 1px dashed var(--border-strong); border-radius: 8px; overflow: hidden; }
.g-frame .dv-app, .g-screen.dv-app, .g-screen.dv-shell { min-height: 0; }
.g-icons { display: grid; grid-template-columns: repeat(auto-fill, minmax(110px, 1fr)); gap: 12px; margin: 0; padding: 0; list-style: none; font-size: 12px; line-height: 16px; color: var(--ink-muted); }
.g-icons li { display: flex; align-items: center; gap: 8px; color: var(--ink); }
dialog.g-dialog { position: static; margin: 0; box-shadow: var(--shadow-md); border: 1px solid var(--border); }
.g-screens { display: grid; gap: 16px; padding: 0 16px 32px; }
.g-screens .g-label { color: #fff; margin: 16px 8px 0; }
.g-screen { border-radius: 12px; overflow: hidden; }
`;

const body = renderToStaticMarkup(
  <>
    <div className="g-top">
      <h1>@evisa/ui gallery</h1>
      <p>Every component in every state, rendered with react-dom/server and the package CSS. Light on the left, dark on the right. Whole screens follow below. Fonts fall back to system fonts here: the apps self-host Rubik and Frank Ruhl Libre from @fontsource-variable.</p>
    </div>
    <div className="g-themes">
      <div className="dv-page g-pane" data-theme="light">
        <p className="g-label">Light</p>
        <ComponentSections p="l" />
      </div>
      <div className="dv-page g-pane" data-theme="dark">
        <p className="g-label">Dark</p>
        <ComponentSections p="d" />
      </div>
    </div>
    <div className="g-screens">
      <p className="g-label">Screen: Apply, Trip (light)</p>
      <ApplyTripScreen p="sl" theme="light" />
      <p className="g-label">Screen: Apply, Trip (dark)</p>
      <ApplyTripScreen p="sd" theme="dark" />
      <p className="g-label">Screen: Confirmation (light)</p>
      <ConfirmationScreen theme="light" />
      <p className="g-label">Screen: Back office queue (light)</p>
      <QueueScreen theme="light" />
      <p className="g-label">Screen: Back office queue (dark)</p>
      <QueueScreen theme="dark" />
    </div>
  </>,
);

const html = `<!doctype html>
<html lang="en" data-theme="light">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>@evisa/ui gallery</title>
<style>
${packageCss()}
${galleryCss}
</style>
</head>
<body>
${body}
</body>
</html>
`;

const out = join(here, 'index.html');
writeFileSync(out, html);
console.log(`Wrote ${out} (${Math.round(html.length / 1024)} KB)`);
