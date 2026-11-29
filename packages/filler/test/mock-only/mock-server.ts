/**
 * MOCK-ONLY TEST CODE. Starts one of the local mock portals (`/mnt/project-files/<name>-mock/server.py`)
 * as a child process on a free port of 127.0.0.1, in SAFE mode, and stops it again.
 *
 *  - Host is always 127.0.0.1; the mock's CTF and relaxed-identity switches are removed from the
 *    environment, and safe mode is checked before a test runs.
 *  - `mockAvailability()` says why the contract tests must be skipped (no python3, no mock folder).
 *  - Set `EVISA_MOCKS_DIR` when the mocks live somewhere else than `/mnt/project-files`.
 */
import { spawn, spawnSync, type ChildProcess } from 'node:child_process';
import fs from 'node:fs';
import net from 'node:net';
import path from 'node:path';
import { mockRequest } from './loopback-http';

export type MockCountry = 'LK' | 'MA' | 'VN';

const FOLDER: Record<MockCountry, string> = { LK: 'srilanka-eta-mock', MA: 'morocco-evisa-mock', VN: 'vietnam-evisa-mock' };
const HOST = '127.0.0.1';

export function mocksDir(): string {
  return process.env['EVISA_MOCKS_DIR'] || '/mnt/project-files';
}

export function mockAvailability(country: MockCountry): { ok: true; script: string } | { ok: false; reason: string } {
  const py = spawnSync('python3', ['--version'], { encoding: 'utf8' });
  if (py.error || py.status !== 0) return { ok: false, reason: 'python3 is not installed' };
  const script = path.join(mocksDir(), FOLDER[country], 'server.py');
  if (!fs.existsSync(script)) return { ok: false, reason: `the mock is missing: ${script} (set EVISA_MOCKS_DIR)` };
  return { ok: true, script };
}

function freePort(): Promise<number> {
  return new Promise((resolve, reject) => {
    const srv = net.createServer();
    srv.once('error', reject);
    srv.listen(0, HOST, () => {
      const { port } = srv.address() as net.AddressInfo;
      srv.close(() => resolve(port));
    });
  });
}

export interface RunningMock {
  country: MockCountry;
  baseUrl: string;
  /** VN only: the answer the mock was told to accept instead of its CAPTCHA (`MOCK_CAPTCHA_BYPASS`). */
  captchaBypass: string;
  stop(): Promise<void>;
}

async function safeModeProblem(country: MockCountry, baseUrl: string): Promise<string | null> {
  if (country === 'LK') {
    const r = await mockRequest(`${baseUrl}/healthz`);
    return r.json?.mode === 'safe' ? null : 'the Sri Lanka mock is not in safe mode';
  }
  if (country === 'MA') {
    const r = await mockRequest(`${baseUrl}/healthz`);
    return r.json?.ctf === false ? null : 'the Morocco mock is not in safe mode';
  }
  const r = await mockRequest(`${baseUrl}/api/v1/captcha`);
  return r.status === 200 && !('debugHint' in (r.json ?? {})) ? null : 'the Vietnam mock is not in faithful mode';
}

export async function startMock(country: MockCountry): Promise<RunningMock> {
  const available = mockAvailability(country);
  if (!available.ok) throw new Error(available.reason);
  const port = await freePort();
  const env: NodeJS.ProcessEnv = {};
  for (const [k, v] of Object.entries(process.env)) if (!k.startsWith('MOCK_')) env[k] = v;
  const captchaBypass = `bypass-${Math.random().toString(36).slice(2)}`;
  Object.assign(env, { MOCK_HOST: HOST, MOCK_PORT: String(port), MOCK_QUIET: '1', MOCK_DECIDE_SECONDS: '3600' });
  if (country === 'VN') env['MOCK_CAPTCHA_BYPASS'] = captchaBypass; // documented in the mock's README, for scripts
  // -I: isolated mode, so nothing but the standard library is imported.
  const child: ChildProcess = spawn('python3', ['-I', available.script], { env, stdio: ['ignore', 'ignore', 'pipe'] });
  let stderr = '';
  child.stderr?.on('data', (c: Buffer) => (stderr += c.toString()));
  const stop = () =>
    new Promise<void>((resolve) => {
      if (child.exitCode !== null) return resolve();
      child.once('exit', () => resolve());
      child.kill('SIGTERM');
      setTimeout(() => child.kill('SIGKILL'), 2000).unref();
    });

  const baseUrl = `http://${HOST}:${port}`;
  const deadline = Date.now() + 15_000;
  for (;;) {
    if (child.exitCode !== null) throw new Error(`The ${country} mock exited at once: ${stderr.slice(0, 500)}`);
    try {
      const r = await mockRequest(`${baseUrl}/`);
      if (r.status === 200) break;
    } catch {
      /* not listening yet */
    }
    if (Date.now() > deadline) {
      await stop();
      throw new Error(`The ${country} mock did not start on ${baseUrl}: ${stderr.slice(0, 500)}`);
    }
    await new Promise((r) => setTimeout(r, 100));
  }
  const problem = await safeModeProblem(country, baseUrl);
  if (problem) {
    await stop();
    throw new Error(problem);
  }
  return { country, baseUrl, captchaBypass, stop };
}
