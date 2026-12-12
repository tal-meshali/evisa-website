/**
 * CAPTCHA alert (Tal 2026-12-12): when an automatic filing waits on the CAPTCHA, a short push goes to the staff
 * phones through an ntfy-compatible endpoint (BO_ALERT_NTFY_URL, for example https://ntfy.sh/<private topic>).
 * Plain-text body, Title and Click headers. Ids and the back office link only: never a traveler value. The link
 * opens the live CAPTCHA page (`/filings/<id>/captcha`, Solve from phone).
 * Unset = no push, the alert is only logged. A failed push never stops the run.
 */
export interface CaptchaAlert {
  title: string;
  body: string;
  click: string;
}

/**
 * Where the push's link points (Tal 2026-12-12): BO_ALERT_LINK_BASE when set (an address the phone reaches,
 * for example http://192.168.1.20:3001 on the office Wi-Fi), else BACKOFFICE_URL, else http://localhost:3001.
 * Only an http(s) base is used; anything else falls back.
 */
export function alertLinkBase(env: Record<string, string | undefined> = process.env): string {
  for (const v of [env.BO_ALERT_LINK_BASE, env.BACKOFFICE_URL]) {
    const s = (v ?? '').trim();
    if (!s) continue;
    try {
      const u = new URL(s);
      if (u.protocol === 'http:' || u.protocol === 'https:') return s.replace(/\/+$/, '');
    } catch {
      /* not a URL: the next one */
    }
  }
  return 'http://localhost:3001';
}

/** The push links to the phone page that solves the CAPTCHA of this filing's run (`/filings/<id>/captcha`). */
export function captchaAlert(a: { country: string; orderNo: string; filingId: string; linkBase: string }): CaptchaAlert {
  const click = `${a.linkBase.replace(/\/+$/, '')}/filings/${encodeURIComponent(a.filingId)}/captcha`;
  return {
    title: 'CAPTCHA waiting',
    body: `CAPTCHA waiting: ${a.country} request ${a.orderNo}. Solve it from your phone: ${click}`,
    click,
  };
}

export async function sendAlert(
  alert: CaptchaAlert,
  opts: { url?: string; fetch?: typeof fetch; log?: (line: string) => void } = {},
): Promise<'sent' | 'logged' | 'failed'> {
  const url = (opts.url ?? process.env.BO_ALERT_NTFY_URL ?? '').trim();
  const log = opts.log ?? ((line: string) => console.info(line));
  log(`[alert] ${alert.body}`);
  if (!url) return 'logged';
  try {
    const res = await (opts.fetch ?? fetch)(url, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain; charset=utf-8', Title: alert.title, Click: alert.click, Tags: 'warning', Priority: 'high' },
      body: alert.body,
      signal: AbortSignal.timeout(10_000),
    });
    if (!res.ok) { log(`[alert] push refused: HTTP ${res.status}`); return 'failed'; }
    return 'sent';
  } catch (e) {
    log(`[alert] push failed: ${(e as Error).name}`);
    return 'failed';
  }
}
