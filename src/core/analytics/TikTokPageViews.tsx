'use client';

import { usePathname } from 'next/navigation';
import { useEffect, useRef } from 'react';

type TikTokQueue = { page: () => void };

declare global {
  interface Window {
    ttq?: TikTokQueue;
  }
}

/** Sends a page view on client-side navigations; the first page view comes from the loader. */
export const TikTokPageViews = () => {
  const pathname = usePathname();
  const isFirstRender = useRef(true);

  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }
    window.ttq?.page();
  }, [pathname]);

  return null;
};
