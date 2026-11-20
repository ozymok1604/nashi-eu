import type { Metadata } from 'next';
import { notFound } from 'next/navigation';

import { getProviderById, providers } from '@entities/provider';
import { siteConfig } from '@shared/config';
import { Footer } from '@widgets/footer';
import { ProviderDetails, ProviderTopBar } from '@widgets/providerDetails';

type ProviderPageProps = {
  params: Promise<{ id: string }>;
};

// Static export: one HTML page per provider, nothing else.
export const dynamicParams = false;

export function generateStaticParams() {
  return providers.map((provider) => ({ id: provider.id }));
}

export async function generateMetadata({ params }: ProviderPageProps): Promise<Metadata> {
  const { id } = await params;
  const provider = getProviderById(id);
  if (!provider) {
    return {};
  }

  const title = `${provider.name} — ${siteConfig.name}`;
  return {
    title,
    description: provider.description,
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
