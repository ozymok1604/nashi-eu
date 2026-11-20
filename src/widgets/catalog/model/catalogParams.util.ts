import { isCategoryId } from '@entities/category';
import { isLocationId } from '@entities/location';
import { DEFAULT_PROVIDER_SORT, isProviderSort } from '@entities/provider';
import type { ProviderFilters } from '@entities/provider';

// URL search param names, e.g. /?q=манікюр&category=beauty&city=split&sort=newest
export const CATALOG_PARAM = {
  query: 'q',
  category: 'category',
  location: 'city',
  sort: 'sort',
} as const;

export const DEFAULT_CATALOG_FILTERS: ProviderFilters = {
  query: '',
  categoryId: null,
  locationId: null,
  sort: DEFAULT_PROVIDER_SORT,
};

type ReadableParams = Pick<URLSearchParams, 'get'>;

/** Unknown or malformed values fall back to defaults. */
export const parseCatalogParams = (params: ReadableParams): ProviderFilters => {
  const category = params.get(CATALOG_PARAM.category);
  const location = params.get(CATALOG_PARAM.location);
  const sort = params.get(CATALOG_PARAM.sort);

  return {
    query: (params.get(CATALOG_PARAM.query) ?? '').trim(),
    categoryId: isCategoryId(category) ? category : null,
    locationId: isLocationId(location) ? location : null,
    sort: isProviderSort(sort) ? sort : DEFAULT_PROVIDER_SORT,
  };
};

/** Default values are omitted to keep shared links short. */
export const serializeCatalogParams = (filters: ProviderFilters): URLSearchParams => {
  const params = new URLSearchParams();

  if (filters.query) {
    params.set(CATALOG_PARAM.query, filters.query);
  }
  if (filters.categoryId) {
    params.set(CATALOG_PARAM.category, filters.categoryId);
  }
  if (filters.locationId) {
    params.set(CATALOG_PARAM.location, filters.locationId);
  }
  if (filters.sort !== DEFAULT_PROVIDER_SORT) {
    params.set(CATALOG_PARAM.sort, filters.sort);
  }

  return params;
};
