import type { Metadata } from 'next';
import { notFound } from 'next/navigation';

import { isCategoryId } from '@entities/category';
import { hasLandingPage } from '@entities/landing';
import type { LandingPage } from '@entities/landing';
import { getLandingCatalog } from '@entities/landing/server';
import { Footer } from '@widgets/footer';
import { buildLandingMetadata, LandingView } from '@widgets/landing';
import { ProviderTopBar } from '@widgets/providerDetails';

type CategoryPageProps = {
  params: Promise<{ category: string }>;
};

export const revalidate = 60;

const resolvePage = async (params: CategoryPageProps['params']): Promise<LandingPage | undefined> => {
  const { category } = await params;
  if (!isCategoryId(category)) {
    return undefined;
  }
  const page: LandingPage = { kind: 'category', categoryId: category };
  return hasLandingPage(await getLandingCatalog(), page) ? page : undefined;
};

export async function generateStaticParams() {
  const catalog = await getLandingCatalog();
  return catalog.pages.flatMap((page) => (page.kind === 'category' ? [{ category: page.categoryId }] : []));
}

export async function generateMetadata({ params }: CategoryPageProps): Promise<Metadata> {
  const page = await resolvePage(params);
  return page ? buildLandingMetadata(await getLandingCatalog(), page) : {};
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
