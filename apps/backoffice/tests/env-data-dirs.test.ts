/** The back office resolves relative data directories against the repo root, like the site and the db scripts. */
import { join, resolve } from 'node:path';
import { afterEach, describe, expect, it, vi } from 'vitest';

const ROOT = resolve(import.meta.dirname, '..', '..', '..');
const KEYS = ['FILE_STORE_DIR', 'MAIL_OUTBOX_DIR', 'BO_AGENCY_MAILBOX_DIR'] as const;
const saved = Object.fromEntries(KEYS.map((k) => [k, process.env[k]]));

async function envWith(values: Partial<Record<(typeof KEYS)[number], string>>) {
  for (const k of KEYS) delete process.env[k];
  Object.assign(process.env, values);
  vi.resetModules();
  return (await import('@/lib/env')).ENV;
}

afterEach(() => {
  for (const k of KEYS) if (saved[k] === undefined) delete process.env[k]; else process.env[k] = saved[k];
});

describe('back office data directories', () => {
  it('relative values are under the repo root (not packages/db)', async () => {
    const env = await envWith({ FILE_STORE_DIR: '.data/files', MAIL_OUTBOX_DIR: '.data/outbox' });
    expect(env.fileStoreDir).toBe(join(ROOT, '.data', 'files'));
    expect(env.mailOutboxDir).toBe(join(ROOT, '.data', 'outbox'));
  });

  it('absolute values are kept', async () => {
    const env = await envWith({ FILE_STORE_DIR: '/srv/evisa/files', MAIL_OUTBOX_DIR: '/srv/evisa/outbox' });
    expect(env.fileStoreDir).toBe('/srv/evisa/files');
    expect(env.mailOutboxDir).toBe('/srv/evisa/outbox');
  });

  it('unset values default under the repo root', async () => {
    const env = await envWith({});
    expect(env.fileStoreDir).toBe(join(ROOT, '.data', 'files'));
    expect(env.mailOutboxDir).toBe(join(ROOT, '.data', 'outbox'));
  });
});
