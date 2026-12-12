/**
 * Server start (Tal 2026-12-12: only the CAPTCHA needs a person). Next.js calls `register()` once when the
 * server process starts, before it answers any request, in `next dev` and `next start` alike. It starts the
 * automatic Morocco filer and the mailbox status watcher here, so a paid and ready filing starts filing with
 * nobody signed in. Both are idempotent (one per process) and keep their own switches (BO_BROWSER_FILING,
 * BO_BROWSER_FILING_AUTO, BO_STATUS_WATCHER). The edge runtime never loads them (node APIs, 'server-only').
 */
export async function register(): Promise<void> {
  if (process.env.NEXT_RUNTIME !== 'nodejs') return;
  const { autoStartOn, browserFilingMode, ensureAutoFiler } = await import('./lib/browser-filing');
  const { ensureStatusWatcher, statusWatcherOn } = await import('./lib/status-watcher');
  ensureAutoFiler();
  ensureStatusWatcher();
  console.info(
    `[startup] automatic filer and status watcher started (filing: ${browserFilingMode()}, auto start: ${autoStartOn() ? 'on' : 'off'}, status watcher: ${statusWatcherOn() ? 'on' : 'off'})`,
  );
}
