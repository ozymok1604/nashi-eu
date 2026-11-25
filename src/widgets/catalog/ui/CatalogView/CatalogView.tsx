'use client';

import { useCallback, useMemo } from 'react';
import type { MouseEvent } from 'react';

import { getCategory } from '@entities/category';
import { getLocationLabel } from '@entities/location';
import { filterAndSortProviders, ProviderCard } from '@entities/provider';
import type { Provider } from '@entities/provider';
import { CategoryFilter } from '@features/categoryFilter';
import { LocationFilter } from '@features/locationFilter';
import { SearchInput } from '@features/search';
import { SortSelect } from '@features/sort';
import { rememberReturnTarget } from '@shared/lib';
import { Button, Container } from '@shared/ui';

import { toProviderFilters } from '../../model/catalogParams.util';
import type { CatalogFilters } from '../../model/catalogParams.util';
import { EmptyState } from '../EmptyState/EmptyState';
import styles from './CatalogView.module.scss';

type CatalogViewProps = {
  providers: readonly Provider[];
  filters: CatalogFilters;
  onFiltersChange: (patch: Partial<CatalogFilters>) => void;
  onReset: () => void;
};

export const CatalogView = ({ providers, filters, onFiltersChange, onReset }: CatalogViewProps) => {
  const results = useMemo(() => filterAndSortProviders(providers, toProviderFilters(filters)), [providers, filters]);
  const hasActiveFilters = filters.query !== '' || filters.categoryId !== null || filters.place !== null;

  const handleSearch = useCallback((query: string) => onFiltersChange({ query }), [onFiltersChange]);

  // When a card opens a provider page, remember it so that page's "back" link restores this view.
  const handleGridClick = (event: MouseEvent<HTMLUListElement>) => {
    const link = event.target instanceof Element ? event.target.closest('a[data-provider-link]') : null;
    if (link instanceof HTMLAnchorElement) {
      rememberReturnTarget(link.pathname);
    }
  };

  return (
    <section id="catalog" aria-labelledby="catalog-title" className={styles.section}>
      <Container className={styles.inner}>
        <div className={styles.panel}>
          <h2 id="catalog-title" className="visually-hidden">
            Каталог послуг
          </h2>

          <SearchInput committedValue={filters.query} onSearch={handleSearch} />

          <div className={styles.filters}>
            <CategoryFilter value={filters.categoryId} onChange={(categoryId) => onFiltersChange({ categoryId })} />
            <LocationFilter value={filters.place} onChange={(place) => onFiltersChange({ place })} />
            <SortSelect value={filters.sort} onChange={(sort) => onFiltersChange({ sort })} />
          </div>
        </div>

        <div className={styles.resultsBar}>
          <p className={styles.count} role="status">
            Знайдено: <strong>{results.length}</strong>
          </p>
          {hasActiveFilters && results.length > 0 && (
            <Button variant="ghost" iconName="close" onClick={onReset}>
              Скинути фільтри
            </Button>
          )}
        </div>

        {results.length > 0 ? (
          <ul className={styles.grid} onClickCapture={handleGridClick}>
            {results.map((provider) => {
              const category = getCategory(provider.categoryId);
              return (
                <li key={provider.id}>
                  <ProviderCard
                    provider={provider}
                    categoryLabel={category.label}
                    categoryIcon={category.icon}
                    locationLabels={provider.locations.map(getLocationLabel)}
                  />
                </li>
              );
            })}
          </ul>
        ) : (
          <EmptyState onReset={onReset} />
        )}
      </Container>
    </section>
  );
};
