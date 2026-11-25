import type { Metadata } from 'next';
import { notFound } from 'next/navigation';

import { getCategory } from '@entities/category';
import { getLandingPath, hasLandingPage } from '@entities/landing';
import type { LandingCatalog, LandingPage } from '@entities/landing';
import { getLandingCatalog } from '@entities/landing/server';
import { getLocationLabel } from '@entities/location';
import { findProviderById, getProviderPath } from '@entities/provider';
import type { Provider } from '@entities/provider';
import { env, siteConfig } from '@shared/config';
import { JsonLd } from '@shared/ui';
import { Footer } from '@widgets/footer';
import { ProviderDetails, ProviderTopBar } from '@widgets/providerDetails';

type ProviderPageProps = {
  params: Promise<{ id: string }>;
};

export const revalidate = 60;

/** More than this many towns is shortened to "<first town> та околиці" to keep titles short. */
const MAX_TOWNS_IN_TITLE = 2;

/**
 * Search-friendly title: "Name — Category, Town | Site", e.g.
 * "Хорватська мова з нуля — Діти і навчання, Спліт | Наші. Хорватія".
 */
const buildProviderTitle = (provider: Provider): string => {
  const towns = provider.locations.map(getLocationLabel);
  const townsText =
    towns.length > MAX_TOWNS_IN_TITLE ? `${towns[0]} та околиці` : towns.join(', ');
  // "Інше" says nothing to search engines, so only the town is used for it.
  const context =
    provider.categoryId === 'other' ? townsText : `${getCategory(provider.categoryId).label}, ${townsText}`;
  return `${provider.name} — ${context} | ${siteConfig.name}`;
};

/**
 * schema.org markup for the provider page: the business itself plus a breadcrumb (shown by Google
 * instead of the raw URL). Contacts and the manual rating are left out on purpose: contacts are
 * personal data we don't need to expose to crawlers, and Google forbids review markup for ratings
 * that weren't collected on this site.
 */
const buildProviderSchema = (catalog: LandingCatalog, provider: Provider): object[] => {
  const homeUrl = new URL('/', env.siteUrl).toString();
  const pageUrl = new URL(getProviderPath(provider.id), env.siteUrl).toString();
  const towns = provider.locations.map(getLocationLabel);
  const categoryPage: LandingPage = { kind: 'category', categoryId: provider.categoryId };
  const absoluteUrl = (path: string): string => new URL(path, env.siteUrl).toString();

  const business = {
    '@context': 'https://schema.org',
    '@type': 'LocalBusiness',
    '@id': pageUrl,
    name: provider.name,
    description: provider.description,
    url: pageUrl,
    image: provider.photos?.length
      ? provider.photos.map((photo) => new URL(photo.src, env.siteUrl).toString())
      : new URL(siteConfig.ogImage.url, env.siteUrl).toString(),
    address: { '@type': 'PostalAddress', addressLocality: towns[0], addressCountry: 'HR' },
    areaServed: towns.map((town) => ({ '@type': 'City', name: town })),
    ...(provider.priceFrom ? { priceRange: provider.priceFrom } : {}),
    ...(provider.services?.length ? { keywords: provider.services.join(', ') } : {}),
  };

  const breadcrumb = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { name: siteConfig.name, item: homeUrl },
      // The category page sits between the home page and the provider when it exists.
      ...(hasLandingPage(catalog, categoryPage)
        ? [{ name: getCategory(provider.categoryId).label, item: absoluteUrl(getLandingPath(categoryPage)) }]
        : []),
      { name: provider.name, item: pageUrl },
    ].map((crumb, index) => ({ '@type': 'ListItem', position: index + 1, ...crumb })),
  };

  return [business, breadcrumb];
};

export async function generateStaticParams() {
  const catalog = await getLandingCatalog();
  return catalog.providers.map((provider) => ({ id: provider.id }));
}

const loadProvider = async (id: string) => {
  const catalog = await getLandingCatalog();
  return { catalog, provider: findProviderById(catalog.providers, id) };
};

export async function generateMetadata({ params }: ProviderPageProps): Promise<Metadata> {
  const { id } = await params;
  const { provider } = await loadProvider(id);
  if (!provider) {
    return {};
  }

  const title = buildProviderTitle(provider);
  return {
    title,
    description: provider.description,
    alternates: { canonical: getProviderPath(provider.id) },
    openGraph: {
      title,
      // Page-level openGraph replaces the layout's one entirely, so repeat the site name here.
      siteName: siteConfig.name,
      description: provider.description,
      locale: 'uk_UA',
      type: 'profile',
      // Provider's first photo; providers without photos fall back to the site image.
      images: provider.photos?.[0] ? [provider.photos[0].src] : [siteConfig.ogImage],
    },
  };
}

export default async function ProviderPage({ params }: ProviderPageProps) {
  const { id } = await params;
  const { catalog, provider } = await loadProvider(id);
  if (!provider) {
    notFound();
  }

  return (
    <>
      <JsonLd data={buildProviderSchema(catalog, provider)} />
      <ProviderTopBar />
      <main>
        <ProviderDetails provider={provider} />
      </main>
      <Footer />
    </>
  );
}
