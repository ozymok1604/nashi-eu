import { isCategoryId } from '@entities/category';
import type { CategoryId } from '@entities/category';
import { isLocationId } from '@entities/location';
import type { LocationId } from '@entities/location';

import type { Provider, ProviderContacts, ProviderPhoto } from '../model/provider.types';

export type ProviderRow = {
  id: string;
  name: string;
  category_id: string;
  locations: string[] | null;
  description: string;
  about: string | null;
  photos: unknown;
  services: string[] | null;
  price_from: string | null;
  rating: number | string | null;
  reviews_count: number | null;
  languages: string[] | null;
  contacts: unknown;
  added_at: string;
};

const mapPhotos = (value: unknown): ProviderPhoto[] => {
  if (!Array.isArray(value)) {
    return [];
  }

  return value.flatMap((item) => {
    if (!item || typeof item !== 'object') {
      return [];
    }
    const src = 'src' in item && typeof item.src === 'string' ? item.src : '';
    const alt = 'alt' in item && typeof item.alt === 'string' ? item.alt : '';
    return src ? [{ src, alt }] : [];
  });
};

const optionalText = (value: unknown): string | undefined =>
  typeof value === 'string' && value.trim() !== '' ? value : undefined;

const mapContacts = (value: unknown): ProviderContacts => {
  if (!value || typeof value !== 'object') {
    return {};
  }
  const source = value as Record<string, unknown>;
  return {
    telegram: optionalText(source.telegram),
    whatsapp: optionalText(source.whatsapp),
    phone: optionalText(source.phone),
    instagram: optionalText(source.instagram),
    website: optionalText(source.website),
  };
};

const mapRating = (value: number | string | null): number | undefined => {
  if (value === null || value === '') {
    return undefined;
  }
  const rating = typeof value === 'number' ? value : Number(value);
  return Number.isFinite(rating) ? rating : undefined;
};

/** Drops a row the site cannot render (unknown category or no known town) instead of crashing the catalog. */
export const mapProviderRow = (row: ProviderRow): Provider | undefined => {
  if (!isCategoryId(row.category_id)) {
    return undefined;
  }

  const locations = (row.locations ?? []).filter(isLocationId);
  if (locations.length === 0) {
    return undefined;
  }

  const photos = mapPhotos(row.photos);
  const services = (row.services ?? []).filter((service) => service.trim() !== '');
  const languages = (row.languages ?? []).filter((language) => language.trim() !== '');

  return {
    id: row.id,
    name: row.name,
    categoryId: row.category_id as CategoryId,
    locations: locations as LocationId[],
    description: row.description,
    about: optionalText(row.about),
    photos: photos.length > 0 ? photos : undefined,
    services: services.length > 0 ? services : undefined,
    priceFrom: optionalText(row.price_from),
    rating: mapRating(row.rating),
    reviewsCount: row.reviews_count ?? undefined,
    languages: languages.length > 0 ? languages : undefined,
    contacts: mapContacts(row.contacts),
    addedAt: row.added_at.slice(0, 10),
  };
};
