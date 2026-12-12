/** The CAPTCHA push (lib/browser-filing/alert.ts). No network: fetch is a stub. */
import { describe, expect, it } from 'vitest';
import { alertLinkBase, captchaAlert, sendAlert } from '@/lib/browser-filing/alert';

const FILING = '7d9c1a52-3a43-4a8e-9a55-0c1f8f1b2a10';
const alert = captchaAlert({ country: 'Morocco', orderNo: 'EV-1001', filingId: FILING, linkBase: 'http://bo.test/' });

describe('CAPTCHA alert', () => {
  it('says which request and links to the phone page that solves it, with ids only', () => {
    expect(alert.click).toBe(`http://bo.test/filings/${FILING}/captcha`);
    expect(alert.body).toBe(`CAPTCHA waiting: Morocco request EV-1001. Solve it from your phone: http://bo.test/filings/${FILING}/captcha`);
    expect(alert.title).toBe('CAPTCHA waiting');
  });

  it('links from BO_ALERT_LINK_BASE when set, else BACKOFFICE_URL, else localhost', () => {
    expect(alertLinkBase({ BO_ALERT_LINK_BASE: 'http://192.168.1.20:3001/', BACKOFFICE_URL: 'http://localhost:3001' })).toBe('http://192.168.1.20:3001');
    expect(alertLinkBase({ BO_ALERT_LINK_BASE: '  ', BACKOFFICE_URL: 'https://bo.example.test' })).toBe('https://bo.example.test');
    expect(alertLinkBase({ BO_ALERT_LINK_BASE: 'javascript:alert(1)', BACKOFFICE_URL: 'not a url' })).toBe('http://localhost:3001');
    expect(alertLinkBase({})).toBe('http://localhost:3001');
    expect(captchaAlert({ country: 'Morocco', orderNo: 'EV-1', filingId: FILING, linkBase: alertLinkBase({ BO_ALERT_LINK_BASE: 'http://10.0.0.5:3001' }) }).click).toBe(`http://10.0.0.5:3001/filings/${FILING}/captcha`);
  });

  it('posts a plain-text body with Title and Click headers', async () => {
    const calls: Array<{ url: string; init: RequestInit }> = [];
    const fake = (async (url: string, init: RequestInit) => { calls.push({ url, init }); return new Response('ok'); }) as unknown as typeof fetch;
    expect(await sendAlert(alert, { url: 'https://ntfy.test/topic', fetch: fake, log: () => undefined })).toBe('sent');
    const h = calls[0]!.init.headers as Record<string, string>;
    expect(calls[0]!.url).toBe('https://ntfy.test/topic');
    expect(calls[0]!.init.body).toBe(alert.body);
    expect(h['Title']).toBe('CAPTCHA waiting');
    expect(h['Click']).toBe(alert.click);
  });

  it('only logs when no URL is set, and never throws on a failed push', async () => {
    const lines: string[] = [];
    expect(await sendAlert(alert, { url: '', log: (l) => lines.push(l) })).toBe('logged');
    expect(lines[0]).toContain('CAPTCHA waiting');
    const down = (async () => { throw new TypeError('network'); }) as unknown as typeof fetch;
    expect(await sendAlert(alert, { url: 'https://ntfy.test/t', fetch: down, log: () => undefined })).toBe('failed');
    const refused = (async () => new Response('no', { status: 429 })) as unknown as typeof fetch;
    expect(await sendAlert(alert, { url: 'https://ntfy.test/t', fetch: refused, log: () => undefined })).toBe('failed');
  });
});
