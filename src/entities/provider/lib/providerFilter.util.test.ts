// Run with `npm test` (Node's built-in test runner with native TypeScript type stripping).
import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import type { Provider, ProviderFilters } from '../model/provider.types.ts';
import {
  filterAndSortProviders,
  filterProviders,
  matchesQuery,
  normalizeSearchText,
  sortProviders,
} from './providerFilter.util.ts';

const makeProvider = (overrides: Partial<Provider> & Pick<Provider, 'id' | 'name'>): Provider => ({
  categoryId: 'other',
  locations: ['split'],
  description: 'Опис послуги',
  contacts: {},
  addedAt: '2026-01-01',
  ...overrides,
});

const nails = makeProvider({
  id: 'nails',
  name: 'Студія Олена',
  categoryId: 'beauty',
  locations: ['split', 'solin'],
  description: 'Манікюр і педикюр',
  services: ['гель-лак'],
  rating: 4.9,
  reviewsCount: 31,
  addedAt: '2026-03-12',
});
const massage = makeProvider({
  id: 'massage',
  name: 'Андрій',
  categoryId: 'health',
  locations: ['podstrana'],
  description: 'Спортивний масаж',
  rating: 5,
  reviewsCount: 9,
  addedAt: '2026-06-18',
});
const auto = makeProvider({
  id: 'auto',
  name: 'Ігор',
  categoryId: 'auto',
  locations: ['solin'],
  description: 'Комп’ютерна діагностика',
  addedAt: '2026-11-05',
});
const delivery = makeProvider({
  id: 'delivery',
  name: 'Борис',
  categoryId: 'delivery',
  description: 'Посилки в Україну',
  rating: 4.9,
  reviewsCount: 40,
  addedAt: '2026-04-08',
});

const all = [nails, massage, auto, delivery];
const ids = (list: Provider[]) => list.map((provider) => provider.id);

// Only used by the region test, so the shared `all` list and its sort expectations stay unchanged.
const zagreb = makeProvider({
  id: 'zagreb',
  name: 'Віра',
  categoryId: 'documents',
  locations: ['zagreb'],
  description: 'Переклад документів',
});

const noFilters: ProviderFilters = { query: '', categoryId: null, locationIds: null, sort: 'rating' };

describe('normalizeSearchText', () => {
  it('lowercases, trims, collapses spaces and unifies apostrophes', () => {
    assert.equal(normalizeSearchText('  Комп’Ютерна   ДІАГНОСТИКА '), "комп'ютерна діагностика");
  });
});

describe('matchesQuery', () => {
  it('matches name, description and service tags case-insensitively', () => {
    assert.equal(matchesQuery(nails, 'олена'), true);
    assert.equal(matchesQuery(nails, 'ПЕДИКЮР'), true);
    assert.equal(matchesQuery(nails, 'гель'), true);
  });

  it('requires every word of the query', () => {
    assert.equal(matchesQuery(nails, 'манікюр педикюр'), true);
    assert.equal(matchesQuery(nails, 'манікюр масаж'), false);
  });

  it('treats different apostrophe characters as equal', () => {
    assert.equal(matchesQuery(auto, "комп'ютерна"), true);
  });

  it('matches everything for an empty query', () => {
    assert.equal(matchesQuery(auto, '   '), true);
  });
});

describe('filterProviders', () => {
  it('filters by category', () => {
    assert.deepEqual(ids(filterProviders(all, { ...noFilters, categoryId: 'health' })), ['massage']);
  });

  it('filters by a single town', () => {
    assert.deepEqual(ids(filterProviders(all, { ...noFilters, locationIds: ['solin'] })), ['nails', 'auto']);
  });

  it('filters by several towns (a region): any matching town counts', () => {
    assert.deepEqual(
      ids(filterProviders(all, { ...noFilters, locationIds: ['podstrana', 'solin'] })),
      ['nails', 'massage', 'auto'],
    );
    assert.deepEqual(ids(filterProviders([...all, zagreb], { ...noFilters, locationIds: ['zagreb', 'samobor'] })), [
      'zagreb',
    ]);
  });

  it('combines query, category and location', () => {
    assert.deepEqual(
      ids(filterProviders(all, { query: 'манікюр', categoryId: 'beauty', locationIds: ['solin'] })),
      ['nails'],
    );
    assert.deepEqual(ids(filterProviders(all, { query: 'манікюр', categoryId: 'auto', locationIds: null })), []);
  });
});

describe('sortProviders', () => {
  it('by rating: highest first, ties by review count, unrated last', () => {
    assert.deepEqual(ids(sortProviders(all, 'rating')), ['massage', 'delivery', 'nails', 'auto']);
  });

  it('by reviews: most reviewed first, missing counts last', () => {
    assert.deepEqual(ids(sortProviders(all, 'reviews')), ['delivery', 'nails', 'massage', 'auto']);
  });

  it('by newest: latest addedAt first', () => {
    assert.deepEqual(ids(sortProviders(all, 'newest')), ['auto', 'massage', 'delivery', 'nails']);
  });

  it('by name: Ukrainian alphabetical order', () => {
    assert.deepEqual(ids(sortProviders(all, 'name')), ['massage', 'delivery', 'auto', 'nails']);
  });

  it('does not mutate the input', () => {
    const input = [...all];
    sortProviders(input, 'name');
    assert.deepEqual(ids(input), ids(all));
  });
});

describe('filterAndSortProviders', () => {
  it('filters then sorts', () => {
    assert.deepEqual(
      ids(filterAndSortProviders(all, { ...noFilters, locationIds: ['solin'], sort: 'newest' })),
      ['auto', 'nails'],
    );
  });
});
