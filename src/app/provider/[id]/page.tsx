import type { Metadata } from 'next';
import { notFound } from 'next/navigation';

import { getCategory } from '@entities/category';
import { getLocationLabel } from '@entities/location';
import { getProviderById, getProviderPath, providers } from '@entities/provider';
import type { Provider } from '@entities/provider';
import { siteConfig } from '@shared/config';
import { Footer } from '@widgets/footer';
import { ProviderDetails, ProviderTopBar } from '@widgets/providerDetails';

type ProviderPageProps = {
  params: Promise<{ id: string }>;
};

// Static export: one HTML page per provider, nothing else.
export const dynamicParams = false;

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

export function generateStaticParams() {
  return providers.map((provider) => ({ id: provider.id }));
}

export async function generateMetadata({ params }: ProviderPageProps): Promise<Metadata> {
  const { id } = await params;
  const provider = getProviderById(id);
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
  const provider = getProviderById(id);
  if (!provider) {
    notFound();
  }

  return (
    <>
      <ProviderTopBar />
      <main>
        <ProviderDetails provider={provider} />
      </main>
      <Footer />
    </>
  );
}
