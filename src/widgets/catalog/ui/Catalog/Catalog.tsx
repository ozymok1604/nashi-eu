import { Suspense } from 'react';

import { CatalogFallback } from '../CatalogFallback/CatalogFallback';
import { CatalogSection } from '../CatalogSection/CatalogSection';

// useSearchParams() requires a Suspense boundary for static export.
export const Catalog = () => (
  <Suspense fallback={<CatalogFallback />}>
    <CatalogSection />
  </Suspense>
);
