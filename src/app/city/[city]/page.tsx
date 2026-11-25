import type { Metadata } from 'next';
import { notFound } from 'next/navigation';

import { hasLandingPage } from '@entities/landing';
import type { LandingPage } from '@entities/landing';
import { getLandingCatalog } from '@entities/landing/server';
import { isLocationId } from '@entities/location';
import { Footer } from '@widgets/footer';
import { buildLandingMetadata, LandingView } from '@widgets/landing';
import { ProviderTopBar } from '@widgets/providerDetails';

type CityPageProps = {
  params: Promise<{ city: string }>;
};

export const revalidate = 60;

const resolvePage = async (params: CityPageProps['params']): Promise<LandingPage | undefined> => {
  const { city } = await params;
  if (!isLocationId(city)) {
    return undefined;
  }
  const page: LandingPage = { kind: 'city', cityId: city };
  return hasLandingPage(await getLandingCatalog(), page) ? page : undefined;
};

export async function generateStaticParams() {
  const catalog = await getLandingCatalog();
  return catalog.pages.flatMap((page) => (page.kind === 'city' ? [{ city: page.cityId }] : []));
}

export async function generateMetadata({ params }: CityPageProps): Promise<Metadata> {
  const page = await resolvePage(params);
  return page ? buildLandingMetadata(await getLandingCatalog(), page) : {};
}

export default async function CityPage({ params }: CityPageProps) {
  const page = await resolvePage(params);
  if (!page) {
    notFound();
  }

  return (
    <>
      <ProviderTopBar />
      <main>
        <LandingView page={page} />
      </main>
      <Footer />
    </>
  );
}
