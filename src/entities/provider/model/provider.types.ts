import type { CategoryId } from '@entities/category';
import type { LocationId } from '@entities/location';

export type ProviderContacts = {
  /** Telegram username ("name" or "@name"), profile link, or group invite link ("https://t.me/+AbC123") */
  telegram?: string;
  /** Phone number in international format, e.g. "+385 00 000 0000" */
  whatsapp?: string;
  phone?: string;
  /** Instagram username without @ */
  instagram?: string;
  website?: string;
};

export type ProviderPhoto = {
  /** Path under /public, e.g. "/providers/nails-olena/1.jpg" */
  src: string;
  /** Short description of the photo for screen readers and the viewer caption */
  alt: string;
};

export type Provider = {
  id: string;
  /** Person or business name */
  name: string;
  categoryId: CategoryId;
  /** Towns where the provider works */
  locations: LocationId[];
  /** 1–2 sentences, shown on the card */
  description: string;
  /** Longer text for the provider page; blank lines separate paragraphs */
  about?: string;
  /** Photos of work; the first one is also the card cover */
  photos?: ProviderPhoto[];
  /** Short tags, e.g. "манікюр", "педикюр" */
  services?: string[];
  /** e.g. "від 25 €" */
  priceFrom?: string;
  /** 0–5, one decimal, entered manually */
  rating?: number;
  reviewsCount?: number;
  /** e.g. "українська", "хорватська", "англійська" */
  languages?: string[];
  contacts: ProviderContacts;
  /** ISO date, e.g. "2026-11-20" */
  addedAt: string;
};

export type ProviderSort = 'rating' | 'reviews' | 'newest' | 'name';

export type ProviderFilters = {
  query: string;
  categoryId: CategoryId | null;
  /** Towns to match (a provider working in any of them matches); null = all towns. */
  locationIds: readonly LocationId[] | null;
  sort: ProviderSort;
};
