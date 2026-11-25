import type { Metadata } from 'next';

import { getLandingBreadcrumbs, getLandingContent, getLandingPath, getPageProviders } from '@entities/landing';
import type { LandingCatalog, LandingPage } from '@entities/landing';
import { getProviderPath } from '@entities/provider';
import { env, siteConfig } from '@shared/config';

const absoluteUrl = (path: string): string => new URL(path, env.siteUrl).toString();

export const buildLandingMetadata = (catalog: LandingCatalog, page: LandingPage): Metadata => {
  const content = getLandingContent(catalog, page);
  const title = `${content.title} | ${siteConfig.name}`;
  // Cover of the first provider with photos makes the link preview recognizable.
  const cover = getPageProviders(catalog, page).find((provider) => provider.photos?.length)?.photos?.[0];

  return {
    title,
    description: content.description,
    alternates: { canonical: getLandingPath(page) },
    openGraph: {
      title,
      // Page-level openGraph replaces the layout's one entirely, so repeat the site name here.
      siteName: siteConfig.name,
      description: content.description,
      locale: 'uk_UA',
      type: 'website',
      url: getLandingPath(page),
      images: cover ? [cover.src] : [siteConfig.ogImage],
    },
  };
};

/** schema.org markup: the list of providers on the page and its breadcrumb. */
export const buildLandingSchema = (catalog: LandingCatalog, page: LandingPage): object[] => {
  const content = getLandingContent(catalog, page);
  const pageUrl = absoluteUrl(getLandingPath(page));
  const crumbs = [{ href: '/', label: siteConfig.name }, ...getLandingBreadcrumbs(page)];

  return [
    {
      '@context': 'https://schema.org',
      '@type': 'CollectionPage',
      '@id': pageUrl,
      url: pageUrl,
      name: content.heading,
      description: content.description,
      inLanguage: 'uk',
      isPartOf: { '@type': 'WebSite', name: siteConfig.name, url: absoluteUrl('/') },
      mainEntity: {
        '@type': 'ItemList',
        itemListElement: getPageProviders(catalog, page).map((provider, index) => ({
          '@type': 'ListItem',
          position: index + 1,
          url: absoluteUrl(getProviderPath(provider.id)),
          name: provider.name,
        })),
      },
    },
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: crumbs.map((crumb, index) => ({
        '@type': 'ListItem',
        position: index + 1,
        name: crumb.label,
        item: absoluteUrl(crumb.href),
      })),
    },
  ];
};
