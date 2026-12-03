/**
 * TEST ONLY. Starts the local Morocco mock (`<EVISA_MOCKS_DIR>/morocco-evisa-mock/server.py`, default
 * /mnt/project-files) in safe mode on a free port of 127.0.0.1, and stops it again.
 */
import { spawn, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import net from 'node:net';
import path from 'node:path';

const HOST = '127.0.0.1';
export const mockDir = () => path.join(process.env['EVISA_MOCKS_DIR'] || '/mnt/project-files', 'morocco-evisa-mock');

export function mockAvailable(): { ok: true } | { ok: false; reason: string } {
  const py = spawnSync('python3', ['--version']);
  if (py.error || py.status !== 0) return { ok: false, reason: 'python3 is not installed' };
  if (!fs.existsSync(path.join(mockDir(), 'server.py'))) return { ok: false, reason: `the mock is missing at ${mockDir()} (set EVISA_MOCKS_DIR)` };
  return { ok: true };
}

const freePort = () =>
  new Promise<number>((resolve, reject) => {
    const s = net.createServer();
    s.once('error', reject);
    s.listen(0, HOST, () => {
      const { port } = s.address() as net.AddressInfo;
      s.close(() => resolve(port));
    });
  });

export interface RunningMock { baseUrl: string; stop(): Promise<void> }

export async function startMock(): Promise<RunningMock> {
  const port = await freePort();
  const env: NodeJS.ProcessEnv = {};
  for (const [k, v] of Object.entries(process.env)) if (!k.startsWith('MOCK_')) env[k] = v;
  Object.assign(env, { MOCK_HOST: HOST, MOCK_PORT: String(port), MOCK_QUIET: '1', MOCK_DECIDE_SECONDS: '3600' });
  const child = spawn('python3', ['-I', path.join(mockDir(), 'server.py')], { env, stdio: ['ignore', 'ignore', 'pipe'] });
  let err = '';
  child.stderr?.on('data', (c: Buffer) => (err += c.toString()));
  const baseUrl = `http://${HOST}:${port}`;
  const deadline = Date.now() + 15_000;
  for (;;) {
    if (child.exitCode !== null) throw new Error(`mock exited: ${err.slice(0, 400)}`);
    try {
      const r = await fetch(`${baseUrl}/healthz`);
      const j = (await r.json()) as { ctf?: boolean };
      if (j.ctf !== false) throw new Error('the mock is not in safe mode');
      break;
    } catch (e) {
      if ((e as Error).message.includes('safe mode')) throw e;
      if (Date.now() > deadline) throw new Error('mock did not start');
      await new Promise((r) => setTimeout(r, 200));
    }
  }
  return {
    baseUrl,
    stop: () =>
      new Promise<void>((resolve) => {
        if (child.exitCode !== null) return resolve();
        child.once('exit', () => resolve());
        child.kill('SIGTERM');
      }),
  };
}
