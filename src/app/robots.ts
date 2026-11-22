import type { MetadataRoute } from 'next';

import { env } from '@shared/config';

// Generated once at build time into out/robots.txt (static export).
export const dynamic = 'force-static';

export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: '*', allow: '/' },
    sitemap: new URL('/sitemap.xml', env.siteUrl).toString(),
  };
}
