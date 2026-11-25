import 'server-only';

import { cache } from 'react';

import { getPublicSupabase, isSupabaseConfigured } from '@shared/api/supabase/public';

import { providers } from '../model/providers.const';
import type { Provider } from '../model/provider.types';
import { mapProviderRow } from './mapProviderRow';
import type { ProviderRow } from './mapProviderRow';

const PROVIDER_COLUMNS =
  'id, name, category_id, locations, description, about, photos, services, price_from, rating, reviews_count, languages, contacts, added_at';

/**
 * Published cards. Without Supabase env vars this is the checked-in list, so the site
 * still builds before the project exists. Once the URL and anon key are set, Supabase
 * is the only source — pending and hidden rows never come back.
 */
export const getPublishedProviders = cache(async (): Promise<readonly Provider[]> => {
  if (!isSupabaseConfigured()) {
    return providers;
  }

  const { data, error } = await getPublicSupabase().from('providers').select(PROVIDER_COLUMNS).eq('status', 'published');
  if (error) {
    throw new Error(`Failed to load providers: ${error.message}`);
  }

  return (data ?? []).flatMap((row) => {
    const provider = mapProviderRow(row as ProviderRow);
    return provider ? [provider] : [];
  });
});
