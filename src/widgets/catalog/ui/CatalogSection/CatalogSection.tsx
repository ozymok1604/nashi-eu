'use client';

import { useCallback } from 'react';

import type { Provider } from '@entities/provider';

import { useCatalogParams } from '../../model/useCatalogParams';
import { CatalogView } from '../CatalogView/CatalogView';

type CatalogSectionProps = {
  providers: readonly Provider[];
};

/** Interactive catalog bound to URL search params. Must be rendered inside <Suspense>. */
export const CatalogSection = ({ providers }: CatalogSectionProps) => {
  const { filters, updateFilters } = useCatalogParams();

  // Clears search, category and city; the chosen sort order is kept.
  const handleReset = useCallback(
    () => updateFilters({ query: '', categoryId: null, place: null }),
    [updateFilters],
  );

  return <CatalogView providers={providers} filters={filters} onFiltersChange={updateFilters} onReset={handleReset} />;
};
