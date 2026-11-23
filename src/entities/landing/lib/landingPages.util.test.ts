// Run with `npm test` (Node's built-in test runner with native TypeScript type stripping).
import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import type { CategoryId } from '@entities/category';
import type { LocationId } from '@entities/location';
import type { Provider } from '@entities/provider';

import {
  buildLandingPages,
  getLandingPath,
  getLandingProviders,
  getProvidersServices,
  MIN_CITY_CATEGORY_PROVIDERS,
} from './landingPages.util.ts';

const makeProvider = (
  id: string,
  categoryId: CategoryId,
  locations: LocationId[],
  services: string[] = [],
): Provider => ({
  id,
  name: `Provider ${id}`,
  categoryId,
  locations,
  description: 'Test provider',
  services,
  contacts: {},
  addedAt: '2026-01-01',
});

const TOWNS: LocationId[] = ['split', 'kastela', 'zagreb'];
const CATEGORIES: CategoryId[] = ['beauty', 'repair', 'other'];

describe('buildLandingPages', () => {
  const list = [
    makeProvider('a', 'beauty', ['split']),
    makeProvider('b', 'beauty', ['split', 'kastela']),
    makeProvider('c', 'repair', ['split']),
    makeProvider('d', 'other', ['zagreb']),
  ];
  const paths = buildLandingPages(list, TOWNS, CATEGORIES).map(getLandingPath);

  it('creates a page for every town and category that has providers, in display order', () => {
    assert.deepEqual(paths.slice(0, 5), ['/city/split/', '/city/kastela/', '/city/zagreb/', '/category/beauty/', '/category/repair/']);
  });

  it('skips the "other" category', () => {
    assert.ok(!paths.some((path) => path.includes('other')));
  });

  it(`creates town + category pages only with at least ${MIN_CITY_CATEGORY_PROVIDERS} providers`, () => {
    assert.deepEqual(paths.slice(5), ['/city/split/beauty/']);
  });
});

describe('getLandingProviders', () => {
  const list = [makeProvider('a', 'beauty', ['split']), makeProvider('b', 'repair', ['split', 'zagreb'])];

  it('filters by town, category, or both', () => {
    assert.deepEqual(getLandingProviders(list, { kind: 'city', cityId: 'zagreb' }).map((p) => p.id), ['b']);
    assert.deepEqual(getLandingProviders(list, { kind: 'category', categoryId: 'beauty' }).map((p) => p.id), ['a']);
    assert.deepEqual(
      getLandingProviders(list, { kind: 'cityCategory', cityId: 'split', categoryId: 'repair' }).map((p) => p.id),
      ['b'],
    );
  });
});

describe('getProvidersServices', () => {
  it('lists unique services, most frequent first', () => {
    const list = [
      makeProvider('a', 'beauty', ['split'], ['педикюр', 'манікюр']),
      makeProvider('b', 'beauty', ['split'], ['манікюр', 'манікюр']),
    ];
    assert.deepEqual(getProvidersServices(list), ['манікюр', 'педикюр']);
  });
});
