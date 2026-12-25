/**
 * A careful hand on one portal page. Every action first checks that the page is still the one the driver was
 * built for (form-change detection), then reads the value back. Anything unexpected stops the run with
 * `StopRun`: the browser stays open on that page, a banner says why, and a person takes over.
 *
 * Hand-offs (CAPTCHA, payment, a page not yet confirmed, a portal error) show a banner in the same browser
 * and wait until the person has moved the page on. The runner never types in a CAPTCHA or a card field.
 */
import fs from 'node:fs';
import path from 'node:path';
import type { Locator, Page } from 'playwright-core';
import type { HandoffKind, RunEvent, RunHooks, StopReason } from './types';

export class StopRun extends Error {
  constructor(
    readonly reason: StopReason,
    readonly step: string,
    readonly detail: string,
  ) {
    super(`${reason} at ${step}: ${detail}`);
    this.name = 'StopRun';
  }
}

/** A thing the page must have for the driver to act on it. */
export type Expect =
  | { selector: string; what: string; count?: number; min?: number }
  | { selector: string; what: string; options: readonly string[]; by: 'value' | 'label' };

export interface PortalOptions {
  /** Hosts the run may act on (exact, or a subdomain of one). Leaving them stops the run. */
  allowedHosts: readonly string[];
  hooks: RunHooks;
  signal?: AbortSignal;
  /** How long a person has for a hand-off (CAPTCHA, a page to do by hand). Default 30 minutes. */
  handoffTimeoutMs?: number;
  /** How long the portal has to answer a click. Default 60 seconds. */
  stepTimeoutMs?: number;
  /** Where to write screenshots (they show passport data). None: no screenshot is written. */
  screenshotDir?: string;
  /** Prefix for screenshot names. */
  label?: string;
}

const BANNER_ID = 'evisa-runner-banner';
const TONES = {
  info: ['#0b3d91', '#ffffff'],
  person: ['#ffd84d', '#1a1a1a'],
  stop: ['#b00020', '#ffffff'],
} as const;
export type Tone = keyof typeof TONES;

/**
 * Where the portal puts its own messages (AngularJS + Bootstrap): toasts, a field's help text, ng-messages and
 * danger alerts. Seen live 2026-12-12: `.toast` ("Technical error occurred, please refresh the page and try
 * again") and `.help-block` ("The validity of your passport must be greater than 90 days").
 */
export const PORTAL_MESSAGE_SELECTOR = '.toast, .help-block, [ng-messages] > *, .alert-danger';
/** A portal message that means the portal itself failed (try again later), not that it refused our data. */
export const PORTAL_TECHNICAL_ERROR = /technical error|please refresh the page|try again later|service (is )?(temporarily )?unavailable/i;

/** The portal's own words as quoted in a stop: whitespace collapsed, trimmed, at most `max` characters. */
export function quotePortal(text: string, max = 250): string {
  const t = text.replace(/\s+/g, ' ').trim();
  return t.length > max ? `${t.slice(0, max - 1).trimEnd()}…` : t;
}

export function hostAllowed(url: string, allowed: readonly string[]): boolean {
  let host: string;
  try {
    host = new URL(url).hostname.toLowerCase();
  } catch {
    return false;
  }
  if (url.startsWith('about:')) return true;
  return allowed.some((a) => host === a || host.endsWith(`.${a}`));
}

export class Portal {
  step = 'start';
  readonly screenshots: string[] = [];
  private shotNo = 0;
  readonly handoffTimeoutMs: number;
  readonly stepTimeoutMs: number;

  constructor(
    readonly page: Page,
    readonly opts: PortalOptions,
  ) {
    this.handoffTimeoutMs = opts.handoffTimeoutMs ?? 30 * 60_000;
    this.stepTimeoutMs = opts.stepTimeoutMs ?? 60_000;
  }

  async emit(e: RunEvent): Promise<void> {
    try {
      await this.opts.hooks.event?.(e);
    } catch {
      /* a reporting failure never stops the run */
    }
  }

  async begin(step: string): Promise<void> {
    this.checkAborted();
    this.step = step;
    await this.emit({ type: 'step', step, state: 'started' });
    await this.banner(`Automatic filing: ${step}. Please don't type in this window.`, 'info');
  }

  async end(): Promise<void> {
    await this.emit({ type: 'step', step: this.step, state: 'done' });
  }

  stop(reason: StopReason, detail: string): never {
    throw new StopRun(reason, this.step, detail);
  }

  checkAborted(): void {
    if (this.opts.signal?.aborted) this.stop('closed', 'the run was cancelled');
    if (this.page.isClosed()) this.stop('closed', 'the browser was closed');
  }

  /** The run acts only on the portal's own hosts. */
  onPortal(): void {
    this.checkAborted();
    const url = this.page.url();
    if (!hostAllowed(url, this.opts.allowedHosts)) this.stop('offPortal', `the browser is on ${safeOrigin(url)}, not on the portal`);
  }

  /** Visible matches only: pages keep hidden copies of fields (other steps, templates) in the DOM. */
  find(selector: string) {
    return this.page.locator(selector).filter({ visible: true });
  }

  /**
   * The portal's visible messages (see PORTAL_MESSAGE_SELECTOR), on the page or inside `within`: quoted,
   * without empties and duplicates (the portal stacks the same toast several times). Read only.
   */
  async portalMessages(within?: Locator): Promise<string[]> {
    const loc = (within ?? this.page).locator(PORTAL_MESSAGE_SELECTOR).filter({ visible: true });
    const texts = await loc.allTextContents().catch(() => [] as string[]);
    return [...new Set(texts.map((t) => quotePortal(t)).filter(Boolean))];
  }

  /** The visible technical-error message (a toast or an alert), or null. */
  async technicalError(): Promise<string | null> {
    return (await this.portalMessages()).find((m) => PORTAL_TECHNICAL_ERROR.test(m)) ?? null;
  }

  // ------------------------------------------------------------ form-change detection

  /** Stops with `formChanged` unless every expectation holds. Lists everything that is off, not only the first. */
  async expectPage(what: string, expects: readonly Expect[], timeoutMs = this.stepTimeoutMs): Promise<void> {
    this.onPortal();
    const first = expects[0];
    if (first) await this.find(first.selector).first().waitFor({ state: 'visible', timeout: timeoutMs }).catch(() => undefined);
    // Lists are filled asynchronously (Angular fetches them after the page shows), so re-check until they settle.
    const deadline = Date.now() + Math.min(timeoutMs, 20_000);
    let problems = await this.pageProblems(expects);
    while (problems.length && Date.now() < deadline) {
      await this.page.waitForTimeout(500);
      problems = await this.pageProblems(expects);
    }
    if (problems.length) this.stop('formChanged', `${what}: ${problems.join('; ')}`);
  }

  private async pageProblems(expects: readonly Expect[]): Promise<string[]> {
    const problems: string[] = [];
    for (const e of expects) {
      const loc = this.find(e.selector);
      const n = await loc.count();
      if ('options' in e) {
        if (n !== 1) { problems.push(`${e.what}: ${n === 0 ? 'missing' : `${n} matches`}`); continue; }
        const have = await loc.evaluate((el, by) => [...(el as HTMLSelectElement).options].map((o) => (by === 'value' ? o.value : o.text).trim().toUpperCase()), e.by);
        const lacking = e.options.filter((o) => !have.includes(o.trim().toUpperCase()));
        if (lacking.length) problems.push(`${e.what}: option ${lacking.map((x) => `"${x}"`).join(', ')} not offered`);
        continue;
      }
      if (e.count !== undefined && n !== e.count) problems.push(`${e.what}: expected ${e.count}, found ${n}`);
      else if (e.min !== undefined && n < e.min) problems.push(`${e.what}: expected at least ${e.min}, found ${n}`);
      else if (e.count === undefined && e.min === undefined && n !== 1) problems.push(`${e.what}: ${n === 0 ? 'missing' : `${n} matches`}`);
    }
    return problems;
  }

  private async one(selector: string, what: string, visible = true) {
    this.onPortal();
    const loc = visible ? this.find(selector) : this.page.locator(selector);
    const n = await loc.count();
    if (n !== 1) this.stop('formChanged', `${what}: ${n === 0 ? 'missing' : `${n} matches`}`);
    return loc;
  }

  // ------------------------------------------------------------ actions (each one checked and read back)

  async fill(selector: string, value: string, what: string): Promise<void> {
    const loc = await this.one(selector, what);
    if (!(await loc.isEditable())) this.stop('formChanged', `${what}: the field cannot be typed in`);
    await loc.fill(value);
    const back = await loc.inputValue();
    if (back.trim() !== value.trim()) this.stop('formChanged', `${what}: the field did not keep the value`);
  }

  /**
   * Sets a value without focusing the field (the live portal's date pickers: focusing one opened a
   * password-manager popup that locked the tab), then fires the events AngularJS listens to.
   */
  async setQuietly(selector: string, value: string, what: string): Promise<void> {
    const loc = await this.one(selector, what);
    await loc.evaluate((el, v) => {
      const input = el as HTMLInputElement;
      const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')?.set;
      setter ? setter.call(input, v) : (input.value = v);
      input.dispatchEvent(new Event('input', { bubbles: true }));
      input.dispatchEvent(new Event('change', { bubbles: true }));
      input.dispatchEvent(new Event('blur', { bubbles: true }));
    }, value);
    if ((await loc.inputValue()).trim() !== value.trim()) this.stop('formChanged', `${what}: the field did not keep the value`);
  }

  async select(selector: string, pick: { value: string } | { label: string }, what: string): Promise<void> {
    const loc = await this.one(selector, what);
    const options = await loc.evaluate((el) => [...(el as HTMLSelectElement).options].map((o) => ({ value: o.value, label: o.text.trim() })));
    const want = 'value' in pick ? pick.value : pick.label.trim().toUpperCase();
    const hit = options.find((o) => ('value' in pick ? o.value === want : o.label.toUpperCase() === want));
    if (!hit) this.stop('formChanged', `${what}: option "${'value' in pick ? pick.value : pick.label}" not offered`);
    await loc.selectOption({ value: hit.value });
    if ((await loc.inputValue()) !== hit.value) this.stop('formChanged', `${what}: the list did not keep the choice`);
  }

  async tick(selector: string, what: string): Promise<void> {
    const loc = await this.one(selector, what);
    if ((await loc.getAttribute('type')) !== 'checkbox') this.stop('formChanged', `${what}: not a checkbox any more`);
    if (!(await loc.isChecked())) await loc.click();
    if (!(await loc.isChecked())) this.stop('formChanged', `${what}: the box did not stay ticked`);
  }

  /** Ticks every box matched by `selector`; the count must be exactly `count`. */
  async tickAll(selector: string, count: number, what: string): Promise<void> {
    this.onPortal();
    const boxes = this.find(selector);
    const n = await boxes.count();
    if (n !== count) this.stop('formChanged', `${what}: expected ${count} boxes, found ${n}`);
    for (let i = 0; i < n; i++) {
      const b = boxes.nth(i);
      if (!(await b.isChecked())) await b.click();
      if (!(await b.isChecked())) this.stop('formChanged', `${what}: box ${i + 1} did not stay ticked`);
    }
  }

  async upload(selector: string, file: string, what: string): Promise<void> {
    const loc = await this.one(selector, what, false); // file inputs are often hidden behind a button
    if ((await loc.getAttribute('type')) !== 'file') this.stop('formChanged', `${what}: not a file input any more`);
    if (!fs.existsSync(file)) this.stop('badInput', `${what}: the prepared file is missing`);
    // Emptied first (no event): Chromium reports no change when the same input gets the same path again.
    await loc.evaluate((el) => { (el as HTMLInputElement).value = ''; });
    await loc.setInputFiles(file);
  }

  async click(selector: string, what: string): Promise<void> {
    const loc = await this.one(selector, what);
    if (!(await loc.isEnabled())) this.stop('formChanged', `${what}: the button is disabled`);
    await loc.click();
  }

  /**
   * After a click: waits for `next` (the page the driver expects) or `error` (the portal's own message).
   * A portal message is handed to the person (they fix the page and move on); no answer at all is a form change.
   */
  async advance(next: string, error: string | null, what: string): Promise<void> {
    const r = await Promise.race([
      this.find(next).first().waitFor({ state: 'visible', timeout: this.stepTimeoutMs }).then(() => 'next' as const),
      error
        ? this.find(error).filter({ hasText: /\S/ }).first().waitFor({ state: 'visible', timeout: this.stepTimeoutMs }).then(() => 'error' as const)
        : new Promise<never>(() => undefined),
    ]).catch(() => 'none' as const);
    if (r === 'next') return;
    if (r === 'none') this.stop('formChanged', `${what}: the portal did not move on to the expected page`);
    const message = ((await this.page.locator(error!).first().textContent()) ?? '').trim().slice(0, 300);
    await this.handoff('portalError', `The portal did not accept "${what}": ${message}. Correct it on this page and continue; the run goes on from the next page.`, async () => (await this.find(next).count()) > 0);
  }

  // ------------------------------------------------------------ hand-offs

  /** Shows a banner and waits until `until()` is true (polled every second). */
  async handoff(kind: HandoffKind, message: string, until: () => Promise<boolean>, timeoutMs = this.handoffTimeoutMs): Promise<void> {
    // The banner is up before anyone is told it is their turn.
    await this.banner(`YOUR TURN: ${message}`, 'person');
    await this.emit({ type: 'handoff', kind, step: this.step, state: 'waiting', message });
    const deadline = Date.now() + timeoutMs;
    for (;;) {
      this.checkAborted();
      await this.banner(`YOUR TURN: ${message}`, 'person');
      if (await until().catch(() => false)) break;
      if (Date.now() > deadline) this.stop('timeout', `nobody finished the ${kind} step in ${Math.round(timeoutMs / 60_000)} minutes`);
      await this.page.waitForTimeout(1000).catch(() => this.checkAborted());
    }
    await this.emit({ type: 'handoff', kind, step: this.step, state: 'done', message });
    await this.banner(`Automatic filing: ${this.step}. Please don't type in this window.`, 'info');
  }

  /** A banner at the top of the portal page. Display only: it takes no clicks and is not part of the form. */
  async banner(text: string, tone: Tone): Promise<void> {
    if (this.page.isClosed()) return;
    const [bg, fg] = TONES[tone];
    await this.page
      .evaluate(
        ({ id, text, bg, fg }) => {
          let el = document.getElementById(id);
          if (!el) {
            el = document.createElement('div');
            el.id = id;
            el.setAttribute('role', 'status');
            el.setAttribute('aria-live', 'polite');
            document.documentElement.appendChild(el);
          }
          el.textContent = text;
          el.style.cssText = `position:fixed;left:0;right:0;bottom:0;z-index:2147483647;padding:10px 16px;font:600 15px/1.4 system-ui,sans-serif;background:${bg};color:${fg};pointer-events:none;box-shadow:0 -2px 8px rgba(0,0,0,.25)`;
        },
        { id: BANNER_ID, text, bg, fg },
      )
      .catch(() => undefined);
  }

  async shot(name: string): Promise<void> {
    const dir = this.opts.screenshotDir;
    if (!dir || this.page.isClosed()) return;
    fs.mkdirSync(dir, { recursive: true });
    const file = `${String(++this.shotNo).padStart(2, '0')}-${this.opts.label ? `${this.opts.label}-` : ''}${name}.png`;
    await this.page.screenshot({ path: path.join(dir, file), fullPage: true }).then(() => this.screenshots.push(file)).catch(() => undefined);
  }
}

/** Any error of a run as a stop: a closed browser, or something unexpected on the current step. */
export function asStop(p: Portal, e: unknown): StopRun {
  if (e instanceof StopRun) return e;
  if (p.page.isClosed()) return new StopRun('closed', p.step, 'the browser was closed');
  return new StopRun('formChanged', p.step, `unexpected: ${String((e as Error)?.message ?? e).split('\n')[0]!.slice(0, 200)}`);
}

function safeOrigin(url: string): string {
  try {
    return new URL(url).origin;
  } catch {
    return 'an unknown page';
  }
}
