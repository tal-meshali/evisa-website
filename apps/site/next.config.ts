import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import type { NextConfig } from 'next';

// The monorepo keeps one .env at the repo root (dev keys, DATABASE_URL). Values already set win.
const rootEnv = resolve(process.cwd(), '../../.env');
if (existsSync(rootEnv)) {
  const before = { ...process.env };
  process.loadEnvFile(rootEnv);
  Object.assign(process.env, before);
}
// Relative data directories in .env are relative to the repo root, also when the app runs from apps/site.
for (const key of ['FILE_STORE_DIR', 'PAYMENT_STUB_STORE_DIR', 'MAIL_OUTBOX_DIR']) {
  const value = process.env[key];
  if (value && !value.startsWith('/')) process.env[key] = resolve(process.cwd(), '../..', value);
}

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
  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'X-Frame-Options', value: 'DENY' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          { key: 'Permissions-Policy', value: 'camera=(self), microphone=(), geolocation=(), payment=()' },
          { key: 'Cross-Origin-Opener-Policy', value: 'same-origin' },
          { key: 'Strict-Transport-Security', value: 'max-age=63072000; includeSubDomains' },
        ],
      },
    ];
  },
};

export default config;
