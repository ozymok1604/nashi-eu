import { createClient, type SupabaseClient } from '@supabase/supabase-js';

import { CATALOG_REVALIDATE_SECONDS } from '@shared/config';

let client: SupabaseClient | undefined;

const publishableKey = (): string | undefined =>
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

/** True when the public catalog can be read from Supabase. The secret key is not required. */
export const isSupabaseConfigured = (): boolean =>
  Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && publishableKey());

/**
 * Anon client for published rows. RLS hides everything else.
 * Cached for a minute so approving a card does not need a redeploy.
 */
export const getPublicSupabase = (): SupabaseClient => {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = publishableKey();
  if (!url || !key) {
    throw new Error('Supabase is not configured');
  }

  if (!client) {
    client = createClient(url, key, {
      auth: { persistSession: false, autoRefreshToken: false },
      global: {
        fetch: (input, init) =>
          fetch(input, {
            ...init,
            next: { revalidate: CATALOG_REVALIDATE_SECONDS },
          } as RequestInit & { next?: { revalidate: number } }),
      },
    });
  }

  return client;
};
