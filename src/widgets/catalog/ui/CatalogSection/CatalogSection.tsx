'use client';

import { useCallback } from 'react';

import { useCatalogParams } from '../../model/useCatalogParams';
import { CatalogView } from '../CatalogView/CatalogView';

/** Interactive catalog bound to URL search params. Must be rendered inside <Suspense>. */
export const CatalogSection = () => {
  const { filters, updateFilters } = useCatalogParams();

  // Clears search, category and city; the chosen sort order is kept.
  const handleReset = useCallback(
    () => updateFilters({ query: '', categoryId: null, locationId: null }),
    [updateFilters],
  );

  return <CatalogView filters={filters} onFiltersChange={updateFilters} onReset={handleReset} />;
};
