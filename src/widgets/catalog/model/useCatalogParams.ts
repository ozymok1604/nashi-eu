'use client';

import { useCallback, useEffect, useMemo, useRef } from 'react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';

import type { ProviderFilters } from '@entities/provider';

import { parseCatalogParams, serializeCatalogParams } from './catalogParams.util';

/** Catalog filters stored in URL search params, so a filtered view can be shared as a link. */
export const useCatalogParams = () => {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const filters = useMemo(() => parseCatalogParams(searchParams), [searchParams]);

  // Latest requested filters. router.replace() updates the URL asynchronously, so two quick
  // changes in a row must build on each other rather than on the not-yet-updated URL.
  const latestRef = useRef(filters);
  useEffect(() => {
    latestRef.current = filters;
  }, [filters]);

  const updateFilters = useCallback(
    (patch: Partial<ProviderFilters>) => {
      const next = { ...latestRef.current, ...patch };
      latestRef.current = next;

      const query = serializeCatalogParams(next).toString();
      router.replace(query ? `${pathname}?${query}` : pathname, { scroll: false });
    },
    [pathname, router],
  );

  return { filters, updateFilters };
};
