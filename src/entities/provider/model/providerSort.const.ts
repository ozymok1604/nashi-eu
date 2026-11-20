import type { ProviderSort } from './provider.types';

export const DEFAULT_PROVIDER_SORT: ProviderSort = 'rating';

export const providerSortOptions: readonly { value: ProviderSort; label: string }[] = [
  { value: 'rating', label: 'За рейтингом' },
  { value: 'reviews', label: 'За кількістю відгуків' },
  { value: 'newest', label: 'Нові спочатку' },
  { value: 'name', label: 'За алфавітом' },
];

export const isProviderSort = (value: string | null | undefined): value is ProviderSort =>
  providerSortOptions.some((option) => option.value === value);
