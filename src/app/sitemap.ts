import type { MetadataRoute } from 'next';

import { getLandingPath, getPageProviders, landingPages } from '@entities/landing';
import { getProviderPath, providers } from '@entities/provider';
import type { Provider } from '@entities/provider';
import { env } from '@shared/config';

// Generated once at build time into out/sitemap.xml (static export).
export const dynamic = 'force-static';

// ISO dates compare correctly as strings.
const latestAddedAt = (list: readonly Provider[]): string =>
  list.reduce((latest, provider) => (provider.addedAt > latest ? provider.addedAt : latest), '');

export default function sitemap(): MetadataRoute.Sitemap {
  const home: MetadataRoute.Sitemap[number] = {
    url: new URL('/', env.siteUrl).toString(),
    // The catalog changes whenever a provider is added.
    lastModified: latestAddedAt(providers),
    changeFrequency: 'weekly',
    priority: 1,
  };

  const providerPages: MetadataRoute.Sitemap = providers.map((provider) => ({
    url: new URL(getProviderPath(provider.id), env.siteUrl).toString(),
    lastModified: provider.addedAt,
    changeFrequency: 'monthly',
    priority: 0.8,
  }));

  const landing: MetadataRoute.Sitemap = landingPages.map((page) => ({
    url: new URL(getLandingPath(page), env.siteUrl).toString(),
    lastModified: latestAddedAt(getPageProviders(page)),
    changeFrequency: 'weekly',
    priority: page.kind === 'cityCategory' ? 0.6 : 0.7,
  }));

  return [home, ...landing, ...providerPages];
}
