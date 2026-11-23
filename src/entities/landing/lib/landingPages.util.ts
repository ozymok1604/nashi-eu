// Which landing pages exist and their URLs.
// Only `import type` is used here so the file runs under Node's type stripping (`npm test`).
import type { CategoryId } from '@entities/category';
import type { LocationId } from '@entities/location';
import type { Provider } from '@entities/provider';

import type { LandingPage } from '../model/landing.types';

/**
 * A town + category page needs at least this many providers; with one provider it would only
 * duplicate that provider's own page (thin content for search engines).
 */
export const MIN_CITY_CATEGORY_PROVIDERS = 2;

/** "Інше" is not a meaningful search topic, so it gets no landing pages. */
const EXCLUDED_CATEGORIES: readonly CategoryId[] = ['other'];

// Trailing slashes match `trailingSlash: true`.
export const getCityPath = (cityId: LocationId): string => `/city/${cityId}/`;
export const getCategoryPath = (categoryId: CategoryId): string => `/category/${categoryId}/`;
export const getCityCategoryPath = (cityId: LocationId, categoryId: CategoryId): string =>
  `/city/${cityId}/${categoryId}/`;

export const getLandingPath = (page: LandingPage): string => {
  switch (page.kind) {
    case 'city':
      return getCityPath(page.cityId);
    case 'category':
      return getCategoryPath(page.categoryId);
    case 'cityCategory':
      return getCityCategoryPath(page.cityId, page.categoryId);
  }
};

export const getLandingProviders = (allProviders: readonly Provider[], page: LandingPage): Provider[] =>
  allProviders.filter(
    (provider) =>
      (page.kind === 'category' || provider.locations.includes(page.cityId)) &&
      (page.kind === 'city' || provider.categoryId === page.categoryId),
  );

const unique = <T>(values: readonly T[]): T[] => [...new Set(values)];

/**
 * Every landing page that has providers, in a stable order: towns and categories follow the order of
 * `townOrder` / `categoryOrder` (the display order of the filters).
 */
export const buildLandingPages = (
  allProviders: readonly Provider[],
  townOrder: readonly LocationId[],
  categoryOrder: readonly CategoryId[],
): LandingPage[] => {
  const towns = townOrder.filter((townId) => allProviders.some((p) => p.locations.includes(townId)));
  const categoryIds = categoryOrder.filter(
    (categoryId) =>
      !EXCLUDED_CATEGORIES.includes(categoryId) && allProviders.some((p) => p.categoryId === categoryId),
  );

  const cityPages: LandingPage[] = towns.map((cityId) => ({ kind: 'city', cityId }));
  const categoryPages: LandingPage[] = categoryIds.map((categoryId) => ({ kind: 'category', categoryId }));
  const cityCategoryPages: LandingPage[] = towns.flatMap((cityId) =>
    categoryIds
      .map((categoryId): LandingPage => ({ kind: 'cityCategory', cityId, categoryId }))
      .filter((page) => getLandingProviders(allProviders, page).length >= MIN_CITY_CATEGORY_PROVIDERS),
  );

  return [...cityPages, ...categoryPages, ...cityCategoryPages];
};

/** Unique towns of the given providers, in `townOrder`. */
export const getProvidersTowns = (list: readonly Provider[], townOrder: readonly LocationId[]): LocationId[] => {
  const present = new Set(list.flatMap((provider) => provider.locations));
  return townOrder.filter((townId) => present.has(townId));
};

/** Unique categories of the given providers, in `categoryOrder`. */
export const getProvidersCategories = (
  list: readonly Provider[],
  categoryOrder: readonly CategoryId[],
): CategoryId[] => {
  const present = new Set(list.map((provider) => provider.categoryId));
  return categoryOrder.filter((categoryId) => present.has(categoryId));
};

/** Unique service tags of the given providers, most frequent first. */
export const getProvidersServices = (list: readonly Provider[]): string[] => {
  const counts = new Map<string, number>();
  for (const service of list.flatMap((provider) => unique(provider.services ?? []))) {
    counts.set(service, (counts.get(service) ?? 0) + 1);
  }
  return [...counts.entries()].sort((a, b) => b[1] - a[1]).map(([service]) => service);
};
