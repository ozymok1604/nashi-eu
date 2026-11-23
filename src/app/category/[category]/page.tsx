import type { Metadata } from 'next';
import { notFound } from 'next/navigation';

import { isCategoryId } from '@entities/category';
import { hasLandingPage, landingPages } from '@entities/landing';
import type { LandingPage } from '@entities/landing';
import { Footer } from '@widgets/footer';
import { buildLandingMetadata, LandingView } from '@widgets/landing';
import { ProviderTopBar } from '@widgets/providerDetails';

type CategoryPageProps = {
  params: Promise<{ category: string }>;
};

// Static export: one HTML page per category that has providers, nothing else.
export const dynamicParams = false;

const resolvePage = async (params: CategoryPageProps['params']): Promise<LandingPage | undefined> => {
  const { category } = await params;
  if (!isCategoryId(category)) {
    return undefined;
  }
  const page: LandingPage = { kind: 'category', categoryId: category };
  return hasLandingPage(page) ? page : undefined;
};

export function generateStaticParams() {
  return landingPages.flatMap((page) => (page.kind === 'category' ? [{ category: page.categoryId }] : []));
}

export async function generateMetadata({ params }: CategoryPageProps): Promise<Metadata> {
  const page = await resolvePage(params);
  return page ? buildLandingMetadata(page) : {};
}

export default async function CategoryPage({ params }: CategoryPageProps) {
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
