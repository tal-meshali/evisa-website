import { existsSync } from 'node:fs';
import { isAbsolute, resolve } from 'node:path';
import type { NextConfig } from 'next';
import { copyOcrAssets } from './ocr-assets';

// The monorepo keeps one .env at the repo root (dev keys, DATABASE_URL). Values already set win.
const rootEnv = resolve(process.cwd(), '../../.env');
if (existsSync(rootEnv)) {
  const before = { ...process.env };
  process.loadEnvFile(rootEnv);
  Object.assign(process.env, before);
}
// Relative data directories in .env are relative to the repo root, also when the app runs from apps/site.
// Same rule as the back office (lib/env.ts) and the packages/db scripts: packages/db/src/dataDir.ts (inline here,
// the config file cannot import workspace TypeScript). The outbox default matches the back office's.
const DATA_DIR_DEFAULTS: Record<string, string | undefined> = { FILE_STORE_DIR: undefined, PAYMENT_STUB_STORE_DIR: undefined, MAIL_OUTBOX_DIR: '.data/outbox' };
for (const [key, fallback] of Object.entries(DATA_DIR_DEFAULTS)) {
  const value = process.env[key] || fallback;
  if (value) process.env[key] = isAbsolute(value) ? value : resolve(process.cwd(), '../..', value);
}

// The passport reader's engine is served from /ocr (see ocr-assets.ts).
copyOcrAssets(process.cwd());

const config: NextConfig = {
  transpilePackages: ['@evisa/core', '@evisa/countries', '@evisa/db', '@evisa/ui', '@evisa/payments', '@evisa/emails', '@evisa/legal'],
  serverExternalPackages: ['pg', 'better-auth'],
  poweredByHeader: false,
  reactStrictMode: true,
  devIndicators: false,
  agentRules: false,
  distDir: process.env.NEXT_DIST_DIR || '.next',
  // Uploads are up to 10 MB per file (country config); the proxy buffers request bodies, so its limit is raised too.
  experimental: { serverActions: { bodySizeLimit: '2mb' }, proxyClientMaxBodySize: '16mb' },
  // `next dev --webpack` (used by the e2e runner): watch only this app's graph, never the sibling app's
  // build output or test artefacts, which would otherwise reload pages in the middle of a test.
  turbopack: {},
  webpack(config) {
    config.watchOptions = { ...config.watchOptions, ignored: ['**/node_modules/**', '**/.next*/**', '**/apps/backoffice/**', '**/test-results/**', '**/.data/**'] };
    return config;
  },
  // Headers that do not depend on the request. The content security policy needs a nonce and is set in proxy.ts.
  // /files (the signed decision link, a bearer token in the query) sets its own `Referrer-Policy: no-referrer`,
  // so the site-wide referrer rule skips it (review S11). HSTS is left out when the site is served over plain
  // http (development), where it means nothing (review N13).
  async headers() {
    const plainHttp = process.env.SITE_URL?.startsWith('http://') ?? false;
    return [
      {
        source: '/:path*',
        headers: [
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'X-Frame-Options', value: 'DENY' },
          { key: 'Permissions-Policy', value: 'camera=(self), microphone=(), geolocation=(), payment=()' },
          { key: 'Cross-Origin-Opener-Policy', value: 'same-origin' },
          ...(plainHttp ? [] : [{ key: 'Strict-Transport-Security', value: 'max-age=63072000; includeSubDomains' }]),
        ],
      },
      // The passport reader's worker runs the WebAssembly core: its own policy allows exactly that and nothing else.
      // (The page's nonce policy does not fit a worker: 'strict-dynamic' would refuse its importScripts.)
      {
        source: '/ocr/:path*',
        headers: [
          { key: 'Content-Security-Policy', value: "default-src 'none'; script-src 'self' 'wasm-unsafe-eval'; connect-src 'self'" },
          { key: 'Cache-Control', value: 'public, max-age=604800' },
        ],
      },
      { source: '/((?!files(?:/|$)).*)', headers: [{ key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' }] },
      { source: '/files/:path*', headers: [{ key: 'Referrer-Policy', value: 'no-referrer' }] },
      { source: '/files', headers: [{ key: 'Referrer-Policy', value: 'no-referrer' }] },
    ];
  },
};

export default config;
