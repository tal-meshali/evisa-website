import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import type { NextConfig } from 'next';

// The repo-root `.env` holds the local settings (database, dev keys). Variables already set win.
const rootEnv = resolve(process.cwd(), '..', '..', '.env');
if (existsSync(rootEnv)) process.loadEnvFile(rootEnv);

/**
 * Back office: every route is rendered per request, nothing is cached or indexed.
 * The per-request headers with the nonce (content security policy) are set in `proxy.ts`;
 * the static ones below also cover responses the proxy does not see.
 */
const securityHeaders = [
  { key: 'X-Robots-Tag', value: 'noindex, nofollow, noarchive' },
  { key: 'Referrer-Policy', value: 'no-referrer' },
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
  { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=(), payment=(), usb=(), interest-cohort=()' },
  { key: 'Cross-Origin-Opener-Policy', value: 'same-origin' },
  { key: 'Cross-Origin-Resource-Policy', value: 'same-origin' },
  { key: 'Strict-Transport-Security', value: 'max-age=31536000; includeSubDomains' },
];

const config: NextConfig = {
  transpilePackages: ['@evisa/ui', '@evisa/core', '@evisa/countries', '@evisa/db', '@evisa/emails', '@evisa/filler', '@evisa/legal', '@evisa/payments', '@evisa/portal-runner'],
  serverExternalPackages: ['pg', 'better-auth', 'playwright-core'],
  // The e2e runner builds into its own folder so it never clashes with `next build` or a running dev server.
  distDir: process.env.NEXT_DIST_DIR || '.next',
  poweredByHeader: false,
  reactStrictMode: true,
  experimental: { authInterrupts: true, serverActions: { bodySizeLimit: '11mb' } },
  async headers() {
    return [{ source: '/:path*', headers: securityHeaders }];
  },
};

export default config;
