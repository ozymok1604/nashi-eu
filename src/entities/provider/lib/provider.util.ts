import type { Provider } from '../model/provider.types';

export const findProviderById = (list: readonly Provider[], id: string): Provider | undefined =>
  list.find((provider) => provider.id === id);

/** Path of the provider page (trailing slash matches `trailingSlash: true`). */
export const getProviderPath = (id: string): string => `/provider/${encodeURIComponent(id)}/`;

/** Splits `about` into paragraphs on blank lines. */
export const getAboutParagraphs = (about: string | undefined): string[] =>
  (about ?? '')
    .split(/\n\s*\n/)
    .map((paragraph) => paragraph.trim())
    .filter(Boolean);
