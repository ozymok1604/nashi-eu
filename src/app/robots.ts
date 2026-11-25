import type { MetadataRoute } from 'next';

import { env } from '@shared/config';

// Generated with the app. Lists the sitemap URL.
export const dynamic = 'force-static';

export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: '*', allow: '/' },
    sitemap: new URL('/sitemap.xml', env.siteUrl).toString(),
  };
}
