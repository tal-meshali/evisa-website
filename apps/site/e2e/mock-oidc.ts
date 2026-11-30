/**
 * A tiny OAuth 2.0 / OpenID-style provider on 127.0.0.1 for the end-to-end tests of "Continue with …"
 * (Tal's decision 6). The site's test provider (better-auth generic OAuth, on only when SSO_TEST_ISSUER points
 * here and NODE_ENV is not production) uses it in place of Google or Apple, which tests never contact.
 *
 *   GET  /authorize   a page with an email field and an "email verified" box (the test chooses the identity)
 *   POST /authorize   issues a one-time code and redirects to the registered redirect URI with the state
 *   POST /token       code + PKCE verifier (S256 only) + client credentials → access token
 *   GET  /userinfo    { sub, email, email_verified, name }
 *
 * It checks what a real provider checks: the client id, the exact redirect URI, a single use of each code,
 * the PKCE verifier against the challenge, and the client secret. Fake data only.
 */
import { createHash, randomBytes } from 'node:crypto';
import { createServer, type IncomingMessage, type Server, type ServerResponse } from 'node:http';

export interface MockOidc {
  issuer: string;
  clientId: string;
  clientSecret: string;
  close(): Promise<void>;
  /** Requests seen, for assertions ("the PKCE challenge was S256"). */
  log: Array<{ path: string; params: Record<string, string> }>;
}

interface Grant {
  email: string;
  verified: boolean;
  challenge: string;
  redirectUri: string;
  expires: number;
}

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

async function body(req: IncomingMessage): Promise<URLSearchParams> {
  const chunks: Buffer[] = [];
  for await (const c of req) chunks.push(c as Buffer);
  return new URLSearchParams(Buffer.concat(chunks).toString('utf8'));
}

function send(res: ServerResponse, status: number, data: unknown, headers: Record<string, string> = {}) {
  const text = typeof data === 'string' ? data : JSON.stringify(data);
  res.writeHead(status, { 'Content-Type': typeof data === 'string' ? 'text/html; charset=utf-8' : 'application/json', 'Cache-Control': 'no-store', ...headers });
  res.end(text);
}

export async function startMockOidc(opts: { port: number; clientId: string; clientSecret: string; redirectUri: string }): Promise<MockOidc> {
  const issuer = `http://127.0.0.1:${opts.port}`;
  const grants = new Map<string, Grant>();
  const tokens = new Map<string, { email: string; verified: boolean }>();
  const log: MockOidc['log'] = [];

  const server: Server = createServer(async (req, res) => {
    try {
      const url = new URL(req.url ?? '/', issuer);
      const form = req.method === 'POST' ? await body(req) : new URLSearchParams();
      log.push({ path: `${req.method} ${url.pathname}`, params: Object.fromEntries([...url.searchParams, ...form]) });

      if (url.pathname === '/authorize' && req.method === 'GET') {
        const q = url.searchParams;
        if (q.get('client_id') !== opts.clientId) return send(res, 400, 'unknown client');
        if (q.get('redirect_uri') !== opts.redirectUri) return send(res, 400, 'redirect_uri not registered');
        if (q.get('response_type') !== 'code') return send(res, 400, 'response_type must be code');
        if (q.get('code_challenge_method') !== 'S256' || !q.get('code_challenge')) return send(res, 400, 'PKCE S256 required');
        if (!q.get('state')) return send(res, 400, 'state required');
        const hidden = ['state', 'code_challenge', 'redirect_uri'].map((k) => `<input type="hidden" name="${k}" value="${esc(q.get(k)!)}">`).join('');
        return send(res, 200, `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Test sign-in provider</title></head><body><main>
<h1>Test sign-in provider (fake, local)</h1>
<form method="post" action="/authorize">${hidden}
<p><label for="email">Email</label> <input id="email" name="email" type="email" required></p>
<p><label><input type="checkbox" name="verified" value="1" checked> Email verified</label></p>
<p><button type="submit">Approve</button></p>
</form></main></body></html>`);
      }

      if (url.pathname === '/authorize' && req.method === 'POST') {
        const redirectUri = form.get('redirect_uri') ?? '';
        if (redirectUri !== opts.redirectUri) return send(res, 400, 'redirect_uri not registered');
        const code = randomBytes(16).toString('hex');
        grants.set(code, { email: (form.get('email') ?? '').trim().toLowerCase(), verified: form.get('verified') === '1', challenge: form.get('code_challenge') ?? '', redirectUri, expires: Date.now() + 60_000 });
        const back = new URL(redirectUri);
        back.searchParams.set('code', code);
        back.searchParams.set('state', form.get('state') ?? '');
        res.writeHead(302, { Location: back.toString() });
        return res.end();
      }

      if (url.pathname === '/token' && req.method === 'POST') {
        let clientId = form.get('client_id');
        let secret = form.get('client_secret');
        const basic = /^Basic (.+)$/.exec(req.headers.authorization ?? '');
        if (basic) [clientId, secret] = Buffer.from(basic[1]!, 'base64').toString().split(':').map(decodeURIComponent) as [string, string];
        if (clientId !== opts.clientId || secret !== opts.clientSecret) return send(res, 401, { error: 'invalid_client' });
        if (form.get('grant_type') !== 'authorization_code') return send(res, 400, { error: 'unsupported_grant_type' });
        const code = form.get('code') ?? '';
        const grant = grants.get(code);
        grants.delete(code);
        if (!grant || grant.expires < Date.now() || grant.redirectUri !== form.get('redirect_uri')) return send(res, 400, { error: 'invalid_grant' });
        const verifier = form.get('code_verifier') ?? '';
        if (createHash('sha256').update(verifier).digest('base64url') !== grant.challenge) return send(res, 400, { error: 'invalid_grant', error_description: 'PKCE' });
        const token = randomBytes(24).toString('hex');
        tokens.set(token, { email: grant.email, verified: grant.verified });
        return send(res, 200, { access_token: token, token_type: 'Bearer', expires_in: 300, scope: 'openid email' });
      }

      if (url.pathname === '/userinfo' && req.method === 'GET') {
        const who = tokens.get(/^Bearer (.+)$/.exec(req.headers.authorization ?? '')?.[1] ?? '');
        if (!who) return send(res, 401, { error: 'invalid_token' });
        const sub = createHash('sha256').update(`mock-sub:${who.email}`).digest('hex').slice(0, 24);
        return send(res, 200, { sub, id: sub, email: who.email, email_verified: who.verified, name: 'Test Traveler' });
      }

      return send(res, 404, { error: 'not_found' });
    } catch {
      return send(res, 500, { error: 'server_error' });
    }
  });
  await new Promise<void>((resolve, reject) => {
    server.once('error', reject);
    server.listen(opts.port, '127.0.0.1', () => resolve());
  });
  return {
    issuer,
    clientId: opts.clientId,
    clientSecret: opts.clientSecret,
    log,
    close: () => new Promise((resolve) => server.close(() => resolve())),
  };
}
