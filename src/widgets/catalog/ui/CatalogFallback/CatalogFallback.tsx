'use client';

import type { Provider } from '@entities/provider';

import { DEFAULT_CATALOG_FILTERS } from '../../model/catalogParams.util';
import { CatalogView } from '../CatalogView/CatalogView';

const noop = () => {};

type CatalogFallbackProps = {
  providers: readonly Provider[];
};

/**
 * Shown while the URL-aware catalog hydrates: the full list with default filters.
 */
export const CatalogFallback = ({ providers }: CatalogFallbackProps) => (
  <CatalogView providers={providers} filters={DEFAULT_CATALOG_FILTERS} onFiltersChange={noop} onReset={noop} />
);
