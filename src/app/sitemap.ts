import type { MetadataRoute } from 'next';

import { getLandingPath, getPageProviders } from '@entities/landing';
import { getLandingCatalog } from '@entities/landing/server';
import { getProviderPath } from '@entities/provider';
import type { Provider } from '@entities/provider';
import { env } from '@shared/config';

export const revalidate = 60;

// ISO dates compare correctly as strings.
const latestAddedAt = (list: readonly Provider[]): string =>
  list.reduce((latest, provider) => (provider.addedAt > latest ? provider.addedAt : latest), '');

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const catalog = await getLandingCatalog();
  const home: MetadataRoute.Sitemap[number] = {
    url: new URL('/', env.siteUrl).toString(),
    // The catalog changes whenever a provider is added.
    lastModified: latestAddedAt(catalog.providers),
    changeFrequency: 'weekly',
    priority: 1,
  };

  const providerPages: MetadataRoute.Sitemap = catalog.providers.map((provider) => ({
    url: new URL(getProviderPath(provider.id), env.siteUrl).toString(),
    lastModified: provider.addedAt,
    changeFrequency: 'monthly',
    priority: 0.8,
  }));

  const landing: MetadataRoute.Sitemap = catalog.pages.map((page) => ({
    url: new URL(getLandingPath(page), env.siteUrl).toString(),
    lastModified: latestAddedAt(getPageProviders(catalog, page)),
    changeFrequency: 'weekly',
    priority: page.kind === 'cityCategory' ? 0.6 : 0.7,
  }));

  return [home, ...landing, ...providerPages];
}
