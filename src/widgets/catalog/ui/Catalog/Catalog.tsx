import { Suspense } from 'react';

import { getPublishedProviders } from '@entities/provider/server';

import { CatalogFallback } from '../CatalogFallback/CatalogFallback';
import { CatalogSection } from '../CatalogSection/CatalogSection';

// useSearchParams() in the catalog requires a Suspense boundary.
export const Catalog = async () => {
  const providers = await getPublishedProviders();
  return (
    <Suspense fallback={<CatalogFallback providers={providers} />}>
      <CatalogSection providers={providers} />
    </Suspense>
  );
};
