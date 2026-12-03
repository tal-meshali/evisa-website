/* Browser checks that string tests cannot do: axe, hover colours, tap-target sizes, color-scheme,
   and the behaviour of the client components. Run: pnpm --filter @evisa/ui test:gallery
   Uses the Playwright that is already on the machine and Chromium only. No network. */
import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { after, before, describe, it } from 'node:test';
import { fileURLToPath, pathToFileURL } from 'node:url';

const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const { AxeBuilder } = require('@axe-core/playwright');
const esbuild = require('esbuild');

const here = dirname(fileURLToPath(import.meta.url));
const galleryUrl = pathToFileURL(join(here, 'index.html')).href;
const packageCss = ['theme.css', 'components.css', 'layout.css'].map((f) => readFileSync(join(here, '..', 'src', 'styles', f), 'utf8')).join('\n');

let browser;
let clientUrl;

/** Relative luminance contrast of two "rgb(r, g, b)" strings. */
function contrast(a, b) {
  const lum = (rgb) => {
    const [r, g, bl] = rgb.match(/[\d.]+/g).slice(0, 3).map((v) => {
      const c = Number(v) / 255;
      return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
    });
    return 0.2126 * r + 0.7152 * g + 0.0722 * bl;
  };
  const [hi, lo] = [lum(a), lum(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

before(async () => {
  browser = await chromium.launch();
  const dir = mkdtempSync(join(tmpdir(), 'evisa-ui-'));
  await esbuild.build({
    entryPoints: [join(here, 'client-entry.tsx')],
    bundle: true,
    outfile: join(dir, 'client.js'),
    jsx: 'automatic',
    define: { 'process.env.NODE_ENV': '"production"' },
    logLevel: 'silent',
  });
  writeFileSync(join(dir, 'client.css'), packageCss);
  writeFileSync(
    join(dir, 'index.html'),
    '<!doctype html><html lang="en" data-theme="light"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>client check</title><link rel="stylesheet" href="client.css"></head><body><div id="root"></div><script src="client.js"></script></body></html>',
  );
  clientUrl = pathToFileURL(join(dir, 'index.html')).href;
});

after(async () => {
  await browser?.close();
});

async function open(url, options = {}) {
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, ...options });
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  await page.goto(url);
  return { page, context, errors };
}

describe('gallery: accessibility (axe, WCAG 2.0 to 2.2 A and AA)', () => {
  for (const width of [1440, 390]) {
    it(`components have no violations at ${width}px`, async () => {
      const { page, context } = await open(galleryUrl, { viewport: { width, height: 900 } });
      // The gallery shows every component twice (light, dark) and whole screens below, so page-level
      // landmark and heading-order rules describe the gallery, not the components.
      const results = await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
        .include('.g-pane')
        .include('.g-screen')
        .disableRules(['landmark-unique', 'landmark-no-duplicate-banner', 'landmark-no-duplicate-contentinfo', 'landmark-no-duplicate-main', 'duplicate-id-aria'])
        .analyze();
      const summary = results.violations.map((v) => `${v.id} (${v.impact}): ${v.nodes.length} node(s), e.g. ${v.nodes[0].target.join(' ')}`);
      assert.deepEqual(summary, []);
      await context.close();
    });
  }
});

describe('gallery: visual states', () => {
  it('B1: a current link chip stays readable under the pointer, in both themes', async () => {
    const { page, context } = await open(galleryUrl);
    const chips = page.locator('a.dv-chip[aria-current]');
    const count = await chips.count();
    assert.ok(count >= 4, `expected current link chips in both panes, found ${count}`);
    for (let i = 0; i < count; i += 1) {
      const chip = chips.nth(i);
      await chip.scrollIntoViewIfNeeded();
      await chip.hover();
      const { color, background } = await chip.evaluate((el) => ({ color: getComputedStyle(el).color, background: getComputedStyle(el).backgroundColor }));
      assert.ok(contrast(color, background) >= 4.5, `chip ${i}: ${color} on ${background}`);
    }
    await context.close();
  });

  it('S7: traveler controls are at least 44px tall at 390px (links in running text excepted)', async () => {
    const { page, context } = await open(galleryUrl, { viewport: { width: 390, height: 844 } });
    const sizes = await page.evaluate(() => {
      const pick = (selector) => [...document.querySelectorAll(`.g-screen.dv-page ${selector}, .g-pane ${selector}`)].filter((el) => el.getClientRects().length);
      const rect = (el) => { const r = el.getBoundingClientRect(); return { w: Math.round(r.width), h: Math.round(r.height), text: (el.textContent || el.getAttribute('aria-label') || '').trim().slice(0, 30) }; };
      return {
        stepLinks: pick('.dv-step a').map(rect),
        faq: pick('.dv-faq > summary').map(rect),
        brand: pick('.dv-site-header__brand').map(rect),
        menu: pick('.dv-site-header__menu > summary').map(rect),
        account: pick('.dv-site-header__bar > a.dv-btn').map(rect),
      };
    });
    for (const [group, items] of Object.entries(sizes)) {
      assert.ok(items.length > 0, `no ${group} found`);
      for (const item of items) assert.ok(item.h >= 44, `${group} "${item.text}" is ${item.w}x${item.h}`);
    }
    for (const item of sizes.stepLinks) assert.ok(item.w >= 44, `step link "${item.text}" is ${item.w}px wide`);
    await context.close();
  });

  it('S7: the compact stepper row did not grow and the dots stay on the connector line', async () => {
    const { page, context } = await open(galleryUrl, { viewport: { width: 390, height: 844 } });
    const rows = await page.evaluate(() => [...document.querySelectorAll('.g-screen .dv-stepper ol')].map((ol) => {
      const dots = [...ol.querySelectorAll('.dv-step__dot')].map((d) => Math.round(d.getBoundingClientRect().top));
      return { height: Math.round(ol.getBoundingClientRect().height), dots };
    }));
    assert.ok(rows.length > 0);
    for (const row of rows) {
      assert.equal(row.height, 28);
      assert.equal(new Set(row.dots).size, 1, `dots at different heights: ${row.dots}`);
    }
    await context.close();
  });

  it('S9: a light subtree on a dark device uses the light colour scheme', async () => {
    const { page, context } = await open(galleryUrl, { colorScheme: 'dark' });
    await page.evaluate(() => document.documentElement.removeAttribute('data-theme'));
    const schemes = await page.evaluate(() => ({
      root: getComputedStyle(document.documentElement).colorScheme,
      light: getComputedStyle(document.querySelector('.g-pane[data-theme="light"]')).colorScheme,
      dark: getComputedStyle(document.querySelector('.g-pane[data-theme="dark"]')).colorScheme,
    }));
    assert.deepEqual(schemes, { root: 'dark', light: 'light', dark: 'dark' });
    await context.close();
  });

  it('S8: a long copy value wraps instead of scrolling', async () => {
    const { page, context } = await open(galleryUrl, { viewport: { width: 390, height: 844 } });
    const scrollers = await page.evaluate(() => [...document.querySelectorAll('.dv-copy__value')].filter((el) => el.scrollWidth > el.clientWidth + 1).length);
    assert.equal(scrollers, 0);
    await context.close();
  });

  it('no component overflows its pane sideways at 390px', async () => {
    const { page, context } = await open(galleryUrl, { viewport: { width: 390, height: 844 } });
    const wide = await page.evaluate(() => [...document.querySelectorAll('.g-pane .g-section')].filter((s) => s.scrollWidth > s.clientWidth + 1).map((s) => s.dataset.gallerySection));
    // The back-office shell is a desktop layout (known limit, see README)
    assert.deepEqual(wide.filter((name) => !name.startsWith('BackofficeNav')), []);
    await context.close();
  });

  it('the rendered gallery carries no style attribute', async () => {
    const { page, context } = await open(galleryUrl);
    assert.equal(await page.locator('[style]').count(), 0);
    await context.close();
  });
});

describe('client components', () => {
  it('ModalDialog opens modal, keeps the page from scrolling, closes on Escape and the close button, returns focus', async () => {
    const { page, context, errors } = await open(clientUrl);
    await page.click('#opener');
    assert.equal(await page.evaluate(() => document.querySelector('dialog.dv-dialog').matches(':modal')), true);
    assert.equal(await page.evaluate(() => getComputedStyle(document.documentElement).overflow), 'hidden');
    assert.equal(await page.evaluate(() => document.querySelector('dialog').contains(document.activeElement)), true);
    await page.keyboard.press('Escape');
    await page.waitForFunction(() => document.getElementById('closed-count').textContent === '1');
    assert.equal(await page.evaluate(() => document.activeElement.id), 'opener');
    await page.click('#opener');
    await page.click('dialog [aria-label="Close"]');
    await page.waitForFunction(() => document.getElementById('closed-count').textContent === '2');
    assert.equal(await page.evaluate(() => document.querySelector('dialog')), null);
    assert.equal(await page.evaluate(() => getComputedStyle(document.documentElement).overflow), 'visible');
    assert.deepEqual(errors, []);
    await context.close();
  });

  it('CopyField copies the exact value, says so, and keeps its name in step with its text', async () => {
    const { page, context } = await open(clientUrl);
    await page.evaluate(() => { window.__copied = []; Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText: async (t) => { window.__copied.push(t); } } }); });
    const button = page.getByRole('button', { name: 'Copy Passport number' });
    await button.click();
    assert.deepEqual(await page.evaluate(() => window.__copied), ['AB7654321']);
    await page.getByRole('button', { name: 'Copied Passport number' }).waitFor();
    assert.equal(await page.locator('#copy [role="status"]').textContent(), 'Copied Passport number');
    assert.equal(await page.locator('#copy .dv-copy').getAttribute('data-copied'), 'true');
    await context.close();
  });

  it('CopyField shows and announces a failed copy', async () => {
    const { page, context } = await open(clientUrl);
    await page.evaluate(() => Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText: async () => { throw new Error('denied'); } } }));
    await page.getByRole('button', { name: 'Copy Passport number' }).click();
    await page.getByRole('button', { name: 'Copy failed, select the text Passport number' }).waitFor();
    assert.equal(await page.locator('#copy .dv-copy').getAttribute('data-copied'), 'error');
    assert.equal(await page.locator('#copy [role="status"]').textContent(), 'Copy failed, select the text Passport number');
    // The failure stays until the next attempt; it does not quietly reset
    await page.waitForTimeout(2300);
    assert.equal(await page.locator('#copy .dv-copy').getAttribute('data-copied'), 'error');
    await context.close();
  });

  it('SiteHeader menu closes on Escape (focus back on the button), on a press outside and when a link is followed', async () => {
    const { page, context } = await open(clientUrl, { viewport: { width: 390, height: 844 } });
    const isOpen = () => page.evaluate(() => document.querySelector('.dv-site-header__menu').open);
    const summary = page.locator('.dv-site-header__menu > summary');
    await summary.click();
    assert.equal(await isOpen(), true);
    const rows = await page.evaluate(() => [...document.querySelectorAll('.dv-site-header__panel a')].map((a) => Math.round(a.getBoundingClientRect().height)));
    assert.ok(rows.every((h) => h >= 44), `menu rows ${rows}`);
    await page.keyboard.press('Escape');
    assert.equal(await isOpen(), false);
    assert.equal(await page.evaluate(() => document.activeElement.tagName), 'SUMMARY');
    await summary.click();
    await page.mouse.click(100, 600);
    assert.equal(await isOpen(), false);
    await summary.click();
    await page.locator('.dv-site-header__panel a').first().click();
    assert.equal(await isOpen(), false);
    await context.close();
  });

  it('SiteHeader menu still works without JavaScript', async () => {
    const context = await browser.newContext({ viewport: { width: 390, height: 844 }, javaScriptEnabled: false });
    const page = await context.newPage();
    await page.goto(galleryUrl);
    const menu = page.locator('.g-screen .dv-site-header__menu').first();
    await menu.locator('summary').click();
    assert.equal(await menu.getAttribute('open'), '');
    assert.equal(await menu.locator('.dv-site-header__panel a').first().isVisible(), true);
    await context.close();
  });
});
