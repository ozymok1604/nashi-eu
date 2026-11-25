import 'server-only';

import { cache } from 'react';

import { getPublishedProviders } from '@entities/provider/server';

import { buildLandingCatalog } from './lib/landing.util';
import type { LandingCatalog } from './lib/landing.util';

/** One catalog read per request, shared by the page, the footer and the sitemap. */
export const getLandingCatalog = cache(async (): Promise<LandingCatalog> =>
  buildLandingCatalog(await getPublishedProviders()),
);
