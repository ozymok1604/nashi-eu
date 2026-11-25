import type { ProviderSort } from './provider.types';

export const DEFAULT_PROVIDER_SORT: ProviderSort = 'newest';

export const providerSortOptions: readonly { value: ProviderSort; label: string }[] = [
  { value: 'newest', label: 'Нові спочатку' },
  { value: 'name', label: 'За алфавітом' },
];

export const isProviderSort = (value: string | null | undefined): value is ProviderSort =>
  providerSortOptions.some((option) => option.value === value);
