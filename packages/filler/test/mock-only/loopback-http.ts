/**
 * MOCK-ONLY TEST CODE. A tiny HTTP client that can reach 127.0.0.1 / localhost and nothing else.
 * It uses `node:http` directly (no proxy, no redirects, no TLS) and refuses every other URL before a
 * socket is opened. `localhost` is connected as 127.0.0.1, so no name lookup happens. Nothing in `src`
 * imports this.
 *
 * It also refuses, before any socket exists, every request a person's step owns on the mocks: the
 * confirm, submit, payment and decision endpoints (`FILING_PATH_DENYLIST`), and any JSON body that
 * ticks a `declaration`. So a later edit to a contract test cannot file, confirm or pay by accident.
 */
import http from 'node:http';
import { assertLoopbackUrl } from '../../src/loopback';

export interface MockResponse {
  status: number;
  headers: http.IncomingHttpHeaders;
  text: string;
  json: any;
}

export interface MockRequest {
  method?: 'GET' | 'POST' | 'PUT';
  json?: unknown;
  /** Raw body with its content type (multipart uploads). */
  raw?: { body: Buffer; contentType: string };
  headers?: Record<string, string>;
}

/**
 * Paths on the three mocks that file, confirm, pay or decide an application (and a few generic names
 * for the same), matched against each path segment. The Vietnam mock's form call
 * (`POST /api/v1/applications`) is also its declaration and submit; it is let through only with
 * `declaration: false` (see `ticksADeclaration`).
 */
export const FILING_PATH_DENYLIST: readonly RegExp[] = [
  /^(?:confirm|confirmation|submit|submission|finali[sz]e|finish|complete|send)$/i,
  /^(?:pay|payment|payments|checkout|callback|charge|purchase)$/i,
  /^(?:decide|approval|approve|reject|evisa|reset)$/i,
];

function deniedPath(pathname: string): string | null {
  const segments = decodeURIComponent(pathname).split('/').filter(Boolean);
  for (const seg of segments) for (const re of FILING_PATH_DENYLIST) if (re.test(seg)) return seg;
  return null;
}

/** True when a JSON body says yes to a declaration anywhere in it. */
function ticksADeclaration(json: unknown): boolean {
  if (!json || typeof json !== 'object') return false;
  if (Array.isArray(json)) return json.some(ticksADeclaration);
  return Object.entries(json as Record<string, unknown>).some(
    ([k, v]) => (/declar/i.test(k) && v !== false && v !== undefined && v !== null) || ticksADeclaration(v),
  );
}

export async function mockRequest(url: string, req: MockRequest = {}): Promise<MockResponse> {
  const u = assertLoopbackUrl(url); // refuses anything that is not http on loopback, before any socket exists
  const denied = deniedPath(u.pathname);
  if (denied) throw new Error(`Refusing: "${denied}" is a person's step on a portal (submit, confirm, pay or decide); tests never call it`);
  if (ticksADeclaration(req.json)) throw new Error('Refusing: the request ticks a declaration, which only a person may do');
  const body = req.raw ? req.raw.body : req.json !== undefined ? Buffer.from(JSON.stringify(req.json)) : undefined;
  const headers: Record<string, string> = { ...req.headers };
  if (req.raw) headers['Content-Type'] = req.raw.contentType;
  else if (body) headers['Content-Type'] = 'application/json';
  if (body) headers['Content-Length'] = String(body.length);
  return new Promise((resolve, reject) => {
    const r = http.request(
      // localhost is connected as 127.0.0.1: no name lookup through the hosts file
      { host: '127.0.0.1', port: u.port, path: u.pathname + u.search, method: req.method ?? 'GET', headers, agent: false },
      (res) => {
        const chunks: Buffer[] = [];
        res.on('data', (c: Buffer) => chunks.push(c));
        res.on('end', () => {
          const text = Buffer.concat(chunks).toString('utf8');
          let json: unknown = null;
          try {
            json = JSON.parse(text);
          } catch {
            /* not JSON */
          }
          resolve({ status: res.statusCode ?? 0, headers: res.headers, text, json });
        });
      },
    );
    r.setTimeout(10_000, () => r.destroy(new Error('mock did not answer in 10 s')));
    r.on('error', reject);
    if (body) r.write(body);
    r.end();
  });
}

/** multipart/form-data with one part named "file". */
export function multipartFile(fileName: string, contentType: string, data: Buffer): { body: Buffer; contentType: string } {
  const boundary = `----evisa-filler-test-${Math.random().toString(16).slice(2)}`;
  const head = `--${boundary}\r\nContent-Disposition: form-data; name="file"; filename="${fileName}"\r\nContent-Type: ${contentType}\r\n\r\n`;
  return {
    body: Buffer.concat([Buffer.from(head), data, Buffer.from(`\r\n--${boundary}--\r\n`)]),
    contentType: `multipart/form-data; boundary=${boundary}`,
  };
}

/** Fake file contents: the right first bytes, then filler. Not a picture of anyone or anything. */
export function fakeFileBytes(fileName: string): { data: Buffer; contentType: string } {
  if (fileName.toLowerCase().endsWith('.pdf'))
    return { data: Buffer.from('%PDF-1.4\n% fake test file, no content\n%%EOF\n'), contentType: 'application/pdf' };
  return {
    data: Buffer.concat([Buffer.from([0xff, 0xd8, 0xff, 0xe0]), Buffer.alloc(256, 0x20), Buffer.from([0xff, 0xd9])]),
    contentType: 'image/jpeg',
  };
}
