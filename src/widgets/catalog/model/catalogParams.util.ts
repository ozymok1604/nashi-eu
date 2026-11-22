import { isCategoryId } from '@entities/category';
import type { CategoryId } from '@entities/category';
import { getPlaceTowns, isLocationId, isRegionId } from '@entities/location';
import type { Place } from '@entities/location';
import { DEFAULT_PROVIDER_SORT, isProviderSort } from '@entities/provider';
import type { ProviderFilters, ProviderSort } from '@entities/provider';

/** Catalog state as stored in the URL. */
export type CatalogFilters = {
  query: string;
  categoryId: CategoryId | null;
  /** A whole region (city + nearby towns) or a single town; null = everywhere. */
  place: Place | null;
  sort: ProviderSort;
};

// URL search param names, e.g. /?q=манікюр&category=beauty&region=zagreb&sort=newest
// A single town uses `city` instead of `region`: /?city=samobor
export const CATALOG_PARAM = {
  query: 'q',
  category: 'category',
  region: 'region',
  town: 'city',
  sort: 'sort',
} as const;

export const DEFAULT_CATALOG_FILTERS: CatalogFilters = {
  query: '',
  categoryId: null,
  place: null,
  sort: DEFAULT_PROVIDER_SORT,
};

type ReadableParams = Pick<URLSearchParams, 'get'>;

const parsePlace = (params: ReadableParams): Place | null => {
  const region = params.get(CATALOG_PARAM.region);
  if (isRegionId(region)) {
    return { kind: 'region', id: region };
  }
  const town = params.get(CATALOG_PARAM.town);
  if (isLocationId(town)) {
    return { kind: 'town', id: town };
  }
  return null;
};

/** Unknown or malformed values fall back to defaults. */
export const parseCatalogParams = (params: ReadableParams): CatalogFilters => {
  const category = params.get(CATALOG_PARAM.category);
  const sort = params.get(CATALOG_PARAM.sort);

  return {
    query: (params.get(CATALOG_PARAM.query) ?? '').trim(),
    categoryId: isCategoryId(category) ? category : null,
    place: parsePlace(params),
    sort: isProviderSort(sort) ? sort : DEFAULT_PROVIDER_SORT,
  };
};

/** Default values are omitted to keep shared links short. */
export const serializeCatalogParams = (filters: CatalogFilters): URLSearchParams => {
  const params = new URLSearchParams();

  if (filters.query) {
    params.set(CATALOG_PARAM.query, filters.query);
  }
  if (filters.categoryId) {
    params.set(CATALOG_PARAM.category, filters.categoryId);
  }
  if (filters.place) {
    params.set(filters.place.kind === 'region' ? CATALOG_PARAM.region : CATALOG_PARAM.town, filters.place.id);
  }
  if (filters.sort !== DEFAULT_PROVIDER_SORT) {
    params.set(CATALOG_PARAM.sort, filters.sort);
  }

  return params;
};

/** Converts URL state into the provider filter (a region becomes the list of its towns). */
export const toProviderFilters = ({ query, categoryId, place, sort }: CatalogFilters): ProviderFilters => ({
  query,
  categoryId,
  locationIds: place ? getPlaceTowns(place) : null,
  sort,
});
