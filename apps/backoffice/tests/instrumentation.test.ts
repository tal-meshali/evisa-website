import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const { ensureAutoFiler, ensureStatusWatcher } = vi.hoisted(() => ({ ensureAutoFiler: vi.fn(), ensureStatusWatcher: vi.fn() }));
vi.mock('../lib/browser-filing', () => ({ ensureAutoFiler, autoStartOn: () => false, browserFilingMode: () => 'off' }));
vi.mock('../lib/status-watcher', () => ({ ensureStatusWatcher, statusWatcherOn: () => false }));

import { register } from '../instrumentation';

describe('server start (instrumentation)', () => {
  const before = process.env.NEXT_RUNTIME;
  beforeEach(() => {
    vi.clearAllMocks();
    vi.spyOn(console, 'info').mockImplementation(() => undefined);
  });
  afterEach(() => {
    if (before === undefined) delete process.env.NEXT_RUNTIME;
    else process.env.NEXT_RUNTIME = before;
    vi.restoreAllMocks();
  });

  it('starts the automatic filer and the status watcher in the Node.js runtime', async () => {
    process.env.NEXT_RUNTIME = 'nodejs';
    await register();
    expect(ensureAutoFiler).toHaveBeenCalledTimes(1);
    expect(ensureStatusWatcher).toHaveBeenCalledTimes(1);
  });

  it('starts nothing in the edge runtime', async () => {
    process.env.NEXT_RUNTIME = 'edge';
    await register();
    expect(ensureAutoFiler).not.toHaveBeenCalled();
    expect(ensureStatusWatcher).not.toHaveBeenCalled();
  });
});
