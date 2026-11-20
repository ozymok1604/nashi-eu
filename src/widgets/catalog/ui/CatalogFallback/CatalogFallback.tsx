'use client';

import { DEFAULT_CATALOG_FILTERS } from '../../model/catalogParams.util';
import { CatalogView } from '../CatalogView/CatalogView';

const noop = () => {};

/**
 * Pre-rendered into the static HTML: the full catalog with default filters,
 * replaced by the URL-aware CatalogSection after hydration.
 */
export const CatalogFallback = () => (
  <CatalogView filters={DEFAULT_CATALOG_FILTERS} onFiltersChange={noop} onReset={noop} />
);
