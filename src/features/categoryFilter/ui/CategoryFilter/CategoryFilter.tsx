import { categories, getCategory } from '@entities/category';
import type { CategoryId } from '@entities/category';
import { Select } from '@shared/ui';
import type { SelectOption } from '@shared/ui';

type CategoryValue = CategoryId | '';

const ALL_CATEGORIES: CategoryValue = '';

const options: readonly SelectOption<CategoryValue>[] = [
  { value: ALL_CATEGORIES, label: 'Усі категорії' },
  ...categories.map((category) => ({ value: category.id, label: category.label })),
];

type CategoryFilterProps = {
  value: CategoryId | null;
  onChange: (categoryId: CategoryId | null) => void;
  className?: string;
};

export const CategoryFilter = ({ value, onChange, className }: CategoryFilterProps) => (
  <Select<CategoryValue>
    id="category-filter"
    label="Категорія"
    value={value ?? ALL_CATEGORIES}
    options={options}
    onChange={(next) => onChange(next === ALL_CATEGORIES ? null : next)}
    iconName={value ? getCategory(value).icon : 'other'}
    active={value !== null}
    className={className}
  />
);
