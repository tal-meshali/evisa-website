import type { MetadataRoute } from 'next';
import { SITE_URL } from '@/lib/env';

export const dynamic = 'force-dynamic';

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [{ userAgent: '*', allow: '/', disallow: ['/apply/', '/trips', '/sign-in', '/api/', '/stub-gateway/', '/files/', '/check'] }],
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
