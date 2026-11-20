import { providerSortOptions } from '@entities/provider';
import type { ProviderSort } from '@entities/provider';
import { Select } from '@shared/ui';

type SortSelectProps = {
  value: ProviderSort;
  onChange: (sort: ProviderSort) => void;
  className?: string;
};

export const SortSelect = ({ value, onChange, className }: SortSelectProps) => (
  <Select<ProviderSort>
    id="sort-select"
    label="Сортування"
    value={value}
    options={providerSortOptions}
    onChange={onChange}
    iconName="sort"
    className={className}
  />
);
