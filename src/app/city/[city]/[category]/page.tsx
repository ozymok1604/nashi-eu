import type { Metadata } from 'next';
import { notFound } from 'next/navigation';

import { isCategoryId } from '@entities/category';
import { hasLandingPage, landingPages } from '@entities/landing';
import type { LandingPage } from '@entities/landing';
import { isLocationId } from '@entities/location';
import { Footer } from '@widgets/footer';
import { buildLandingMetadata, LandingView } from '@widgets/landing';
import { ProviderTopBar } from '@widgets/providerDetails';

type CityCategoryPageProps = {
  params: Promise<{ city: string; category: string }>;
};

// Static export: only town + category pairs with enough providers get a page.
export const dynamicParams = false;

const resolvePage = async (params: CityCategoryPageProps['params']): Promise<LandingPage | undefined> => {
  const { city, category } = await params;
  if (!isLocationId(city) || !isCategoryId(category)) {
    return undefined;
  }
  const page: LandingPage = { kind: 'cityCategory', cityId: city, categoryId: category };
  return hasLandingPage(page) ? page : undefined;
};

export function generateStaticParams() {
  return landingPages.flatMap((page) =>
    page.kind === 'cityCategory' ? [{ city: page.cityId, category: page.categoryId }] : [],
  );
}

export async function generateMetadata({ params }: CityCategoryPageProps): Promise<Metadata> {
  const page = await resolvePage(params);
  return page ? buildLandingMetadata(page) : {};
}

export default async function CityCategoryPage({ params }: CityCategoryPageProps) {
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
