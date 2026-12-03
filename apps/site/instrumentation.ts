/**
 * Start-up checks (review S8): in production the server refuses to start when a setting it cannot run safely
 * without is missing, instead of falling back to a development value. Runs once when the server starts, not
 * during `next build`. The Node-only part lives in instrumentation-node.ts so the edge bundle never sees `pg`.
 */
export async function register() {
  if (process.env.NEXT_RUNTIME === 'nodejs') {
    const { checkProductionStart } = await import('./instrumentation-node');
    await checkProductionStart();
  }
}
