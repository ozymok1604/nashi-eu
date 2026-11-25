// Pure filtering/sorting logic for the catalog.
// Only `import type` is used here so the file runs under Node's type stripping (`npm test`).
import type { Provider, ProviderFilters, ProviderSort } from '../model/provider.types';

type ProviderComparator = (a: Provider, b: Provider) => number;

const APOSTROPHE_VARIANTS = /[’ʼ`ʹ]/g;

/** Lowercases (Ukrainian locale), unifies apostrophes and collapses whitespace. */
export const normalizeSearchText = (value: string): string =>
  value.toLocaleLowerCase('uk').replace(APOSTROPHE_VARIANTS, "'").replace(/\s+/g, ' ').trim();

/** Every word of the query must appear in name, description or service tags. */
export const matchesQuery = (provider: Provider, query: string): boolean => {
  const terms = normalizeSearchText(query).split(' ').filter(Boolean);
  if (terms.length === 0) {
    return true;
  }

  const haystack = normalizeSearchText(
    [provider.name, provider.description, ...(provider.services ?? [])].join(' '),
  );
  return terms.every((term) => haystack.includes(term));
};

export const filterProviders = (
  providers: readonly Provider[],
  { query, categoryId, locationIds }: Omit<ProviderFilters, 'sort'>,
): Provider[] =>
  providers.filter(
    (provider) =>
      (categoryId === null || provider.categoryId === categoryId) &&
      (locationIds === null || provider.locations.some((town) => locationIds.includes(town))) &&
      matchesQuery(provider, query),
  );

const compareByName: ProviderComparator = (a, b) => a.name.localeCompare(b.name, 'uk', { sensitivity: 'base' });

const comparators: Record<ProviderSort, ProviderComparator> = {
  // Invalid dates produce NaN, which is falsy, so they fall through to name order.
  newest: (a, b) => Date.parse(b.addedAt) - Date.parse(a.addedAt) || compareByName(a, b),
  name: compareByName,
};

/** Returns a new sorted array; the input is not mutated. */
export const sortProviders = (providers: readonly Provider[], sort: ProviderSort): Provider[] =>
  [...providers].sort(comparators[sort]);

export const filterAndSortProviders = (providers: readonly Provider[], filters: ProviderFilters): Provider[] =>
  sortProviders(filterProviders(providers, filters), filters.sort);
