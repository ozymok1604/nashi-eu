import type { MetadataRoute } from 'next';

import { getProviderPath, providers } from '@entities/provider';
import { env } from '@shared/config';

// Generated once at build time into out/sitemap.xml (static export).
export const dynamic = 'force-static';

export default function sitemap(): MetadataRoute.Sitemap {
  const home: MetadataRoute.Sitemap[number] = {
    url: new URL('/', env.siteUrl).toString(),
    changeFrequency: 'weekly',
    priority: 1,
  };

  const providerPages: MetadataRoute.Sitemap = providers.map((provider) => ({
    url: new URL(getProviderPath(provider.id), env.siteUrl).toString(),
    lastModified: provider.addedAt,
    changeFrequency: 'monthly',
    priority: 0.8,
  }));

  return [home, ...providerPages];
}
