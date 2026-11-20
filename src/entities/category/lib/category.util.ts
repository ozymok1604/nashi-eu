import { categories } from '../model/categories.const';
import type { Category, CategoryId } from '../model/category.types';

const categoryMap = new Map<CategoryId, Category>(categories.map((category) => [category.id, category]));

export const isCategoryId = (value: string | null | undefined): value is CategoryId =>
  categories.some((category) => category.id === value);

export const getCategory = (id: CategoryId): Category =>
  categoryMap.get(id) ?? { id, label: id, icon: 'other' };
