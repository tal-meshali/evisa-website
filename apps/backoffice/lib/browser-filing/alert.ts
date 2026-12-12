/**
 * CAPTCHA alert (Tal 2026-12-12): when an automatic filing waits on the CAPTCHA, a short push goes to the staff
 * phones through an ntfy-compatible endpoint (BO_ALERT_NTFY_URL, for example https://ntfy.sh/<private topic>).
 * Plain-text body, Title and Click headers. Ids and the back office link only: never a traveler value.
 * Unset = no push, the alert is only logged. A failed push never stops the run.
 */
export interface CaptchaAlert {
  title: string;
  body: string;
  click: string;
}

export function captchaAlert(a: { country: string; orderNo: string; applicationId: string; backofficeUrl: string }): CaptchaAlert {
  const click = `${a.backofficeUrl.replace(/\/+$/, '')}/orders/${encodeURIComponent(a.orderNo)}/${encodeURIComponent(a.applicationId)}`;
  return {
    title: 'CAPTCHA waiting',
    body: `CAPTCHA waiting: ${a.country} request ${a.orderNo}, open ${click}`,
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
